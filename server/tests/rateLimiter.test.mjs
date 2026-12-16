import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

// Configure deterministic test-only environment before importing app/env modules.
// No MongoDB connection is opened and no secrets are read or logged.
process.env.NODE_ENV = 'test';
process.env.CLIENT_URL = 'http://localhost:5173';
process.env.COOKIE_NAME = 'shoba_admin_token';
process.env.JWT_SECRET = 'test-only-signing-key-at-least-32-chars-long';

const [{ default: app }, { signAdminToken }, { isAdminReadPath }] = await Promise.all([
  import('../src/app.js'),
  import('../src/middlewares/auth.js'),
  import('../src/middlewares/rateLimiter.js'),
]);

let server;
let baseUrl;

const ADMIN_ID_1 = '675abc1234567890abcdef01';
const ADMIN_ID_2 = '675abc1234567890abcdef02';
const ADMIN_ID_BURST = '675abc1234567890abcdef99';

const adminCookie1 = `shoba_admin_token=${signAdminToken(ADMIN_ID_1)}`;
const adminCookie2 = `shoba_admin_token=${signAdminToken(ADMIN_ID_2)}`;
const adminCookieBurst = `shoba_admin_token=${signAdminToken(ADMIN_ID_BURST)}`;

function getPolicyQuota(res) {
  const header = res.headers.get('ratelimit-policy') || '';
  const match = header.match(/q=(\d+)/);
  return match ? Number(match[1]) : null;
}

function getRateRemaining(res) {
  const header = res.headers.get('ratelimit') || '';
  const match = header.match(/r=(\d+)/);
  return match ? Number(match[1]) : null;
}

