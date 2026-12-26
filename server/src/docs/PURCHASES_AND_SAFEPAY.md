<div align="center">

# Purchases and Safepay

### Buyer checkout, temporary reservations, and verified payment outcomes

![API](https://img.shields.io/badge/API-Express-4B9E4B?style=for-the-badge)
![Payments](https://img.shields.io/badge/Payments-Safepay-2563EB?style=for-the-badge)
![Currency](https://img.shields.io/badge/Currency-PKR-16A34A?style=for-the-badge)

> A property becomes sold only after the backend verifies a matching Safepay payment.

</div>

---

## Contents

- [At a glance](#at-a-glance)
- [Purchase flow](#purchase-flow)
- [Endpoints](#endpoints)
- [Payment status rules](#payment-status-rules)
- [Webhook verification](#webhook-verification)
- [Configuration](#configuration)
- [Tests and limitations](#tests-and-limitations)

## At a glance

The purchase API is mounted at `/api/v1/purchases`. All buyer routes require
the authenticated buyer's access-token cookie. Checkout is limited to
available sale properties; buyers cannot purchase their own listings.

| Responsibility | Implementation |
|---|---|
| Checkout | Create a pending purchase, reserve the listing, and create a Safepay checkout |
| Status | Reconcile a pending purchase using the Safepay tracker |
| Webhook | Verify Safepay's signature and process payment events |
| Completion | Mark the property sold only after amount, currency, and reservation checks |

## Purchase flow

```mermaid
sequenceDiagram
    actor Buyer
    participant API as Express API
    participant DB as MongoDB
    participant Pay as Safepay
    Buyer->>API: POST /purchases/:propertyId/checkout
    API->>DB: Validate listing; create pending purchase
    API->>DB: Reserve available listing for one hour
    API->>Pay: Create PKR checkout session
    Pay-->>API: Tracker token and hosted checkout URL
    API-->>Buyer: 201 with purchaseId and checkoutUrl
    Buyer->>Pay: Complete or cancel payment
    Pay-->>API: Signed payment webhook (when delivered)
    Buyer->>API: GET /purchases/:purchaseId/status
    API->>Pay: Fetch tracker while purchase is pending
    API->>DB: Verify payment and update purchase/listing
    API-->>Buyer: Current purchase status
```

Checkout reserves a listing for one hour. If another active reservation exists,
checkout returns `409 Conflict`. If creating the Safepay session fails, the
purchase is marked failed and its reservation is released. The status endpoint
also reconciles payment state, so the buyer's return redirect is not the source
of truth.

## Endpoints

| Method | Path | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/v1/purchases/:propertyId/checkout` | Buyer | Reserve a sale listing and create checkout |
| `GET` | `/api/v1/purchases/mine` | Buyer | List the current buyer's purchases |
| `GET` | `/api/v1/purchases/:purchaseId/status` | Owning buyer | Read/reconcile one purchase status |
| `POST` | `/api/v1/purchases/safepay/webhook` | Safepay signature | Receive payment events |

`GET /mine` returns purchases newest first and populates a limited set of
property fields. The status endpoint only finds purchases owned by the caller;
an unknown or another buyer's purchase returns `404`.

## Payment status rules

The `Purchase` model supports `pending`, `paid`, `failed`, `cancelled`, and
`review_required`.

| Safepay/property condition | Result |
|---|---|
| Tracker ended; currency and amount match; reservation is still valid | Mark purchase `paid`, property `sold`, and set `purchasedBy` |
| Tracker cancelled | Mark purchase `cancelled` and release its reservation |
| Tracker expired | Mark purchase `failed` and release its reservation |
| Amount or currency differs | Mark purchase `review_required` |
| Payment succeeds after the reservation no longer matches | Mark for review unless the same buyer already completed the sale |

The expected Safepay amount is the property's PKR price converted to paisa.
Repeated completion is handled idempotently for a purchase already marked
paid.

```mermaid
stateDiagram-v2
    [*] --> pending: checkout created
    pending --> paid: verified amount + currency + reservation
    pending --> cancelled: tracker cancelled
    pending --> failed: tracker expired or checkout setup failed
    pending --> review_required: payment mismatch or reservation conflict
    review_required --> paid: matching completion can be reconciled
```

`payment.failed` webhooks record a diagnostic message but leave the purchase
pending; the tracker status endpoint determines whether it is finally failed
or cancelled.

## Webhook verification

The webhook route uses `express.raw()` so the signature is checked against the
original request bytes. The server:

1. Reads `x-sfpy-signature` and verifies its 128-character hex HMAC-SHA512
   value using `SAFEPAY_WEBHOOK_SECRET` and a timing-safe comparison.
2. Parses the verified JSON and processes `payment.succeeded` or
   `payment.failed`.
3. Acknowledges unrelated event types and events whose tracker is not linked
   to a purchase.
4. For success, checks tracker state, currency, and exact expected amount
   before completing the sale.

Invalid signatures or malformed supported events return an error. Do not
expose webhook secrets or accept unsigned payment results from the browser.

## Configuration

Set `SAFEPAY_API_KEY`, `SAFEPAY_SECRET_KEY`, `SAFEPAY_WEBHOOK_SECRET`, and
`SAFEPAY_ENVIRONMENT` in the server environment. The environment defaults to
`sandbox`; allowed values are `sandbox` and `production`. Checkout and tracker
requests use the matching Safepay host. `CLIENT_URL` is used to build Safepay
success and cancellation return URLs.

Configure Safepay to send `payment.succeeded` and `payment.failed` to:

```text
https://<api-host>/api/v1/purchases/safepay/webhook
```

Keep all credentials in environment configuration, not in source control.

## Tests and limitations

Run `npm test` from `server`. Relevant tests:

- `src/tests/purchase.controller.test.js`
- `src/tests/safepay.service.test.js`

Safepay is an external dependency; automated tests mock provider calls. A
`review_required` purchase requires operator/admin investigation; there is no
admin review screen or API for resolving it in the current implementation.

### Main files

| File | Responsibility |
|---|---|
| [`purchase.route.js`](../routes/purchase.route.js) | Buyer authorization and purchase endpoints |
| [`purchase.controller.js`](../controllers/purchase.controller.js) | Reservation, status reconciliation, and webhook handling |
| [`safepay.service.js`](../services/safepay.service.js) | Checkout session, tracker lookup, and HMAC verification |
| [`purchase.model.js`](../models/purchase.model.js) | Purchase status and provider data |
