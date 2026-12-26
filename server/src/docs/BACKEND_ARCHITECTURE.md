<div align="center">

# Backend architecture

### Express API, MongoDB, middleware, and response flow

![Runtime](https://img.shields.io/badge/Runtime-Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![API](https://img.shields.io/badge/API-Express-4B9E4B?style=for-the-badge)
![Database](https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

> An implementation guide to how requests enter the server, reach a feature route, and become JSON responses.

</div>

---

## Contents

- [Request lifecycle](#request-lifecycle)
- [Route map](#route-map)
- [Database and runtime](#database-and-runtime)
- [Environment configuration](#environment-configuration)
- [Response and error format](#response-and-error-format)
- [Run and test](#run-and-test)

## Request lifecycle

```mermaid
flowchart TD
    Start[HTTP request] --> Cors[CORS: CLIENT_URL with credentials]
    Cors --> Api{Path starts /api/v1?}
    Api -->|Yes| DB[Connect or reuse MongoDB connection]
    DB --> Webhook{Safepay webhook path?}
    Webhook -->|Yes| Raw[Read raw body for signature validation]
    Webhook -->|No| Parse[Parse JSON, URL-encoded body, and cookies]
    Raw --> Handler[Route and controller]
    Parse --> Handler
    Handler --> Success[ApiResponse JSON]
    Handler --> Failure[asyncHandler forwards error]
    Failure --> Multer{Multer error?}
    Multer -->|Yes| Convert[Convert to ApiError]
    Multer -->|No| Shared[Shared error middleware]
    Convert --> Shared
    Shared --> Error[Consistent JSON error]
```

The Safepay webhook receives a raw body before the regular JSON parser so its
signature can be checked against the original bytes. The regular API routes
are mounted under `/api/v1`.

## Route map

| Mount point | Feature | Authorization |
|---|---|---|
| `/api/v1/auth` | Register, login, logout, current user, profile update, token refresh | Endpoint-specific |
| `/api/v1/property` | Create, browse, read, update, and delete listings | Public reads; writes require agent/admin |
| `/api/v1/purchases` | Checkout, buyer purchase history, and status | Buyer |
| `/api/v1/admin` | Review pending agent applications | Admin |
| `/api/v1/purchases/safepay/webhook` | Safepay event receiver | HMAC signature verification |

Protected routes use the `accessToken` HTTP-only cookie. The `protect`
middleware verifies it and loads the active user; `authorizedRoles` applies
role restrictions and blocks unapproved agents.

## Database and runtime

`server.js` loads environment variables, connects MongoDB, and starts the
Express app on `PORT` (default `3000`). The app also connects on `/api/v1`
requests; the database module reuses an established connection or an in-flight
connection promise.

Core MongoDB models:

| Model | Stores |
|---|---|
| `User` | Account, role, agent approval status, avatar, and hashed refresh token |
| `Property` | Listing details, owner, images, availability, and checkout reservation |
| `Purchase` | Buyer, property, PKR amount, Safepay tracker, and payment state |

## Environment configuration

| Variable | Required when | Purpose |
|---|---|---|
| `PORT` | Optional | HTTP port; defaults to `3000` |
| `CLIENT_URL` | Optional | Allowed credentialed CORS origin and payment return origin |
| `MONGODB_URI` or `MONGODB_LOCAL` | API runtime | MongoDB connection string |
| `ACCESS_TOKEN_SECRET` | Authentication | Signs access tokens |
| `REFRESH_TOKEN_SECRET` | Authentication | Signs refresh tokens |
| `ACCESS_TOKEN_EXPIRY`, `REFRESH_TOKEN_EXPIRY` | Optional | Override token lifetime defaults |
| `NODE_ENV` | Production deployment | Enables secure cookie settings in production |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Server startup | Cloudinary media storage |
| `SAFEPAY_API_KEY`, `SAFEPAY_SECRET_KEY` | Checkout | Safepay API authentication |
| `SAFEPAY_WEBHOOK_SECRET` | Webhook handling | Verifies Safepay webhook signatures |
| `SAFEPAY_ENVIRONMENT` | Optional | `sandbox` by default; may be `production` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin seed command | Admin provisioning; password must be at least 12 characters |
| `ADMIN_NAME` | Optional admin seed | Admin display name |

Store values in the server's environment, not source control. `CLIENT_URL`
defaults to local Vite development when omitted. The server allows credentials
for the configured origin.

## Response and error format

Successful controller responses use `ApiResponse`:

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Operation completed",
  "data": {}
}
```

Errors use a consistent envelope:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Helpful error message",
  "errors": []
}
```

The shared error middleware maps Mongoose validation errors to `400`, duplicate
keys to `409`, invalid IDs to `400`, and invalid or expired JWTs to `401`.
Unexpected server errors return a generic `500` message and are logged.
Development responses may include a stack trace.

## Run and test

From the `server` directory, start the development server with:

```powershell
npm run dev
```

Run the test suite separately:

```powershell
npm test
```

`npm start` runs the production entry point. Tests use Vitest and Supertest;
database, Cloudinary, and Safepay dependencies are mocked in feature tests.

### Main files

| File | Responsibility |
|---|---|
| [`app.js`](../../app.js) | Express middleware and route mounts |
| [`server.js`](../../server.js) | Environment loading, database startup, and HTTP listener |
| [`db.js`](../config/db.js) | MongoDB connection reuse |
| [`error.middleware.js`](../middlewares/error.middleware.js) | API error normalization |
| [`ApiResponse.js`](../utils/ApiResponse.js) | Success response envelope |