describe('Phase 4.4D rate-limit bucket separation & security', () => {
  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    }
  });

  it('matches only the intended admin read paths with trailing-slash normalization', () => {
    assert.equal(isAdminReadPath('/admin/dashboard/stats'), true);
    assert.equal(isAdminReadPath('/admin/dashboard/stats/'), true);
    assert.equal(isAdminReadPath('/admin/products'), true);
    assert.equal(isAdminReadPath('/admin/products/675abc1234567890abcdef12'), true);

    assert.equal(isAdminReadPath('/admin/me'), false);
    assert.equal(isAdminReadPath('/admin/login'), false);
    assert.equal(isAdminReadPath('/admin/logout'), false);
    assert.equal(isAdminReadPath('/admin/products/123/status'), false);
    assert.equal(isAdminReadPath('/products'), false);
  });

  it('rejects unauthenticated, tampered, expired, and non-admin requests via apiLimiter (limit 100)', async () => {
    const expiredToken = jwt.sign(
      { sub: ADMIN_ID_1, role: 'admin' },
      process.env.JWT_SECRET,
      {
        expiresIn: -10,
        algorithm: 'HS256',
        issuer: 'shoba-jj-store',
        audience: 'shoba-admin',
      }
    );
    const wrongRoleToken = jwt.sign(
      { sub: ADMIN_ID_1, role: 'customer' },
      process.env.JWT_SECRET,
      {
        expiresIn: '1h',
        algorithm: 'HS256',
        issuer: 'shoba-jj-store',
        audience: 'shoba-admin',
      }
    );

    const probes = [
      { label: 'missing cookie', cookie: '' },
      { label: 'tampered cookie', cookie: 'shoba_admin_token=tampered.invalid.jwt' },
      { label: 'expired cookie', cookie: `shoba_admin_token=${expiredToken}` },
      { label: 'wrong role cookie', cookie: `shoba_admin_token=${wrongRoleToken}` },
    ];

    for (const probe of probes) {
      const headers = probe.cookie ? { Cookie: probe.cookie } : {};
      const res = await fetch(`${baseUrl}/admin/products`, { headers });
      assert.equal(res.status, 401, `${probe.label} must return 401`);
      assert.equal(
        getPolicyQuota(res),
        100,
        `${probe.label} must NOT bypass shared apiLimiter`
      );
    }
  });

  it('routes verified admin GET reads to adminReadLimiter (limit 600) without draining apiLimiter', async () => {
    const healthBefore = await fetch(`${baseUrl}/health`);
    assert.equal(getPolicyQuota(healthBefore), 100);
    const remainingBefore = getRateRemaining(healthBefore);

    const adminReadEndpoints = [
      '/admin/dashboard/stats',
      '/admin/products?page=1&limit=12',
      '/admin/products/675abc1234567890abcdef12',
    ];

    // Simulate repeated admin dashboard/listing traffic (StrictMode + debounced searches)
    for (let round = 0; round < 5; round += 1) {
      for (const endpoint of adminReadEndpoints) {
        const res = await fetch(`${baseUrl}${endpoint}`, {
          headers: { Cookie: adminCookie1 },
        });
        // Without a live DB connection, requireAdmin & adminReadLimiter pass and requireDb stops at 503.
        assert.equal(res.status, 503, `Expected requireDb 503 for ${endpoint}`);
        assert.equal(
          getPolicyQuota(res),
          600,
          `Expected dedicated adminReadLimiter quota (600) for ${endpoint}`
        );
      }
    }

    const healthAfter = await fetch(`${baseUrl}/health`);
    const remainingAfter = getRateRemaining(healthAfter);
    assert.equal(
      remainingAfter,
      remainingBefore - 1,
      '25 authenticated admin GETs must NOT decrement public apiLimiter remaining quota'
    );
  });

  it('keeps /api/admin/me and admin write routes protected by shared apiLimiter', async () => {
    const meRes = await fetch(`${baseUrl}/admin/me`, {
      headers: { Cookie: adminCookie1 },
    });
    assert.equal(meRes.status, 503);
    assert.equal(getPolicyQuota(meRes), 100);

    const postRes = await fetch(`${baseUrl}/admin/products`, {
      method: 'POST',
      headers: {
        Cookie: adminCookie1,
        Origin: 'http://localhost:5173',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    assert.notEqual(postRes.status, 429);
    assert.equal(getPolicyQuota(postRes), 100);
  });

  it('preserves strict adminLoginLimiter (max 10) on POST /api/admin/login', async () => {
    for (let i = 0; i < 10; i += 1) {
      const res = await fetch(`${baseUrl}/admin/login`, {
        method: 'POST',
        headers: {
          Origin: 'http://localhost:5173',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });
      assert.equal(res.status, 400);
    }

    const blocked = await fetch(`${baseUrl}/admin/login`, {
      method: 'POST',
      headers: {
        Origin: 'http://localhost:5173',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    assert.equal(blocked.status, 429);
    const body = await blocked.json();
    assert.equal(body.message, 'Too many login attempts. Please try again later.');
  });

  it('preserves strict contactLimiter (max 10) on POST /api/contact without DB writes', async () => {
    for (let i = 0; i < 10; i += 1) {
      const res = await fetch(`${baseUrl}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      assert.equal(res.status, 400);
    }

    const blocked = await fetch(`${baseUrl}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    assert.equal(blocked.status, 429);
    const body = await blocked.json();
    assert.equal(body.message, 'Too many contact submissions. Please try again later.');
  });

  it('enforces apiLimiter (429) on public routes while authenticated admin GETs remain unaffected', async () => {
    let saw429 = false;
    for (let i = 0; i < 105; i += 1) {
      const res = await fetch(`${baseUrl}/health`);
      if (res.status === 429) {
        saw429 = true;
        break;
      }
    }
    assert.equal(saw429, true, 'Public /api/health must hit 429 once apiLimiter quota (100) is reached');

    // Unauthenticated admin probe & admin mutation are now blocked by exhausted apiLimiter
    const unauthProbe = await fetch(`${baseUrl}/admin/products`);
    assert.equal(unauthProbe.status, 429);

    const adminWrite = await fetch(`${baseUrl}/admin/products`, {
      method: 'POST',
      headers: {
        Cookie: adminCookie1,
        Origin: 'http://localhost:5173',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    assert.equal(adminWrite.status, 429);

    // Authenticated admin read still uses dedicated adminReadLimiter bucket
    const adminRead = await fetch(`${baseUrl}/admin/products`, {
      headers: { Cookie: adminCookie1 },
    });
    assert.equal(adminRead.status, 503);
    assert.equal(getPolicyQuota(adminRead), 600);
  });

  it('enforces adminReadLimiter at 600 requests per admin id without affecting another admin key', async () => {
    for (let i = 0; i < 600; i += 1) {
      const res = await fetch(`${baseUrl}/admin/dashboard/stats`, {
        headers: { Cookie: adminCookieBurst },
      });
      assert.equal(res.status, 503, `Expected 503 on request ${i + 1} within 600 quota`);
    }

    const overLimit = await fetch(`${baseUrl}/admin/dashboard/stats`, {
      headers: { Cookie: adminCookieBurst },
    });
    assert.equal(overLimit.status, 429);
    const overBody = await overLimit.json();
    assert.equal(overBody.message, 'Too many admin read requests. Please try again later.');

    const otherAdmin = await fetch(`${baseUrl}/admin/dashboard/stats`, {
      headers: { Cookie: adminCookie2 },
    });
    assert.equal(otherAdmin.status, 503);
    assert.equal(getRateRemaining(otherAdmin), 599);
  });
});
