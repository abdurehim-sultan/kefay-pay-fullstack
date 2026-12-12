import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import { createPaymentRouter } from './payments.js';

const app=express();
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(__dirname,'../../');
const origins=(process.env.CLIENT_ORIGIN||'http://localhost:5173').split(',').map(x=>x.trim());
app.use(helmet({crossOriginResourcePolicy:{policy:'cross-origin'}}));
app.use(cors({origin:(origin,cb)=>!origin||origins.includes(origin)?cb(null,true):cb(new Error('Origin not allowed')),credentials:true}));
app.use(express.json({limit:'100kb'}));

const supabase=process.env.SUPABASE_URL&&process.env.SUPABASE_SERVICE_ROLE_KEY
 ? createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false}})
 : null;
app.get('/api/health',(_req,res)=>res.json({ok:true,service:'KefayPay JU API',paymentMode:process.env.PAYMENT_MODE||'demo',database:!!supabase}));
app.get('/api/config',(_req,res)=>res.json({paymentMode:process.env.PAYMENT_MODE||'demo',openPaymentsConfigured:!!(process.env.OPEN_PAYMENTS_WALLET_ADDRESS&&process.env.OPEN_PAYMENTS_KEY_ID&&(process.env.OPEN_PAYMENTS_PRIVATE_KEY_PATH||process.env.OPEN_PAYMENTS_PRIVATE_KEY))}));
app.use('/api/payments',createPaymentRouter({supabase}));
app.use('/api',(_req,res)=>res.status(404).json({error:'API route not found'}));

if(process.env.NODE_ENV==='production'&&!process.env.VERCEL){
 const dist=path.join(root,'client/dist');
 app.use(express.static(dist));
 app.get('*',(req,res)=>res.sendFile(path.join(dist,'index.html')));
}
const port=Number(process.env.PORT)||4000;
if(!process.env.VERCEL){app.listen(port,()=>console.log(`KefayPay API listening on ${port}`));}
export default app;