# User guide

Open the [deployed app](https://zufair-real-estate-frontend.vercel.app/) to
browse properties. Sign in or register to use account features.

## Buyer

- Browse and filter available listings; open a listing for its details.
- Save listings to your wishlist.
- Start Safepay checkout for a sale listing. A property is marked sold only
  after payment is verified.
- Open **My Purchases** to see transaction statuses and check a pending payment.
- Update your profile.

Buyer accounts can use these features after registration. Only buyers can
access purchase checkout and purchase history.

## Seller / agent

The seller role in this app is named **agent**. Agent registration is an
application: an agent must be approved by an admin before signing in or
managing listings.

- After approval, open **Add Property** to publish a sale or rental listing
  with details and up to 10 JPEG, PNG, or WebP photos (2 MB each).
- Manage only listings owned by that agent. The API enforces ownership for
  updates and deletions; the frontend currently has no dedicated edit/delete
  screens.

## Admin

- Open **Agent applications** to review pending agent registrations.
- **Approve** an application to let the agent sign in and create listings, or
  **Reject** it to deny access.
- Admins can create listings. The API also allows admins to update or delete
  any listing; those operations do not currently have dedicated frontend
  screens.

## Typical activity

1. A visitor finds a property and opens its details.
2. A buyer registers or signs in, saves listings, or checks out a sale
   property; payment status is tracked in **My Purchases**.
3. A prospective agent registers and waits for admin approval before creating
   listings.

For the project overview and purchase behavior, see the [main README](../README.md).
For deployment setup, see [Vercel deployment](DEPLOYMENT.md).
