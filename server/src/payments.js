import { Router } from 'express';
import { randomUUID } from 'node:crypto';

export function createPaymentRouter({supabase}){
 const router=Router();
 router.post('/create',async(req,res)=>{
  const {recipient,amount,currency='ETB',note=''}=req.body||{};
  const value=Number(amount);
  if(!recipient||!Number.isFinite(value)||value<=0||value>1000000) return res.status(400).json({error:'Enter a recipient and a valid amount.'});
  const mode=process.env.PAYMENT_MODE||'demo';
  // This demo deliberately does not claim to move real money. Live Open Payments requires
  // a provider-issued wallet, private key, grants, quote and user-authorized payment flow.
  if(mode==='open-payments') return res.status(501).json({error:'Live Open Payments execution is not enabled in this starter. Configure a wallet provider and implement its authorization/grant flow before accepting real payments.'});
  const payment={id:randomUUID(),recipient,amount:value,currency,note,status:'demo-completed',created_at:new Date().toISOString(),mode:'demo'};
  if(supabase){
   const {error}=await supabase.from('transactions').insert(payment);
   if(error) console.error('Transaction persistence failed:',error.message);
  }
  return res.status(201).json({payment,message:'Demo transaction recorded. No money was transferred.'});
 });
 router.get('/history',async(_req,res)=>{
  if(!supabase) return res.json({transactions:[]});
  const {data,error}=await supabase.from('transactions').select('*').order('created_at',{ascending:false}).limit(50);
  if(error) return res.status(500).json({error:'Could not load transaction history.'});
  res.json({transactions:data||[]});
 });
 return router;
}