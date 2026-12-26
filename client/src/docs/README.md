# Frontend documentation

These guides describe the features rendered by the React client. They focus on
what a visitor or signed-in user can do, access requirements, visible states,
and known frontend limitations.

## Feature guides

| Guide | Covers |
|---|---|
| [Home and navigation](features/HOME_AND_NAVIGATION.md) | Home page sections, search entry point, role-aware navigation, and footer. |
| [Property discovery](features/PROPERTY_DISCOVERY.md) | Search, filters, sorting, listing layouts, and property details. |
| [Wishlist](features/WISHLIST.md) | Saving and removing properties and browser-local persistence. |
| [Listing workflows](features/LISTING_WORKFLOWS.md) | Agent listing creation and admin agent application review. |
| [Buyer purchases](features/BUYER_PURCHASES.md) | Safepay checkout, purchase status, and purchase history. |
| [Account and contact](features/ACCOUNT_AND_CONTACT.md) | Profile editing and the current contact form behavior. |
| [Shared UI and routes](features/SHARED_UI_AND_ROUTES.md) | Shared layout, responsive navigation, loading states, and fallback pages. |
| [Authentication](Authentication/AUTHENTICATION.md) | Session behavior, role-based route access, validation, and auth tests. |

## Active route map

| Route | Access | Feature |
|---|---|---|
| `/` | Public | Home |
| `/properties` | Public | Browse and filter listings |
| `/property/:id` | Public | Listing details |
| `/login`, `/register` | Guest | Account access |
| `/profile`, `/wishlist`, `/contact` | Signed in | Account and saved properties |
| `/properties/new` | Approved agent or admin | Create a listing |
| `/admin/agents` | Admin | Approve or reject agents |
| `/purchases`, `/purchase/result` | Buyer | Checkout history and result |
| `/unauthorized` | Public | Role access explanation |
| Any unregistered path | Public | Not-found page |

The app uses the role name `agent` for the seller/listing-manager role. Public
registration supports buyers and agents; admins are provisioned outside the
registration screen. Route access in the client does not replace server-side
authorization.

## Related project docs

- [User guide](../../../docs/USER_GUIDE.md)
- [Deployment guide](../../../docs/DEPLOYMENT.md)
- [Project overview](../../../README.md)

## Source and tests

The route tree is defined in `../App.jsx`. Feature guides link to the page and
component files that implement the visible behavior. Client tests live under
`../tests`; run them from `client` with `npm run test:run`.
