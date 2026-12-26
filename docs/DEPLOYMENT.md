# Vercel deployment

## Production client

The frontend is deployed on Vercel:

**Client:** [https://zufair-real-estate-frontend.vercel.app/](https://zufair-real-estate-frontend.vercel.app/)

The Vite project uses `client` as its root directory, `npm run build` as its
build command, and `dist` as its output directory. The checked-in
`client/vercel.json` rewrites client-side routes to `index.html`.

## Express API

The API is a separate Express application in `server`. Its routes are mounted
under `/api/v1`, and the frontend needs the API's own deployed origin. The
frontend URL above is **not** the API URL: this repository has no Vercel API
routing configuration, and `/api/v1/property` on the client deployment serves
the frontend page.

Deploy the Express server as a separate API service/project and confirm that
`<API origin>/api/v1/property` returns API data before connecting the frontend.
The server currently starts with `npm start` and listens on `PORT`; its Vercel
deployment/runtime configuration must be set up for the chosen server project.
Do not use the client URL as `VITE_API_URL` unless API routing has actually
been configured there.

Set these environment variables in the API deployment:

| Variable | Purpose |
|---|---|
| `CLIENT_URL` | `https://zufair-real-estate-frontend.vercel.app` (no trailing slash), for credentialed CORS |
| `MONGODB_URI` | MongoDB connection URI |
| `ACCESS_TOKEN_SECRET` | Secret for access tokens |
| `REFRESH_TOKEN_SECRET` | Secret for refresh tokens |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary account name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

For checkout, also configure `SAFEPAY_API_KEY`, `SAFEPAY_SECRET_KEY`,
`SAFEPAY_WEBHOOK_SECRET`, and `SAFEPAY_ENVIRONMENT`. Use `sandbox` with sandbox
credentials. Configure Safepay to send `payment.succeeded` and
`payment.failed` events to:

```text
<API origin>/api/v1/purchases/safepay/webhook
```

Keep secrets in deployment environment settings, never in source control.

## Connect and verify

1. In the Vercel client project's environment settings, set `VITE_API_URL` to
   the API origin, for example `https://<your-api-project>.vercel.app`. The
   client adds `/api/v1` automatically; an origin already ending in `/api/v1`
   is also accepted.
2. Redeploy the client after changing `VITE_API_URL`.
3. Confirm the API allows the client origin in `CLIENT_URL`, database access
   works, and `/api/v1/property` returns a JSON response.
4. Open the client URL, browse properties, and verify sign-in and any enabled
   checkout flow against the deployed API.
