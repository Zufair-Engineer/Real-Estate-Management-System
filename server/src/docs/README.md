<div align="center">

# Backend Documentation

### Real-Estate Management System

![API](https://img.shields.io/badge/API-Express-4B9E4B?style=for-the-badge)
![Database](https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Payments](https://img.shields.io/badge/Payments-Safepay-2563EB?style=for-the-badge)
![Tests](https://img.shields.io/badge/Tests-Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

> A feature-oriented guide to the Express API, data flows, permissions, uploads, and payment processing.

</div>

---

## Documentation map

| Guide | What it covers |
|---|---|
| [Authentication and authorization](AUTHENTICATION.md) | Registration, sessions, token cookies, roles, and authentication middleware |
| [Property management](PROPERTY_MANAGEMENT.md) | Listing creation, public browsing, ownership, updates, and deletion |
| [Purchases and Safepay](PURCHASES_AND_SAFEPAY.md) | Reservations, checkout, payment verification, webhooks, and purchase status |
| [Admin agent approvals](ADMIN_AGENT_APPROVALS.md) | Reviewing agent applications and provisioning an administrator |
| [Media uploads](MEDIA_UPLOADS.md) | Avatar and property image validation, memory handling, and Cloudinary |
| [Backend architecture](BACKEND_ARCHITECTURE.md) | Startup, middleware, API routes, database connection, errors, and tests |

## Request flow at a glance

```mermaid
flowchart LR
    Client[Frontend client] --> API[Express API /api/v1]
    API --> Auth{Protected route?}
    Auth -->|Yes| Cookie[Verify accessToken cookie]
    Auth -->|No| Handler[Route handler]
    Cookie --> Role{Role required?}
    Role -->|Yes| Check[Check authenticated role]
    Role -->|No| Handler
    Check --> Handler
    Handler --> DB[(MongoDB)]
    Handler --> Media[Cloudinary when uploading]
    Handler --> Payment[Safepay for checkout]
    Handler --> Response[JSON response]
```

## Start and test

From the `server` directory, start the development server with:

```powershell
npm run dev
```

Run the backend test suite separately:

```powershell
npm test
```

The API uses `PORT` (default `3000`) and mounts application endpoints under
`/api/v1`. Required environment variables and request middleware are covered
in [Backend architecture](BACKEND_ARCHITECTURE.md). Never commit production
credentials.
