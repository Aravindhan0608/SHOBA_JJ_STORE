import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildWhatsAppProductMessage,
  buildWhatsAppProductUrl,
  getConfiguredStoreWhatsAppNumber,
  normalizeWhatsAppNumber,
} from '../src/utils/whatsappUtils.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientRoot = path.resolve(__dirname, '..');

describe('WhatsApp Click-to-Chat number normalization & validation', () => {
  it('1. normalizes valid Indian numbers with spaces, +, and hyphens', () => {
    assert.equal(normalizeWhatsAppNumber('919876543210'), '919876543210');
    assert.equal(normalizeWhatsAppNumber('+91 98765-43210'), '919876543210');
    assert.equal(normalizeWhatsAppNumber('  +91 (98765) 43210  '), '919876543210');
  });

  it('2. normalizes valid international numbers across supported formats', () => {
    assert.equal(normalizeWhatsAppNumber('+1 (415) 555-0199'), '14155550199');
    assert.equal(normalizeWhatsAppNumber('+44 7700-900123'), '447700900123');
    assert.equal(normalizeWhatsAppNumber('+971 50 123 4567'), '971501234567');
  });

  it('3. rejects missing or blank numbers cleanly', () => {
    assert.equal(normalizeWhatsAppNumber(undefined), null);
    assert.equal(normalizeWhatsAppNumber(null), null);
    assert.equal(normalizeWhatsAppNumber(''), null);
    assert.equal(normalizeWhatsAppNumber('   '), null);
    assert.equal(getConfiguredStoreWhatsAppNumber({}), null);
  });

  it('4. rejects placeholder and zero-subscriber numbers', () => {
    assert.equal(normalizeWhatsAppNumber('910000000000'), null);
    assert.equal(normalizeWhatsAppNumber('+91 00000-00000'), null);
    assert.equal(normalizeWhatsAppNumber('10000000000'), null);
    assert.equal(normalizeWhatsAppNumber('+44 0000 000000'), null);
    assert.equal(normalizeWhatsAppNumber('910000000001'), null);
    assert.equal(
      getConfiguredStoreWhatsAppNumber({ fallbackNumber: '910000000000' }),
      null
    );
    assert.equal(
      buildWhatsAppProductUrl(
        { name: 'California Almonds' },
        { weight: '250g', price: 450 },
        { fallbackNumber: '910000000000' }
      ),
      null
    );
  });

  it('5. rejects invalid phone numbers, bad characters, and bad lengths', () => {
    assert.equal(normalizeWhatsAppNumber('9198765'), null);
    assert.equal(normalizeWhatsAppNumber('9198765432101'), null);
    assert.equal(normalizeWhatsAppNumber('09876543210'), null);
    assert.equal(normalizeWhatsAppNumber('91-abc-43210'), null);
    assert.equal(normalizeWhatsAppNumber('91+9876543210'), null);
    assert.equal(normalizeWhatsAppNumber('1234567890123456'), null);
  });
});

const SAMPLE_CATALOG_PRODUCT = {
  _id: '675abc1234567890abcdef12',
  name: 'California Almonds & Jumbo Mix',
  slug: 'california-almonds-jumbo-mix',
  category: 'almonds',
  variants: [
    { weight: '250g', price: 450, stock: 12 },
    { weight: '500g', price: 860, stock: 0 },
    { weight: '1kg', price: 1650 },
  ],
};

