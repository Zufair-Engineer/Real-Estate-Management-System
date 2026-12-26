<div align="center">

# Admin and agent approvals

### Controlled onboarding for listing agents

![Roles](https://img.shields.io/badge/Access-Role--Based-7C3AED?style=for-the-badge)
![Database](https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)

> New agents must be reviewed by an administrator before they can sign in or manage listings.

</div>

---

## Contents

- [Workflow](#workflow)
- [Admin endpoints](#admin-endpoints)
- [Rules and responses](#rules-and-responses)
- [Create or reset an admin](#create-or-reset-an-admin)
- [Tests](#tests)

## Workflow

```mermaid
flowchart TD
    Register[Agent submits public registration] --> Pending[Account saved as pending]
    Pending --> NoSession[No authentication cookies issued]
    Pending --> Queue[Admin loads pending applications]
    Queue --> Decision{Admin decision}
    Decision -->|Approve| Approved[approvalStatus = approved]
    Decision -->|Reject| Rejected[approvalStatus = rejected]
    Approved --> Login[Agent can sign in and manage own listings]
    Rejected --> Blocked[Sign-in and agent operations remain blocked]
```

Public registration accepts `buyer` and `agent`; it does not accept `admin`.
Buyers receive an authenticated session at registration. Agents are saved with
`approvalStatus: "pending"` and receive no authentication cookies.

The role middleware rejects unapproved agents from role-protected routes.
Login also rejects pending and rejected agent accounts with a status-specific
message. Approval does not grant admin privileges; it enables the `agent` role.

## Admin endpoints

Both endpoints require a valid access-token cookie and the `admin` role.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/v1/admin/agents/pending` | List pending agent applications, oldest first |
| `PATCH` | `/api/v1/admin/agents/:id/approval` | Approve or reject one pending application |

Approval request:

```http
PATCH /api/v1/admin/agents/507f1f77bcf86cd799439011/approval
Content-Type: application/json

{ "status": "approved" }
```

The only accepted status values are `approved` and `rejected`. The response
includes a limited user projection: ID, name, email, phone, avatar,
approval status, and creation time. Password and refresh-token data are never
selected for the admin response.

## Rules and responses

| Condition | Result |
|---|---|
| Request has no valid session | `401 Unauthorized` |
| Signed-in caller is not an admin | `403 Forbidden` |
| Agent ID is malformed | `400 Bad Request` |
| Approval status is unsupported | `400 Bad Request` |
| Agent is missing or no longer pending | `404 Not Found` |
| Pending application is updated | `200 OK` with the updated safe user fields |

Only a user whose role is `agent` and whose status is still `pending` can be
updated. This prevents a second decision from silently changing an already
approved or rejected account.

## Create or reset an admin

Administrator accounts are provisioned outside public registration. From the
`server` directory, configure `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`,
and optionally `ADMIN_NAME`, then run:

```powershell
npm run seed:admin
```

The seed script requires an admin password of at least 12 characters. It
creates a new active admin or updates an existing account only when that email
already belongs to an admin. It refuses to promote an existing non-admin
account. Supply secrets through a secure environment manager; do not copy
example credentials into production.

## Tests

Run `npm test` from `server`. Approval and access rules are covered by
`src/tests/admin.agentApproval.test.js` and
`src/tests/auth.roles.test.js`.

### Main files

| File | Responsibility |
|---|---|
| [`admin.route.js`](../routes/admin.route.js) | Applies authentication and admin-only authorization |
| [`admin.controller.js`](../controllers/admin.controller.js) | Lists and reviews pending applications |
| [`roles.middleware.js`](../middlewares/roles.middleware.js) | Enforces allowed roles and agent approval |
| [`seed-admin.js`](../scripts/seed-admin.js) | Provisions an administrator account |
