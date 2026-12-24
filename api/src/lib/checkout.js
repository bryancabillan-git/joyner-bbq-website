'use strict';

// Builds Square-hosted checkout links for website orders.
// Card details are entered on Square's page; this code never sees them.

const { randomUUID, randomBytes } = require('node:crypto');

const SQUARE_VERSION = '2026-11-18';
const CONTACT_EMAIL = 'joynerbsbbq@gmail.com';
const SQUARE_TIMEOUT_MS = 15000;
const MAX_LINE_ITEMS = 20;
const MAX_QUANTITY = 99;
const MAX_BODY_BYTES = 20000;

const UNAVAILABLE_MESSAGE = `Online payment isn't available right now. Please email ${CONTACT_EMAIL} to place your order.`;
const PAYMENT_ERROR_MESSAGE = `We couldn't start your payment. Please try again, or email ${CONTACT_EMAIL}.`;

// Prices are in cents and are the only prices Square ever receives.
// Keep these in sync with the data-price values and the wings size options in index.html.
const CATALOG = Object.freeze({
  'brisket':   { name: 'Brisket',   unit: 'each',   squareName: 'Brisket',         amount: 17500 },
  'ribs':      { name: 'Ribs',      unit: 'rack',   squareName: 'Ribs (rack)',     amount: 3000 },
  'dino-ribs': { name: 'Dino Ribs', unit: 'rack',   squareName: 'Dino Ribs (rack)', amount: 9500 },
  'turkey':    { name: 'Turkey',    unit: 'breast', squareName: 'Turkey (breast)', amount: 6500 },
  'wings-20':  { name: '20 Wings',  unit: 'order',  squareName: '20 Wings',        amount: 3000 },
  'wings-50':  { name: '50 Wings',  unit: 'order',  squareName: '50 Wings',        amount: 7500 },
  'wings-100': { name: '100 Wings', unit: 'order',  squareName: '100 Wings',       amount: 14500 }
});

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PREFILL_ERROR_CODES = new Set(['INVALID_PHONE_NUMBER', 'INVALID_EMAIL_ADDRESS']);

function cleanText(value, maxLength) {
  if (typeof value !== 'string') return '';
  // Drop control characters, collapse whitespace, then trim.
  return value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function fail(error) {
  return { ok: false, error };
}

// Validates the browser's request. Only item IDs and quantities are read;
// any price or name the browser sends is ignored.
function parseOrderRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return fail('Invalid request.');
  }

  const { items, customer } = body;

  if (!Array.isArray(items) || items.length === 0) {
    return fail('Your cart is empty.');
  }
  if (items.length > MAX_LINE_ITEMS) {
    return fail('Your cart has too many items. Please email us for large orders.');
  }

  const quantities = new Map();
  for (const item of items) {
    const id = item && typeof item.id === 'string' ? item.id : '';
    const quantity = item ? item.quantity : undefined;

    if (!Object.prototype.hasOwnProperty.call(CATALOG, id)) {
      return fail('One of the items in your cart is no longer available. Please refresh the page and try again.');
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      return fail(`Item quantities must be between 1 and ${MAX_QUANTITY}.`);
    }

    quantities.set(id, (quantities.get(id) || 0) + quantity);
  }

  const lineItems = [];
  for (const [id, quantity] of quantities) {
    if (quantity > MAX_QUANTITY) {
      return fail(`Item quantities must be between 1 and ${MAX_QUANTITY}.`);
    }
    const product = CATALOG[id];
    lineItems.push({
      id,
      name: product.name,
      unit: product.unit,
      squareName: product.squareName,
      quantity,
      unitAmount: product.amount,
      lineTotal: product.amount * quantity
    });
  }

  const source = customer && typeof customer === 'object' ? customer : {};
  const name = cleanText(source.name, 100);
  const email = cleanText(source.email, 254);
  let phoneDigits = typeof source.phone === 'string' ? source.phone.replace(/\D/g, '') : '';
  if (phoneDigits.length === 11 && phoneDigits.startsWith('1')) {
    phoneDigits = phoneDigits.slice(1);
  }
  const notes = cleanText(source.notes, 500);

  if (!name) return fail('Please enter your name.');
  if (!EMAIL_PATTERN.test(email)) return fail('Please enter a valid email address.');
  if (phoneDigits.length !== 10) return fail('Please enter a 10-digit phone number.');

  const subtotal = lineItems.reduce((sum, item) => sum + item.lineTotal, 0);

  // Optional tip, in cents. Capped at the order subtotal to catch typos like 1750 for 17.50.
  const tip = body.tip === undefined || body.tip === null ? 0 : body.tip;
  if (!Number.isInteger(tip) || tip < 0) return fail('Please enter a valid tip amount.');
  if (tip > subtotal) return fail(`The tip can't be more than the order subtotal (${formatDollars(subtotal)}).`);

  return {
    ok: true,
    items: lineItems,
    customer: {
      name,
      email,
      phoneDigits,
      phoneDisplay: `${phoneDigits.slice(0, 3)}-${phoneDigits.slice(3, 6)}-${phoneDigits.slice(6)}`,
      notes
    },
    subtotal,
    tip,
    total: subtotal + tip
  };
}

