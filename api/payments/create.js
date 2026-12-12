import { randomUUID } from 'node:crypto';
import { supabase } from '../_lib/supabase.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  const { recipient, amount, currency = 'ETB', note = '' } = req.body || {};
  const value = Number(amount);
  if (!recipient || !Number.isFinite(value) || value <= 0 || value > 1000000) {
    return res.status(400).json({ error: 'Enter a recipient and a valid amount.' });
  }
  if ((process.env.PAYMENT_MODE || 'demo') === 'open-payments') {
    return res.status(501).json({ error: 'Live Open Payments execution is not enabled. No payment was made.' });
  }
  const payment = { id: randomUUID(), recipient: String(recipient).slice(0, 254), amount: value, currency, note: String(note).slice(0, 500), status: 'demo-completed', created_at: new Date().toISOString(), mode: 'demo' };
  if (supabase) {
    const { error } = await supabase.from('transactions').insert(payment);
    if (error) console.error('Transaction persistence failed:', error.message);
  }
  return res.status(201).json({ payment, message: 'Demo transaction recorded. No money was transferred.' });
}
