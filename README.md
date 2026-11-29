# Real-Estate-Management-System
This is Full Stack Real-Estate Website

## Property listings and purchases

Agents and admins can create property listings from **Add Property**. Buyers can browse sale listings and start a full-price Safepay checkout in PKR. A property is marked sold only after a verified Safepay payment.

Copy `server/.env.example` to `server/.env` and set `SAFEPAY_API_KEY`, `SAFEPAY_SECRET_KEY`, and `SAFEPAY_WEBHOOK_SECRET` from the Safepay sandbox dashboard. Keep these secrets out of source control. Use `SAFEPAY_ENVIRONMENT=sandbox` for test payments.

Configure a Safepay webhook endpoint at `https://<your-public-server>/api/v1/purchases/safepay/webhook` and subscribe to `payment.succeeded` and `payment.failed`. The app also checks Safepay's tracker status when a buyer returns from checkout, so payment completion does not depend on the browser redirect alone.

See the [Safepay Express Checkout guide](https://safepay-docs.netlify.app/build-your-integration/express-checkout?platform=web) for sandbox credentials and test payment setup.

## Vercel deployment

Deploy `client` and `server` as separate Vercel projects with their respective folders as the project root directories. Production frontend builds use `VITE_API_URL` from `client/.env.production` to call the backend. Set `CLIENT_URL` in the server project's Vercel environment to `https://real-estate-management-system-flame-ten.vercel.app`, and configure `MONGODB_URI` and the payment credentials there as well. The server project routes API requests through its Vercel serverless entry point.
