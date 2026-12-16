import { formatPrice } from './formatPrice.js';

export const DEFAULT_STORE_NAME = 'SHOBA JJ STORE';

const ALLOWED_RAW_PHONE_RE = /^\+?[\d\s()-]+$/;
const E164_DIGITS_RE = /^[1-9]\d{9,14}$/;
const INDIA_DIGITS_RE = /^91[1-9]\d{9}$/;
const ALL_ZERO_SUBSCRIBER_RE = /^[1-9]\d{0,2}0{6,}$/;
const PLACEHOLDER_NUMBERS = new Set(['910000000000']);

/**
 * Normalizes a business WhatsApp phone number to international digits-only format.
 * Rejects placeholders (e.g. 910000000000), zero subscribers, and invalid lengths.
 */
export function normalizeWhatsAppNumber(rawNumber) {
  if (typeof rawNumber !== 'string') {
    return null;
  }

  const trimmed = rawNumber.trim();
  if (!trimmed || !ALLOWED_RAW_PHONE_RE.test(trimmed)) {
    return null;
  }

  if (trimmed.indexOf('+', 1) !== -1) {
    return null;
  }

  const digits = trimmed.replace(/\D/g, '');
  if (!E164_DIGITS_RE.test(digits)) {
    return null;
  }

  if (PLACEHOLDER_NUMBERS.has(digits) || ALL_ZERO_SUBSCRIBER_RE.test(digits)) {
    return null;
  }

  if (digits.startsWith('91') && !INDIA_DIGITS_RE.test(digits)) {
    return null;
  }

  return digits;
}

/**
 * Resolves and validates the configured store business WhatsApp number.
 */
export function getConfiguredStoreWhatsAppNumber({ storeNumber, fallbackNumber } = {}) {
  const envNumber =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_STORE_WHATSAPP_NUMBER
      : undefined;

  const candidate =
    typeof storeNumber === 'string' && storeNumber.trim()
      ? storeNumber
      : typeof envNumber === 'string' && envNumber.trim()
        ? envNumber
        : fallbackNumber;

  return normalizeWhatsAppNumber(candidate);
}

function buildWhatsAppChatUrl(message, { storeNumber, fallbackNumber } = {}) {
  if (!message) {
    return null;
  }

  const digits = getConfiguredStoreWhatsAppNumber({ storeNumber, fallbackNumber });
  if (!digits) {
    return null;
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a pre-filled WhatsApp enquiry/order message for a single product
 * and its selected weight variant with fixed price (independent of stock).
 */
export function buildWhatsAppProductMessage(
  product,
  variant,
  { storeName = DEFAULT_STORE_NAME } = {}
) {
  if (!product || typeof product !== 'object') {
    return null;
  }

  const productName = typeof product.name === 'string' ? product.name.trim() : '';
  if (!productName) {
    return null;
  }

  if (!variant || typeof variant !== 'object') {
    return null;
  }

  const weight = typeof variant.weight === 'string' ? variant.weight.trim() : '';
  if (!weight) {
    return null;
  }

  if (typeof variant.price !== 'number' || !Number.isFinite(variant.price) || variant.price <= 0) {
    return null;
  }

  const cleanStoreName =
    typeof storeName === 'string' && storeName.trim() ? storeName.trim() : DEFAULT_STORE_NAME;

  return [
    `Hello ${cleanStoreName},`,
    'I would like to order this product:',
    '',
    `Product: ${productName}`,
    `Weight: ${weight}`,
    `Price: ${formatPrice(variant.price)}`,
  ].join('\n');
}

/**
 * Generates an official WhatsApp Click-to-Chat URL for a selected product variant,
 * returning null if product/variant details or the store number are invalid.
 */
export function buildWhatsAppProductUrl(
  product,
  variant,
  { storeNumber, fallbackNumber, storeName = DEFAULT_STORE_NAME } = {}
) {
  const message = buildWhatsAppProductMessage(product, variant, { storeName });
  return buildWhatsAppChatUrl(message, { storeNumber, fallbackNumber });
}
