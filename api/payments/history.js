import { supabase } from '../_lib/supabase.js';
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed.' });
  if (!supabase) return res.status(200).json({ transactions: [] });
  const { data, error } = await supabase.from('transactions').select('*').order('created_at', { ascending: false }).limit(50);
  if (error) return res.status(500).json({ error: 'Could not load transaction history.' });
  return res.status(200).json({ transactions: data || [] });
}