describe('Product-level WhatsApp helpers (Phase C)', () => {
  it('formats message with store name, product name, selected weight, and fixed price', () => {
    const msg = buildWhatsAppProductMessage(
      SAMPLE_CATALOG_PRODUCT,
      SAMPLE_CATALOG_PRODUCT.variants[0],
      { storeName: 'SHOBA JJ STORE' }
    );
    assert.ok(msg);
    assert.match(msg, /Hello SHOBA JJ STORE,/);
    assert.match(msg, /Product: California Almonds & Jumbo Mix/);
    assert.match(msg, /Weight: 250g/);
    assert.match(msg, /Price: ₹450/);
  });

  it('updates weight and fixed price cleanly for another selected variant and allows stock === 0', () => {
    const zeroStockVariant = SAMPLE_CATALOG_PRODUCT.variants[1];
    assert.equal(zeroStockVariant.stock, 0);

    const msg = buildWhatsAppProductMessage(SAMPLE_CATALOG_PRODUCT, zeroStockVariant);
    assert.match(msg, /Weight: 500g/);
    assert.match(msg, /Price: ₹860/);

    const url = buildWhatsAppProductUrl(SAMPLE_CATALOG_PRODUCT, SAMPLE_CATALOG_PRODUCT.variants[2], {
      storeNumber: '+91 98765-43210',
    });
    assert.ok(url?.startsWith('https://wa.me/919876543210?text='));
    const decoded = new URL(url).searchParams.get('text');
    assert.match(decoded, /Weight: 1kg/);
    assert.match(decoded, /Price: ₹1,650/);
  });

  it('encodes special characters safely in wa.me product URLs', () => {
    const expectedMessage = buildWhatsAppProductMessage(
      SAMPLE_CATALOG_PRODUCT,
      SAMPLE_CATALOG_PRODUCT.variants[0]
    );
    const url = buildWhatsAppProductUrl(SAMPLE_CATALOG_PRODUCT, SAMPLE_CATALOG_PRODUCT.variants[0], {
      storeNumber: '919876543210',
    });
    assert.ok(url.includes('%26'));
    assert.equal(new URL(url).searchParams.get('text'), expectedMessage);
  });

  it('returns null when store number is missing, placeholder, or invalid', () => {
    const variant = SAMPLE_CATALOG_PRODUCT.variants[0];
    assert.equal(buildWhatsAppProductUrl(SAMPLE_CATALOG_PRODUCT, variant, {}), null);
    assert.equal(
      buildWhatsAppProductUrl(SAMPLE_CATALOG_PRODUCT, variant, { fallbackNumber: '910000000000' }),
      null
    );
    assert.equal(
      buildWhatsAppProductUrl(SAMPLE_CATALOG_PRODUCT, variant, { storeNumber: '12345' }),
      null
    );
  });

  it('rejects missing or invalid product and variant details', () => {
    const validVariant = { weight: '250g', price: 450, stock: 5 };
    assert.equal(buildWhatsAppProductMessage(null, validVariant), null);
    assert.equal(buildWhatsAppProductMessage({ name: '   ' }, validVariant), null);
    assert.equal(buildWhatsAppProductMessage(SAMPLE_CATALOG_PRODUCT, null), null);
    assert.equal(buildWhatsAppProductMessage(SAMPLE_CATALOG_PRODUCT, { weight: '', price: 450 }), null);
    assert.equal(buildWhatsAppProductMessage(SAMPLE_CATALOG_PRODUCT, { weight: '250g', price: 0 }), null);
    assert.equal(
      buildWhatsAppProductMessage(SAMPLE_CATALOG_PRODUCT, { weight: '250g', price: -10 }),
      null
    );
    assert.equal(
      buildWhatsAppProductMessage(SAMPLE_CATALOG_PRODUCT, { weight: '250g', price: '450' }),
      null
    );
    assert.equal(
      buildWhatsAppProductUrl(SAMPLE_CATALOG_PRODUCT, { weight: '250g', price: 0 }, { storeNumber: '919876543210' }),
      null
    );
  });

  it('wires ProductCard.jsx to Order on WhatsApp without CartContext or stock <= 0 blocking', () => {
    const cardSrc = fs.readFileSync(
      path.join(clientRoot, 'src/components/product/ProductCard.jsx'),
      'utf8'
    );

    assert.match(cardSrc, /buildWhatsAppProductUrl/);
    assert.match(cardSrc, /Order on WhatsApp/);
    assert.match(cardSrc, /target="_blank"/);
    assert.match(cardSrc, /rel="noopener noreferrer"/);
    assert.match(cardSrc, /min-h-\[48px\]/);
    assert.match(cardSrc, /\{whatsappOrderUrl && \(/);

    assert.doesNotMatch(cardSrc, /useCart|CartContext|addItem/);
    assert.doesNotMatch(cardSrc, /Add to Cart|Added to Cart/);
    assert.doesNotMatch(cardSrc, /Out of Stock|isOutOfStock|variant\.stock/);
  });

  it('configures store WhatsApp number 919965677789 consistently across siteConfig, ContactInfo, Footer, and ProductCard', () => {
    assert.equal(normalizeWhatsAppNumber('919965677789'), '919965677789');
    assert.equal(normalizeWhatsAppNumber('+91 99656-77789'), '919965677789');

    const siteConfigSrc = fs.readFileSync(path.join(clientRoot, 'src/data/siteConfig.js'), 'utf8');
    const footerSrc = fs.readFileSync(
      path.join(clientRoot, 'src/components/layout/Footer.jsx'),
      'utf8'
    );
    const contactInfoSrc = fs.readFileSync(
      path.join(clientRoot, 'src/components/contact/ContactInfo.jsx'),
      'utf8'
    );

    assert.match(siteConfigSrc, /whatsappNumber:\s*'919965677789'/);
    assert.doesNotMatch(siteConfigSrc, /910000000000/);
    assert.match(footerSrc, /whatsappLink\(/);
    assert.match(contactInfoSrc, /whatsappLink\(/);

    const url = buildWhatsAppProductUrl(SAMPLE_CATALOG_PRODUCT, SAMPLE_CATALOG_PRODUCT.variants[0], {
      fallbackNumber: '919965677789',
    });
    assert.ok(url?.startsWith('https://wa.me/919965677789?text='));
    const decoded = new URL(url).searchParams.get('text');
    assert.match(decoded, /Product: California Almonds & Jumbo Mix/);
    assert.match(decoded, /Weight: 250g/);
    assert.match(decoded, /Price: ₹450/);
  });
});
