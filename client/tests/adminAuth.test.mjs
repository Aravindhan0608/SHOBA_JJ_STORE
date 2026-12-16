import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  getEffectiveAdminAuthLoading,
  isAdminRoutePath,
  shouldCheckAdminSession,
} from '../src/utils/adminAuthUtils.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '..');

describe('Admin route-scoped auth helpers', () => {
  it('identifies only /admin and /admin/* as admin routes', () => {
    for (const publicPath of [
      '/',
      '/shop',
      '/about',
      '/contact',
      '/checkout',
      '/order-confirmation',
      '/unknown-page',
      '/admin-help',
      '/administrator',
    ]) {
      assert.equal(isAdminRoutePath(publicPath), false, `Expected public route: ${publicPath}`);
    }

    for (const adminPath of [
      '/admin',
      '/admin/',
      '/admin/login',
      '/admin/products',
      '/admin/products/new',
      '/admin/products/675abc1234567890abcdef12/edit',
      '/admin/orders',
      '/admin/orders/SJJ-20261214-0001',
      '/admin/messages',
    ]) {
      assert.equal(isAdminRoutePath(adminPath), true, `Expected admin route: ${adminPath}`);
    }
  });

  it('never schedules GET /api/admin/me on public routes regardless of sessionChecked', () => {
    for (const pathname of ['/', '/shop', '/about', '/contact', '/checkout', '/order-confirmation']) {
      assert.equal(shouldCheckAdminSession({ pathname, sessionChecked: false }), false);
      assert.equal(shouldCheckAdminSession({ pathname, sessionChecked: true }), false);
      assert.equal(getEffectiveAdminAuthLoading({ pathname, sessionChecked: false }), false);
      assert.equal(getEffectiveAdminAuthLoading({ pathname, sessionChecked: true }), false);
    }
  });

  it('triggers a single initial check on direct /admin, /admin/*, or /admin/login and keeps loading true synchronously', () => {
    for (const pathname of ['/admin', '/admin/orders', '/admin/products/new', '/admin/login']) {
      assert.equal(shouldCheckAdminSession({ pathname, sessionChecked: false }), true);
      assert.equal(getEffectiveAdminAuthLoading({ pathname, sessionChecked: false }), true);
    }
  });

  it('prevents duplicate /api/admin/me checks after sessionChecked becomes true', () => {
    assert.equal(shouldCheckAdminSession({ pathname: '/admin', sessionChecked: true }), false);
    assert.equal(shouldCheckAdminSession({ pathname: '/admin/orders', sessionChecked: true }), false);
    assert.equal(shouldCheckAdminSession({ pathname: '/admin/products', sessionChecked: true }), false);
    assert.equal(shouldCheckAdminSession({ pathname: '/admin/login', sessionChecked: true }), false);

    assert.equal(getEffectiveAdminAuthLoading({ pathname: '/admin', sessionChecked: true }), false);
    assert.equal(getEffectiveAdminAuthLoading({ pathname: '/admin/orders', sessionChecked: true }), false);
  });

  it('eliminates premature redirect race when navigating client-side from public route to /admin', () => {
    // User starts on /shop -> sessionChecked stays false, no /api/admin/me call fired
    let sessionChecked = false;
    assert.equal(shouldCheckAdminSession({ pathname: '/shop', sessionChecked }), false);

    // User clicks/navigates to /admin -> on the very first render before effect finishes,
    // loading MUST be true so RequireAdminAuth renders <AdminSessionLoading /> instead of redirecting.
    assert.equal(getEffectiveAdminAuthLoading({ pathname: '/admin', sessionChecked }), true);
    assert.equal(shouldCheckAdminSession({ pathname: '/admin', sessionChecked }), true);

    // Once initial verifySession finishes, sessionChecked becomes true
    sessionChecked = true;
    assert.equal(getEffectiveAdminAuthLoading({ pathname: '/admin', sessionChecked }), false);
    assert.equal(shouldCheckAdminSession({ pathname: '/admin/orders', sessionChecked }), false);
  });
});

describe('AdminAuthContext and App route integration wiring', () => {
  it('mounts BrowserRouter outside AdminAuthProvider so useLocation() is available', () => {
    const mainSrc = fs.readFileSync(path.join(clientRoot, 'src/main.jsx'), 'utf8');
    const routerIdx = mainSrc.indexOf('<BrowserRouter>');
    const authIdx = mainSrc.indexOf('<AdminAuthProvider>');
    assert.notEqual(routerIdx, -1);
    assert.notEqual(authIdx, -1);
    assert.ok(routerIdx < authIdx, '<BrowserRouter> must wrap <AdminAuthProvider>');
  });

  it('verifies AdminAuthContext scopes effect, deduplicates in-flight check, and preserves login/logout', () => {
    const ctxSrc = fs.readFileSync(path.join(clientRoot, 'src/context/AdminAuthContext.jsx'), 'utf8');
    const guardsSrc = fs.readFileSync(
      path.join(clientRoot, 'src/components/admin/AdminRouteGuards.jsx'),
      'utf8'
    );

    assert.match(ctxSrc, /useLocation\(\)/);
    assert.match(ctxSrc, /shouldCheckAdminSession\(\{\s*pathname,\s*sessionChecked\s*\}\)/);
    assert.match(ctxSrc, /getEffectiveAdminAuthLoading\(\{\s*pathname,\s*sessionChecked\s*\}\)/);
    assert.match(ctxSrc, /inFlightInitialCheck/);
    assert.match(ctxSrc, /setSessionChecked\(true\)/);
    assert.match(ctxSrc, /loginAdmin\(/);
    assert.match(ctxSrc, /logoutAdmin\(/);

    assert.match(guardsSrc, /if\s*\(loading\)/);
    assert.match(guardsSrc, /<Navigate to="\/admin\/login" replace \/>/);
    assert.match(guardsSrc, /<Navigate to="\/admin" replace \/>/);
  });
});
