# Buyer purchase page redirects to login

## What was happening

The buyer can log in, so the client updates its authentication state and shows
the **My Purchases** navigation link. The purchases API is protected by the
server's HTTP-only `accessToken` cookie. When the browser does not store or send
that cookie, the API responds with `401 Unauthorized`; the client then redirects
to `/login`.

The cause was setting `SameSite=None` for every environment. Browsers require a
`Secure` cookie when `SameSite=None` is used. Local development uses HTTP, so
the browser rejects that cookie and the protected purchase request appears
unauthenticated.

## Fix

The server now uses environment-appropriate cookie options for registration,
login, token refresh, and logout:

- **Local development (HTTP):** `SameSite=Lax`, `Secure=false`.
- **Production (HTTPS):** `SameSite=None`, `Secure=true`, allowing the browser
  to send the cookie when the frontend and API are on different sites.

The browser must continue to send credentials (`withCredentials: true`), and
the server must allow credentials for the frontend origin. The existing client
API configuration and server CORS setup already do this.

## Run and verify locally

1. Start the server from `server` with `npm start`.
2. Start the client from `client` with `npm run dev`.
3. Log in using a buyer account and open **My Purchases**.
4. In browser developer tools, confirm the `accessToken` cookie is stored and
   the `GET /api/v1/purchases/mine` request succeeds instead of returning 401.

The cookie is HTTP-only, so application JavaScript cannot read it. Do not add
the access token to local storage to work around this issue.
