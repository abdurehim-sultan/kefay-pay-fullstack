export default function handler(_req, res) {
  res.status(200).json({ ok: true, service: 'KefayPay JU API', paymentMode: process.env.PAYMENT_MODE || 'demo' });
}
