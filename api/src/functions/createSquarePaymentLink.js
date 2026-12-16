'use strict';

const { app } = require('@azure/functions');
const QRCode = require('qrcode');
const { handleCreatePaymentLink } = require('../lib/checkout');

// POST /api/createSquarePaymentLink
// Creates a one-time Square-hosted checkout page for the customer's cart.
app.http('createSquarePaymentLink', {
  methods: ['POST'],
  authLevel: 'anonymous',
  handler: (request, context) => handleCreatePaymentLink(request, context, {
    env: process.env,
    fetchImpl: globalThis.fetch,
    createQrCode: url => QRCode.toDataURL(url, { margin: 1, width: 240, errorCorrectionLevel: 'M' })
  })
});
