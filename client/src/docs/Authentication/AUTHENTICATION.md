# Client authentication

This guide describes the authentication and access behavior in the React
client. The API remains responsible for verifying identities and enforcing
permissions; client-side route checks are for navigation and user experience,
not a security boundary.

## Authentication lifecycle

`AuthProvider` wraps the application and exposes the current user, loading
state, and account actions through `useAuth()`.

| Action | Client behavior |
|---|---|
| App starts | Requests `GET /auth/me`; protected and guest pages show a spinner until it completes. |
| Login | Sends email, password, and selected role to `POST /auth/login`, then stores the returned user in context. |
| Buyer registration | Sends profile data to `POST /auth/register`, stores the returned user, and navigates home. |
| Agent registration | Submits an application, clears the authenticated user, and returns to login with an approval notice. |
| Profile update | Sends name, phone, and optional avatar to `PATCH /auth/me`, then updates the user in context. |
| Logout | Calls `GET /auth/logout`, clears the local user state, and navigates home. |

If session lookup fails, the client treats the visitor as signed out. A failed
logout still clears the local user state.

## Routes and roles

| Route | Access | Client behavior |
|---|---|---|
| `/login`, `/register` | Guest | Signed-in users are redirected home. |
| `/`, `/properties`, `/property/:id`, `/unauthorized` | Public | Available without an account. |
| `/profile`, `/wishlist`, `/contact` | Signed-in user | Redirects guests to login. |
| `/properties/new` | Approved agent or admin | Adds a property listing. |
| `/admin/agents` | Admin | Reviews pending agent applications. |
| `/purchases`, `/purchase/result` | Buyer | Displays purchase history and checkout status. |

`ProtectedRoute` saves the requested location when it sends a guest to login.
After successful login, the client returns to that path; otherwise, it uses
the selected role's default destination: buyers go to `/`, agents to
`/properties/new`, and admins to `/admin/agents`.

The login form lets a user choose buyer, agent, or admin. Registration offers
only buyer and agent. Admin accounts are not created through public
registration. A new agent must be approved before signing in or creating
listings.

## Validation and feedback

- Login requires a non-empty email in a basic email format and a password.
- Registration requires a name of at least three characters, a valid email,
  phone number, password of at least eight characters, and matching password
  confirmation.
- Registration and profile avatar uploads accept JPEG, PNG, or WebP images up
  to 2 MB.
- Form validation appears inline; API errors and successful actions use
  toast notifications. Submit buttons show a loading state while requests run.

## API requests

`VITE_API_URL` configures the API origin. The client appends `/api/v1` unless
the value already ends with that path. Without the variable, the default is
`http://localhost:3000/api/v1`.

The authentication context uses an Axios client with `withCredentials: true`.
The separate data-service client also sends credentials and attaches a Bearer
token if a `token` value exists in local storage. Keep the frontend origin,
API CORS settings, and cookie settings aligned in deployment. Do not treat
front-end state or a hidden route as proof of authorization; the server must
check every protected operation.

## Current limitations

- The login screen links to `/forgot-password`, but that route is not registered
  and currently resolves to the not-found page.
- The login redirect uses the selected role to choose its default destination;
  the API remains the authority on whether the credentials and role are valid.
- Signing out clears local application state even when the API request fails;
  a server-side session may therefore need separate attention if the request
  could not reach the server.

## Implementation and tests

The main implementation is in `../../context/authContext.jsx`,
`../../routes`, `../../pages/auth`, `../../services/api.js`, and
`../../api/axiosInstance.js`. Authentication and route tests are under
`../../tests/context`, `../../tests/pages`, and `../../tests/routes`.

Run the client tests from the `client` directory:

```powershell
npm run test:run
```
