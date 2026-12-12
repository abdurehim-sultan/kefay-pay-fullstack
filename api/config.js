export default function handler(_req, res) {
  res.status(200).json({
    paymentMode: process.env.PAYMENT_MODE || 'demo',
    openPaymentsConfigured: Boolean(process.env.OPEN_PAYMENTS_WALLET_ADDRESS && process.env.OPEN_PAYMENTS_KEY_ID && (process.env.OPEN_PAYMENTS_PRIVATE_KEY_PATH || process.env.OPEN_PAYMENTS_PRIVATE_KEY))
  });
}
