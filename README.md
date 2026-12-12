# KefayPay JU — interactive campus wallet demo

React + Vite + Express application. It can be deployed as one Render web service or as a Vercel frontend plus Vercel Node API function. The interface includes a camera QR scanner, manual QR payload entry, payment review, request QR generation, wallet QR, searchable transaction activity, CSV export, campus shortcuts, responsive animated UI, and English / Amharic / Afaan Oromo language options.

## Important demo and payment limitations

- This release records **demo transactions only**. It does not transfer real money or connect to a bank.
- QR scanning fills in a recipient and amount, then asks the user to review and confirm. It never pays automatically.
- The wallet balance is illustrative demo data.
- The Open Payments SDK is included as a dependency, but live Open Payments transfers are not implemented. The API deliberately returns HTTP 501 if `PAYMENT_MODE=open-payments` is selected.
- The transaction table is a demo ledger. Do not use it for real student funds without authenticated ownership, robust RLS policies, payment-provider settlement, audit and reconciliation controls.

## Requirements

Node.js 20+ and npm.

## Run locally

```bash
npm install
cp client/.env.example client/.env.local
cp server/.env.example server/.env
npm run dev
```

Open http://localhost:5173. The API health endpoint is http://localhost:4000/api/health. Camera scanning requires localhost or HTTPS and browser camera permission. On a phone, use the deployed HTTPS URL to test the camera.

## Supabase setup

1. Create or open your Supabase project.
2. Run `supabase/schema.sql` in Supabase SQL Editor.
3. In `client/.env.local`, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the Project URL and publishable key (or legacy anon key).
4. In `server/.env`, set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` only if server-side privileged database access is needed. Never expose the service-role/secret key in the browser or commit it.
5. Enable Email provider in Supabase Authentication and configure the local and deployed URLs in Authentication URL Configuration.

The included SQL schema enables RLS on the transactions table and does not grant public access. Server-side persistence uses the service-role key and therefore needs a proper user identity/ownership model before production use.

## Deploy one service on Render

1. Push this folder to a GitHub repository.
2. In Render choose **New → Blueprint** and select the repository; Render reads `render.yaml`.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the Render service environment before building if using Supabase authentication. These are public client values, not secret keys.
4. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` for server-side transaction persistence. Keep the service-role key private.
5. Deploy and test `https://YOUR-SERVICE.onrender.com/api/health`.

Manual Render settings: Root Directory `.`, Build Command `npm install && npm run build`, Start Command `npm start`, Health Check Path `/api/health`. Set `CLIENT_ORIGIN` to your actual Render service URL. Render free services may spin down while idle.

## Deploy frontend + API on Vercel

This repo includes `vercel.json` and `api/index.js`. Import the repository into Vercel with the project root set to the repository root. Vercel uses `npm install && npm run build`, publishes `client/dist`, and routes `/api/health`, `/api/config`, `/api/payments/create` and `/api/payments/history` to dedicated Vercel Node functions under `api/`.

In Vercel Project Settings → Environment Variables, add:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (only if server-side database persistence is enabled)
- `PAYMENT_MODE=demo`
- `CLIENT_ORIGIN` set to the deployed Vercel origin if used

Redeploy after changing `VITE_` variables because Vite embeds them during build. Test `/api/health` after deployment. Vercel serverless functions and Render's always-on Express process have different runtime behavior; check deployment logs if the API function does not initialize.

## QR payload format

A payment request QR contains JSON in this shape:

```json
{
  "type": "kefaypay-payment",
  "recipient": "student@example.com",
  "amount": 85,
  "note": "Campus cafe demo order"
}
```

The scanner validates the type, recipient and positive amount. Users review and confirm before the demo API records anything.

## Docker (optional)

```bash
docker build -t kefaypay-ju .
docker run --rm -p 10000:10000 --env-file server/.env -e NODE_ENV=production kefaypay-ju
```

## Features in this release

- Responsive dashboard with animated hero, wallet summary and campus service shortcuts
- English, Amharic and Afaan Oromo
- Language and theme controls on the sign-in/home screen only
- Email/password Supabase authentication when configured; demo session fallback otherwise
- Camera QR scanner using `@zxing/browser` plus manual QR text entry
- Payment review and explicit demo confirmation
- Payment-request QR generation and personal wallet QR
- Transaction list, search, filters and CSV export
- Render Blueprint, Vercel config, Express API function and optional Dockerfile


## Open Payments SDK version

The server pins `@interledger/open-payments` to `7.4.0`, a published release shown on the npm package page. The previous `^8.3.0` dependency has been removed. Run `npm install` from the repository root to install both workspaces and generate a fresh `package-lock.json`.

## QR camera requirements

The QR scanner uses the browser camera through `@zxing/browser`. Camera access requires a secure context: use `https://` on deployed Render/Vercel sites, or `http://localhost` during local development, and allow camera permission in the browser. The scanner starts only after the user presses **Start camera**. Scanning only fills the payment review form; it never sends a payment automatically.

## Open Payments and demo safety

The project defaults to demo transactions. The SDK dependency is included, but live Open Payments transfers are not enabled by this starter: a real integration requires an Open Payments-enabled wallet provider, wallet address, key pair, key ID, authorization grants, user consent/redirect handling, quote creation, and outgoing-payment creation. Do not set `PAYMENT_MODE=open-payments` expecting demo payments to become real transfers. No real money is moved by the demo API.

## Visual theme

The dashboard uses the pale mint/blue-grey canvas, white rounded panels, slim navigation rail, and teal accents from the supplied reference screenshots. Language and theme controls remain on the dashboard home page only.