function formatDollars(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

function readConfig(env) {
  const environment = cleanText(env.SQUARE_ENVIRONMENT, 20).toLowerCase();
  const accessToken = typeof env.SQUARE_ACCESS_TOKEN === 'string' ? env.SQUARE_ACCESS_TOKEN.trim() : '';
  const locationId = cleanText(env.SQUARE_LOCATION_ID, 64);
  const redirectUrl = cleanText(env.SQUARE_REDIRECT_URL, 500);

  if (!['sandbox', 'production'].includes(environment) || !accessToken || !locationId) {
    return null;
  }

  let validRedirect = '';
  if (redirectUrl) {
    try {
      const parsed = new URL(redirectUrl);
      if (parsed.protocol === 'https:') validRedirect = parsed.toString();
    } catch {
      validRedirect = '';
    }
  }

  return {
    environment,
    accessToken,
    locationId,
    redirectUrl: validRedirect,
    baseUrl: environment === 'production' ? 'https://connect.squareup.com' : 'https://connect.squareupsandbox.com'
  };
}

function createOrderNumber() {
  const time = Date.now().toString(36).toUpperCase();
  const random = randomBytes(3).toString('hex').toUpperCase();
  return `JB-${time}-${random}`;
}

function buildRedirectUrl(redirectUrl, orderNumber) {
  if (!redirectUrl) return '';
  const url = new URL(redirectUrl);
  url.searchParams.set('order', orderNumber);
  return url.toString();
}

function buildPaymentNote(orderNumber, order) {
  const { customer } = order;
  const parts = [
    `Website order ${orderNumber}`,
    `Name: ${customer.name}`,
    `Phone: ${customer.phoneDisplay}`,
    `Email: ${customer.email}`
  ];
  if (order.tip > 0) parts.push(`Tip: ${formatDollars(order.tip)}`);
  if (customer.notes) parts.push(`Notes: ${customer.notes}`);
  return parts.join(' | ').slice(0, 500);
}

function buildPaymentLinkRequest({ order, orderNumber, config, includePrefill }) {
  const checkoutOptions = {
    merchant_support_email: CONTACT_EMAIL,
    ask_for_shipping_address: false,
    // Tips are entered on the website's checkout instead, so Square doesn't ask a second time.
    allow_tipping: false,
    // Bank transfers settle over several days and can fail after checkout.
    accepted_payment_methods: { bank_account: false }
  };

  const redirect = buildRedirectUrl(config.redirectUrl, orderNumber);
  if (redirect) checkoutOptions.redirect_url = redirect;

  const request = {
    idempotency_key: randomUUID(),
    description: `Website order ${orderNumber}`,
    order: {
      location_id: config.locationId,
      reference_id: orderNumber,
      line_items: order.items.map(item => ({
        name: item.squareName,
        quantity: String(item.quantity),
        base_price_money: { amount: item.unitAmount, currency: 'USD' }
      }))
    },
    checkout_options: checkoutOptions,
    payment_note: buildPaymentNote(orderNumber, order)
  };

  // A fixed-amount, non-taxable, order-wide charge named "Tip", as Square recommends for
  // adding a set tip amount to an order. It shows as its own line on Square's checkout page.
  if (order.tip > 0) {
    request.order.service_charges = [{
      name: 'Tip',
      amount_money: { amount: order.tip, currency: 'USD' },
      calculation_phase: 'TOTAL_PHASE',
      taxable: false,
      scope: 'ORDER'
    }];
  }

  if (includePrefill) {
    request.pre_populated_data = {
      buyer_email: order.customer.email,
      buyer_phone_number: `+1${order.customer.phoneDigits}`
    };
  }

  return request;
}

async function callSquare(config, requestBody, fetchImpl) {
  const response = await fetchImpl(`${config.baseUrl}/v2/online-checkout/payment-links`, {
    method: 'POST',
    headers: {
      'Square-Version': SQUARE_VERSION,
      'Authorization': `Bearer ${config.accessToken}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify(requestBody),
    signal: AbortSignal.timeout(SQUARE_TIMEOUT_MS)
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  return { ok: response.ok, status: response.status, data };
}

function squareErrorCodes(data) {
  return Array.isArray(data && data.errors) ? data.errors.map(error => `${error.code || 'UNKNOWN'}${error.field ? `@${error.field}` : ''}`) : [];
}

// Square's own error descriptions, for Sandbox diagnostics only. The access token is
// removed in case it ever appears in a description.
function squareErrorDetails(data, accessToken) {
  if (!Array.isArray(data && data.errors)) return [];
  return data.errors.slice(0, 5).map(error => {
    let detail = typeof error.detail === 'string' ? error.detail : '';
    if (accessToken) detail = detail.split(accessToken).join('[redacted]');
    return { code: error.code || 'UNKNOWN', field: error.field || '', detail: detail.slice(0, 300) };
  });
}

function isPrefillError(result) {
  if (result.ok || result.status !== 400 || !Array.isArray(result.data.errors)) return false;
  return result.data.errors.some(error =>
    PREFILL_ERROR_CODES.has(error.code) || (typeof error.field === 'string' && error.field.startsWith('pre_populated_data'))
  );
}

function isSquareCheckoutUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && (url.hostname === 'square.link' || url.hostname.endsWith('.square.link'));
  } catch {
    return false;
  }
}

function jsonResponse(status, body) {
  return {
    status,
    jsonBody: body,
    headers: { 'Cache-Control': 'no-store' }
  };
}

// In Sandbox, failed responses include Square's error codes and descriptions (with the
// access token removed) so problems can be diagnosed without server logs.
// Production responses stay generic.
function paymentErrorResponse(config, debug) {
  const body = { error: PAYMENT_ERROR_MESSAGE };
  if (config.environment === 'sandbox' && debug) body.debug = debug;
  return jsonResponse(502, body);
}

async function handleCreatePaymentLink(request, context, deps) {
  const { env, fetchImpl, createQrCode } = deps;
  const config = readConfig(env);

  if (!config) {
    context.error('Square checkout is not configured. Check SQUARE_ENVIRONMENT, SQUARE_ACCESS_TOKEN and SQUARE_LOCATION_ID.');
    return jsonResponse(503, { error: UNAVAILABLE_MESSAGE });
  }

  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > MAX_BODY_BYTES) {
    return jsonResponse(413, { error: 'Invalid request.' });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse(400, { error: 'Invalid request.' });
  }

  const order = parseOrderRequest(body);
  if (!order.ok) {
    return jsonResponse(400, { error: order.error });
  }

  const orderNumber = createOrderNumber();

  let result;
  try {
    result = await callSquare(config, buildPaymentLinkRequest({ order, orderNumber, config, includePrefill: true }), fetchImpl);

    // Square rejects some email addresses and phone numbers. Retry without pre-filling
    // them so the customer can type them on Square's page instead.
    if (isPrefillError(result)) {
      context.warn(`Square rejected pre-filled contact details (${squareErrorCodes(result.data).join(', ')}); retrying without them.`);
      result = await callSquare(config, buildPaymentLinkRequest({ order, orderNumber, config, includePrefill: false }), fetchImpl);
    }
  } catch (error) {
    const errorName = error && error.name ? error.name : 'Error';
    context.error(`Square request failed: ${errorName}`);
    return paymentErrorResponse(config, { error: errorName });
  }

  const paymentLink = result.data && result.data.payment_link;
  if (!result.ok || !paymentLink || !isSquareCheckoutUrl(paymentLink.url)) {
    const codes = squareErrorCodes(result.data);
    context.error(`Square CreatePaymentLink failed with status ${result.status}: ${codes.join(', ') || 'no error details'}`);
    return paymentErrorResponse(config, { status: result.status, codes, errors: squareErrorDetails(result.data, config.accessToken) });
  }

  const squareOrder = result.data.related_resources && Array.isArray(result.data.related_resources.orders)
    ? result.data.related_resources.orders[0]
    : null;
  const squareTotal = squareOrder && squareOrder.total_money ? squareOrder.total_money.amount : undefined;
  const total = Number.isInteger(squareTotal) ? squareTotal : order.total;

  let qrCode = '';
  try {
    qrCode = await createQrCode(paymentLink.url);
  } catch {
    qrCode = '';
  }

  context.log(`Created Square payment link for ${orderNumber} (${order.items.length} line items, tip ${order.tip} cents, total ${total} cents).`);

  return jsonResponse(200, {
    url: paymentLink.url,
    orderNumber,
    squareOrderId: paymentLink.order_id || '',
    items: order.items.map(({ name, unit, quantity, unitAmount, lineTotal }) => ({ name, unit, quantity, unitAmount, lineTotal })),
    subtotal: order.subtotal,
    tip: order.tip,
    total,
    qrCode
  });
}

module.exports = {
  CATALOG,
  SQUARE_VERSION,
  parseOrderRequest,
  readConfig,
  buildPaymentLinkRequest,
  isSquareCheckoutUrl,
  handleCreatePaymentLink
};
