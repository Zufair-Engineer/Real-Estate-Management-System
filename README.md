# Real Estate Management System

<div align="center">

### Discover, list, and purchase property through a role-aware full-stack app

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)](client/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](client/)
[![Express](https://img.shields.io/badge/Express-5-4B9E4B?style=for-the-badge&logo=express&logoColor=white)](server/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](server/)

**Live client:** [zufair-real-estate-frontend.vercel.app](https://zufair-real-estate-frontend.vercel.app/)

</div>

---

## Project overview

This repository contains a React frontend and an Express/MongoDB API for
discovering and managing real-estate listings. Visitors can browse properties;
buyers can save listings and use Safepay checkout for sale properties; approved
agents can publish listings; and administrators review agent applications.

The app uses three account roles:

| Role | Main activities |
|---|---|
| **Buyer** | Browse and save listings, purchase sale properties, and track transactions |
| **Agent** | After admin approval, create listings and manage only owned listings through authorized API operations |
| **Admin** | Approve or reject agent applications and create listings; the API also permits admin listing updates/deletions |

The seller/listing-manager role is named **agent** in the application. The
frontend currently has listing creation and agent approval screens; it does
not provide dedicated edit/delete screens even though the API supports those
operations.

## Feature inventory

The client is organized into **eight user-facing areas**. The backend provides
**five feature domains**, supported by shared API/runtime infrastructure.
These are documentation groups, not a count of individual controls or API
operations.

### Client features

| Area | What users can do |
|---|---|
| Home and navigation | Search by location/type, explore categories and featured listings, navigate role-specific pages |
| Property discovery | Filter and sort listings, switch grid/list layouts, view property details and photos |
| Authentication | Register or sign in as a buyer or agent; admins sign in to provisioned accounts |
| Wishlist | Save and remove properties; saved IDs persist per user in that browser |
| Listing workflows | Approved agents/admins create sale or rental listings with photos |
| Buyer purchases | Start Safepay checkout, view purchases, and check pending payment status |
| Account and contact | Edit profile details and avatar; use the contact form interface |
| Shared UI and routes | Responsive navigation, loading/empty/error states, access-denied and not-found pages |

### Backend feature domains

| Domain | What the API provides |
|---|---|
| Authentication and authorization | Cookie-based JWT sessions, profile operations, role and agent-approval checks |
| Property management | Public available-listing reads and authorized listing writes |
| Purchases and Safepay | Temporary checkout reservations, tracker verification, payment webhooks, purchase history |
| Admin agent approvals | Pending-agent queue and approve/reject actions |
| Media uploads | Validated avatar and property-image uploads to Cloudinary |

### Current frontend limitations

- The contact form currently simulates a send; it does not deliver a message to
  an API or email service.
- Newsletter signup, footer social icons, and legal labels are placeholders.
- The login page's forgot-password link has no implemented route.
- Wishlist data is browser-local and does not sync between devices.
- Existing listings have no edit/delete screens, although the API enforces
  owner/admin permissions for those operations.
- A payment marked `review_required` needs operator/admin investigation; no
  admin resolution screen is currently available.

For a concise role-based walkthrough, see the [user guide](docs/USER_GUIDE.md).

## How the system works

### Application architecture

```mermaid
flowchart LR
    Visitor[Visitor or account holder] --> Browser[React + Vite client]
    Browser -->|Credentialed API requests| API[Express API /api/v1]
    API -->|Mongoose models| DB[(MongoDB)]
    API -->|Avatar and listing images| Cloudinary[(Cloudinary)]
    API -->|Create checkout / verify tracker| Safepay[Safepay]
    Safepay -->|Signed payment events| API
    API -->|User, listing, or purchase response| Browser
```

The frontend handles forms, navigation, and display. The backend remains the
authority for authentication, role checks, ownership, listing status, and
payment verification.

### Typical buyer and listing lifecycle

```mermaid
flowchart TD
    Browse[Browse available properties] --> Details[Open property details]
    Details -->|Save for later| Wish[Add to browser-local wishlist]
    Details -->|Buy available sale property| Checkout[Create purchase + one-hour reservation]
    Checkout --> Safepay[Complete Safepay checkout]
    Safepay --> Verify[Verify tracker, amount, currency, and reservation]
    Verify -->|Verified| Sold[Mark purchase paid and property sold]
    Verify -->|Expired or cancelled| Release[Fail/cancel purchase and release reservation]
    Verify -->|Mismatch or reservation conflict| Review[Mark purchase review_required]
```

### Agent onboarding

```mermaid
flowchart LR
    Apply[Agent registers] --> Pending[Application pending; no login session]
    Pending --> AdminReview[Admin reviews application]
    AdminReview -->|Approve| Active[Agent may sign in and create listings]
    AdminReview -->|Reject| Denied[Agent access remains blocked]
```

An agent cannot sign in or manage listings before approval. Public registration
does not create admin accounts.

## API and access map

All API paths use the `/api/v1` prefix.

| Route | Access | Purpose |
|---|---|---|
| `/auth/register`, `/auth/login` | Public | Create buyer/agent accounts or sign in |
| `/auth/me`, `/auth/getme` (`GET`), `/auth/logout` (`GET`) | Access-token cookie | Read current user or sign out |
| `/auth/refreshAccessToken` (`POST`) | Refresh-token cookie | Rotate session tokens |
| `/auth/me` (`PATCH`) | Access-token cookie | Update profile and optional avatar |
| `/property` (`GET`), `/property/:id` (`GET`) | Public | Browse or view available listings |
| `/property/create` (`POST`) | Approved agent/admin | Create a listing |
| `/property/:id` (`PUT`, `DELETE`) | Listing-owning agent or admin | Update or delete a listing |
| `/purchases/:propertyId/checkout` (`POST`) | Buyer | Start checkout for an available sale listing |
| `/purchases/mine` (`GET`), `/purchases/:purchaseId/status` (`GET`) | Buyer | Read own purchases and payment status |
| `/purchases/safepay/webhook` (`POST`) | Verified Safepay signature | Process payment events |
| `/admin/agents/pending` (`GET`) | Admin | List pending agent applications |
| `/admin/agents/:id/approval` (`PATCH`) | Admin | Approve or reject a pending agent |

Protected API operations require the `accessToken` HTTP-only cookie. Backend
authorization is enforced independently of frontend route visibility.

## Data model snapshot

| Model | Key information |
|---|---|
| `User` | Name, email, password hash, role, agent approval status, avatar, active state |
| `Property` | Type, sale/rent purpose, price, location, area, images, status, owner and optional reservation |
| `Purchase` | Buyer, property, amount/currency, provider tracker, payment status and timestamps |

Property statuses include `available`, `sold`, and `rented`. Purchase statuses
include `pending`, `paid`, `failed`, `cancelled`, and `review_required`.
Passwords and refresh tokens are stored as hashes; image binaries are stored
with Cloudinary rather than in MongoDB.

## Technology stack

| Layer | Main technologies |
|---|---|
| Frontend | React 19, Vite, React Router, Tailwind CSS, Axios |
| UI support | Lucide icons, React Hot Toast, React Easy Crop |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt, HTTP-only cookies |
| Media | Multer in-memory upload validation, Cloudinary |
| Payments | Safepay Node SDK and signed webhook verification |
| Tests | Vitest, React Testing Library, Supertest |

## Repository layout

```text
.
├── client/
│   ├── src/
│   │   ├── components/       # Shared layout, home, property, and auth UI
│   │   ├── context/          # Authentication and wishlist state
│   │   ├── pages/            # Route-level screens
│   │   ├── services/         # API calls
│   │   ├── tests/            # Frontend tests
│   │   └── docs/             # Frontend feature documentation
│   └── vercel.json           # Client-side route fallback
├── server/
│   ├── src/
│   │   ├── config/           # MongoDB and Cloudinary setup
│   │   ├── controllers/      # Request handling and business rules
│   │   ├── middlewares/      # Auth, roles, uploads, errors
│   │   ├── models/            # Mongoose schemas
│   │   ├── routes/            # API route definitions
│   │   ├── services/          # Safepay integration
│   │   ├── tests/             # Backend tests
│   │   └── docs/              # Backend feature documentation
│   ├── app.js
│   └── server.js
└── docs/                      # Deployment, user, and feature notes
```

## Run locally

Requirements: Node.js/npm, a MongoDB database, and Cloudinary credentials.
Safepay credentials are needed to exercise checkout.

### 1. Configure the backend

In PowerShell from the repository root:

```powershell
Set-Location .\server
Copy-Item .env.example .env
```

Edit `server/.env` before starting the API. Set a MongoDB URI, strong unique
`ACCESS_TOKEN_SECRET` and `REFRESH_TOKEN_SECRET`, Cloudinary credentials, and
the local frontend origin:

```dotenv
PORT=3000
CLIENT_URL=http://localhost:5173
MONGODB_URI=<your-mongodb-uri>
ACCESS_TOKEN_SECRET=<a-long-random-secret>
REFRESH_TOKEN_SECRET=<another-long-random-secret>
CLOUDINARY_CLOUD_NAME=<your-cloud-name>
CLOUDINARY_API_KEY=<your-cloudinary-key>
CLOUDINARY_API_SECRET=<your-cloudinary-secret>
```

The Cloudinary variables are required by the server configuration. Replace
all example values, including any sample admin credentials; never use
committed sample values in production.

Install and start the API:

```powershell
npm install
npm run dev
```

### 2. Configure and start the frontend

Open a second terminal at the repository root:

```powershell
Set-Location .\client
npm install
```

Create or edit `client/.env.local` and set `VITE_API_URL=http://localhost:3000`.
The client adds `/api/v1` automatically. Start Vite:

```powershell
npm run dev
```

Open the local URL shown by Vite (normally `http://localhost:5173`).

### 3. Optional: enable Safepay sandbox checkout

Add sandbox `SAFEPAY_API_KEY`, `SAFEPAY_SECRET_KEY`,
`SAFEPAY_WEBHOOK_SECRET`, and `SAFEPAY_ENVIRONMENT=sandbox` to the backend
environment. Configure the provider webhook at
`https://<your-public-api>/api/v1/purchases/safepay/webhook` for
`payment.succeeded` and `payment.failed`. A publicly reachable API URL is
required for webhook delivery.

See the [Safepay Express Checkout guide](https://safepay-docs.netlify.app/build-your-integration/express-checkout?platform=web)
for sandbox setup.

### 4. Provision an administrator

Admin accounts are created by the server seed script, not public registration.
Set `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (at least 12 characters),
and optionally `ADMIN_NAME`, then from `server` run:

```powershell
npm run seed:admin
```

## Run checks

Run each command from its project directory.

| Project | Command | Purpose |
|---|---|---|
| `client` | `npm run test:run` | Run frontend tests once |
| `client` | `npm run lint` | Run ESLint |
| `client` | `npm run build` | Build the production frontend |
| `server` | `npm test` | Run backend tests |

## Deployment

The client is available at
[https://zufair-real-estate-frontend.vercel.app/](https://zufair-real-estate-frontend.vercel.app/).
The API must have its own deployed origin; the client URL does not itself serve
the Express API. Configure `VITE_API_URL` in the client and set `CLIENT_URL` on
the API to the client's exact origin. The deployment guide documents the
current setup and required environment variables:

- [Deployment guide](docs/DEPLOYMENT.md)
- [Role-based user guide](docs/USER_GUIDE.md)

## Documentation

| Documentation | Coverage |
|---|---|
| [Frontend documentation index](client/src/docs/README.md) | Client routes and feature guides |
| [Backend documentation index](server/src/docs/README.md) | API domains, data flows, and backend architecture |
| [Deployment](docs/DEPLOYMENT.md) | Production client/API configuration |
| [Buyer purchase redirect note](docs/BUYER_PURCHASE_LOGIN_REDIRECT.md) | Buyer authentication and purchase navigation behavior |

## Security notes

- Keep database, token, Cloudinary, and Safepay secrets out of source control.
- Use HTTPS in production and configure credentialed CORS for the exact
  frontend origin.
- The server verifies access-token cookies and enforces roles/ownership on
  protected routes; client-side checks are not security controls.
- Safepay payment completion is verified from provider tracker data and signed
  webhooks, not from a browser redirect alone.
- Upload validation checks declared MIME type, count, and size; it does not
  inspect image file signatures.
