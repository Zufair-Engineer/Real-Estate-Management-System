<div align="center">

# 🔐 Front-End Authentication System

### Real Estate Management System

![React](https://img.shields.io/badge/React-19.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7.18.7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-1.21.1-5A29E4?style=for-the-badge&logo=axios&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-5.1.2-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

> A complete guide to the login, registration, logout, session checking, route protection, validation, and automated testing implemented in the front-end application.

</div>

---

## 📚 Table of Contents

1. [Overview](#-overview)
2. [Authentication Architecture](#-authentication-architecture)
3. [Authentication Provider](#-authentication-provider)
4. [API Communication](#-api-communication)
5. [Login Flow](#-login-flow)
6. [Registration Flow](#-registration-flow)
7. [Logout Flow](#-logout-flow)
8. [Route Protection](#-route-protection)
9. [Reusable Authentication Components](#-reusable-authentication-components)
10. [Validation Rules](#-validation-rules)
11. [User Experience and Feedback](#-user-experience-and-feedback)
12. [Testing Strategy](#-testing-strategy)
13. [Test Cases](#-test-cases)
14. [How to Run the Tests](#-how-to-run-the-tests)
15. [Security and Future Improvements](#-security-and-future-improvements)

---

## 🌟 Overview

Authentication in this application controls **which pages and actions a user can access**.

The system has three main states:

| 🔵 State | Meaning |
|---|---|
| **Loading** | The application is checking whether a session is already active |
| **Authenticated** | A valid user is stored in the authentication context |
| **Guest** | No authenticated user was found |

The front-end does not keep a local token in browser storage. It uses an Axios instance with `withCredentials: true`, allowing the browser to send session credentials such as secure cookies to the back-end.

> **Important:** Authentication state is the responsibility of the back-end. The front-end stores the returned user for interface decisions and route access.

---

## 🏗️ Authentication Architecture

```text
Browser
  │
  ▼
App
  │
  ▼
AuthProvider
  ├── user
  ├── loading
  ├── isAuthenticated
  ├── login()
  ├── register()
  ├── logout()
  └── getCurrentUser()
  │
  ├── GuestRoute ───── /login, /register
  │
  └── ProtectedRoute ── protected pages
                         │
                         ▼
                    Axios API
```

### Main files

| File | Responsibility |
|---|---|
| `src/context/authContext.jsx` | Creates the global authentication state and API operations |
| `src/hooks/useAuth.js` | Provides safe access to `AuthContext` |
| `src/api/axiosInstance.js` | Configures back-end API requests |
| `src/routes/GuestRoute.jsx` | Keeps authenticated users away from guest pages |
| `src/routes/ProtectedRoute.jsx` | Keeps guests away from protected pages |
| `src/pages/auth/Login.jsx` | Login form and login submission |
| `src/pages/auth/Register.jsx` | Registration form and account creation |
| `src/components/auth/AuthInput.jsx` | Reusable labeled form input |
| `src/components/auth/AuthButton.jsx` | Reusable submit/loading button |

---

## 🧠 Authentication Provider

The application wraps all routes inside `AuthProvider`.

```jsx
<AuthProvider>
  <Routes>...</Routes>
</AuthProvider>
```

### Global authentication state

| Property or method | Type | Purpose |
|---|---|---|
| `user` | Object or `null` | Stores the currently authenticated user |
| `loading` | Boolean | Indicates that session checking is active |
| `isAuthenticated` | Boolean | Becomes `true` when a user object exists |
| `login(credentials)` | Function | Sends login credentials to the API |
| `register(userData)` | Function | Sends registration data to the API |
| `logout()` | Function | Requests logout and clears the local user state |
| `getCurrentUser()` | Function | Rechecks the current authenticated session |
| `setUser(user)` | Function | Allows the user state to be updated directly |

### Session checking

When the application starts, `AuthProvider` calls `getCurrentUser()`.

1. `loading` starts as `true`.
2. The front-end requests `/auth/me`.
3. If the user is returned, `user` is set and `isAuthenticated` becomes `true`.
4. If the request fails, `user` is set to `null`.
5. `loading` becomes `false`.
6. Protected and guest routes can now make a routing decision.

This prevents protected pages from briefly appearing for users who are not signed in.

---

## 🌐 API Communication

The shared Axios instance is created in `src/api/axiosInstance.js`.

```js
axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});
```

| Setting | Purpose |
|---|---|
| `baseURL` | Uses the `VITE_API_URL` environment variable |
| `withCredentials` | Sends and receives credentials such as session cookies |
| `Content-Type: application/json` | Sends normal login and logout JSON requests |

Registration uses `FormData` because a profile image may be uploaded.

---

## 🔑 Login Flow

### 1. User enters credentials

The login form contains:

- **Email**
- **Password**

### 2. Front-end validation runs

The form checks:

- Email is not empty
- Email has a valid format
- Password is not empty

Submission stops if either field is invalid.

### 3. Login request is sent

The login page calls:

```js
login({
  email: formData.email.trim(),
  password: formData.password,
});
```

The authentication provider sends this data to:

```text
POST /auth/login
```

### 4. Application updates

On success:

1. The API returns the user object.
2. `AuthProvider` saves it in `user`.
3. `isAuthenticated` becomes `true`.
4. A success toast is displayed.
5. The user is sent to the page they originally requested or to `/`.

On failure:

- The API error message is shown when available.
- Otherwise, a simple fallback login error is displayed.
- The form remains available for retry.

```mermaid
flowchart LR
    A[Enter credentials] --> B[Validate form]
    B -->|Invalid| C[Show field errors]
    B -->|Valid| D[POST /auth/login]
    D -->|Success| E[Save user]
    E --> F[Show success toast]
    F --> G[Redirect user]
    D -->|Failure| H[Show error toast]
```

---

## 📝 Registration Flow

### Registration fields

| Field | Required | Additional rule |
|---|---:|---|
| Full name | ✅ | At least 3 characters after trimming |
| Email | ✅ | Must match an email pattern |
| Phone number | ✅ | Must not be empty |
| Password | ✅ | At least 8 characters |
| Confirm password | ✅ | Must exactly match password |
| Profile picture | ❌ | Image only and no larger than 5 MB |

### Registration request

The form creates a `FormData` object and sends:

- `fullName`
- `email`
- `phone`
- `password`
- `avatar` when selected

The request is:

```text
POST /auth/register
```

After a successful registration:

1. The returned user is saved in `AuthContext`.
2. A success toast is shown.
3. The user is redirected to `/`.

If registration fails, the front-end displays the API error message or a fallback registration error.

---

## 🚪 Logout Flow

The logout operation is handled by `AuthProvider`.

```js
await axiosInstance.post("/auth/logout");
setUser(null);
```

The user state is cleared even if the logout request fails because the state is updated in a `finally` block.

After logout:

- `user` becomes `null`
- `isAuthenticated` becomes `false`
- Protected routes redirect the user to `/login`

---

## 🛡️ Route Protection

The application uses layout routes to group pages by access type.

### Guest routes

```jsx
<Route element={<GuestRoute />}>
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
</Route>
```

`GuestRoute` behavior:

| Authentication state | Result |
|---|---|
| Loading | Shows a loading spinner |
| Authenticated | Redirects to `/` |
| Guest | Displays the requested login or registration page |

### Protected routes

```jsx
<Route element={<ProtectedRoute />}>
  <Route path="/" element={<Home />} />
</Route>
```

`ProtectedRoute` behavior:

| Authentication state | Result |
|---|---|
| Loading | Shows a loading spinner |
| No user | Redirects to `/login` |
| User present | Displays the protected page |

When a user is redirected to login, the original location is saved as route state:

```js
state={{ from: location }}
```

After login, the application can return the user to that original location.

### Role-based protection

`ProtectedRoute` also accepts an optional `allowedRoles` prop.

```jsx
<ProtectedRoute allowedRoles={["admin", "agent"]} />
```

If the logged-in user's role is not included:

```text
/unauthorized
```

If `allowedRoles` is not provided, a valid authenticated user can access the route.

> **Note:** Role checks improve the user experience, but the back-end must enforce authorization independently.

---

## 🧩 Reusable Authentication Components

### `AuthInput`

`AuthInput` provides:

- A linked label and input
- Placeholder text
- Controlled input values
- Email, password, telephone, and text types
- Required or disabled states
- Inline error messages
- Password visibility controls
- Optional icon support

Password fields display an eye or eye-off button that allows users to show or hide the password.

### `AuthButton`

`AuthButton` provides:

- Primary button styling
- Custom button types
- Disabled behavior
- Loading behavior
- Automatic loading text: **Please wait...**

The login and registration buttons are disabled while:

- Authentication state is loading
- The form submission is in progress

This prevents repeated submissions.

---

## ✅ Validation Rules

### Login validation

| Field | Empty | Invalid |
|---|---|---|
| Email | “Email is required” | “Please enter a valid email” |
| Password | “Password is required” | No extra format rule is currently applied |

### Registration validation

| Field | Validation |
|---|---|
| Full name | Required; minimum 3 characters |
| Email | Required; valid email format |
| Phone | Required |
| Password | Required; minimum 8 characters |
| Confirm password | Required; must match password |
| Avatar | Valid image type; maximum 5 MB |

Validation errors are cleared as the user edits the relevant field.

---

## 💬 User Experience and Feedback

The system uses clear loading, validation, and notification patterns.

| Situation | Front-end behavior |
|---|---|
| Checking session | Full-screen spinner |
| Submitting login | Button changes to loading state |
| Submitting registration | Button changes to loading state |
| Successful login or registration | Green success toast and redirect |
| API failure | Error toast with API message or fallback text |
| Invalid form | Inline field messages |
| Password field | Show/hide password control |
| Avatar selected | Image preview |
| Multiple submission | Submit button disabled |

Notifications use `react-hot-toast`.

---

## 🧪 Testing Strategy

The project uses:

- **Vitest** for test execution
- **React Testing Library** for component rendering and user interactions
- **user-event** for realistic keyboard and button actions
- **jest-dom** matchers for accessible DOM assertions
- **jsdom** as the browser-like test environment

Tests isolate external dependencies using `vi.mock()`. API calls and authentication hooks are replaced with controllable mock functions.

### Test environment

Configured in `vite.config.js`:

```js
{
  globals: true,
  environment: "jsdom",
  setupFiles: "./src/tests/setup.js",
  css: true
}
```

### Test coverage summary

| Area | Test file | Tests |
|---|---|---:|
| Authentication context | `context/AuthContext.test.jsx` | 8 |
| Login page | `pages/LoginPage.test.jsx` | 9 |
| Registration page | `pages/RegisterPage.test.jsx` | 10 |
| Protected routes | `routes/ProtectedRoute.test.jsx` | 9 |
| Guest routes | `routes/GuestRoute.test.jsx` | 7 |
| Auth input | `components/AuthInput.test.jsx` | 8 |
| Auth button | `components/AuthButton.test.jsx` | 8 |
| **Total** | **7 test files** | **59** |

---

## 📋 Test Cases

### 🧠 Authentication Context

| Test case | Expected result |
|---|---|
| Initialize with no user | “No User” is displayed |
| Finish authentication check | `loading` changes to `false` |
| Fetch current user | `/auth/me` is called and user name appears |
| Handle current-user failure | User remains null and is not authenticated |
| Login | `/auth/login` receives credentials and user state updates |
| Register | `/auth/register` receives data and user state updates |
| Logout | `/auth/logout` is called and user state becomes empty |
| Reflect authenticated state | `authenticated` is `true` when a user exists |

### 🔑 Login Page

| Test case | Expected result |
|---|---|
| Render form | Email, password, and login button are visible |
| Accept email | Typed email is stored in the input |
| Accept password | Typed password is stored in the input |
| Empty email | Login API is not called |
| Invalid email | Login API is not called |
| Empty password | Login API is not called |
| Valid credentials | Login function is called |
| Loading state | Login button is disabled |
| Multiple submissions | Loading button prevents repeated calls |

### 📝 Registration Page

| Test case | Expected result |
|---|---|
| Render form | Name, email, password fields and registration controls are visible |
| Accept name | Typed name is stored |
| Accept email | Typed email is stored |
| Accept password | Typed password is stored |
| Empty fields | Registration API is not called |
| Invalid email | Registration API is not called |
| Password mismatch | Registration API is not called |
| Valid registration | Registration function receives valid form data |
| Loading state | Submit button is disabled |
| Repeated submissions | Button remains disabled while loading |

### 🛡️ Protected Routes

| Test case | Expected result |
|---|---|
| Authenticated user | Protected content is displayed |
| Unauthenticated user | User is redirected to login |
| Authentication loading | Spinner is displayed |
| Authorized admin | Admin can open the protected page |
| Multiple roles | An allowed role can open the page |
| Unauthorized role | User is redirected to unauthorized page |
| No role restriction | Any authenticated user can access the page |
| Null user with auth flag | User is redirected to login |
| Loading with valid user | Protected content stays hidden |

### 🚪 Guest Routes

| Test case | Expected result |
|---|---|
| Guest user | Login page is displayed |
| Register route | Guest can open registration |
| Authenticated user | Redirected away from guest routes |
| Authentication loading | Spinner is displayed |
| Loading guest state | Login page remains hidden |
| Authenticated login attempt | Login page is not rendered |
| Guest dashboard attempt | Protected dashboard remains hidden |

### 🧩 AuthInput Component

| Test case | Expected result |
|---|---|
| Render input | Input is associated with its label |
| Render placeholder | Placeholder text is present |
| User input | Typed value is retained |
| Password type | Input has `type="password"` |
| Required state | Input is marked required |
| Error state | Error message is shown |
| Disabled state | Input is disabled |
| Custom type | Requested input type is applied |

### 🔘 AuthButton Component

| Test case | Expected result |
|---|---|
| Render text | Button text is accessible |
| Click callback | `onClick` runs once |
| Disabled state | Button is disabled |
| Disabled click | `onClick` is not called |
| Loading state | Button is disabled |
| Loading state check | Button remains disabled |
| Custom type | Requested button type is applied |
| Loading click | `onClick` is not called |

---

## ▶️ How to Run the Tests

Move into the client directory:

```powershell
cd client
```

Run the complete test suite once:

```powershell
npm run test:run
```

Run tests continuously while developing:

```powershell
npm test
```

Run with coverage:

```powershell
npm run test:coverage
```

Run an individual test file:

```powershell
npx vitest run src/tests/pages/LoginPage.test.jsx
```

Successful output should report:

```text
Test Files  7 passed (7)
Tests       59 passed (59)
```

---

## 🔒 Security and Future Improvements

The current implementation is suitable as a front-end foundation, but a production system should continue to improve security and reliability.

### Recommended back-end protections

- Authentication cookies should be **HTTP-only**
- Cookies should use **Secure** and **SameSite** settings
- API routes must authorize users on the server
- Role checks must always be enforced by the back-end
- Login endpoints should limit repeated attempts
- Sensitive validation should be repeated on the server

### Recommended front-end improvements

- Add a real forgot-password route
- Add more specific password-strength rules
- Add API error handling for network failures
- Add session expiry handling
- Add automated tests for avatar upload and removal
- Add tests for login redirect state
- Add tests for role-based unauthorized routes
- Prevent state updates after unmounted API requests

### Important security rule

> 🛡️ **Do not treat hidden routes or disabled buttons as security controls.**  
> The back-end must verify identity and permissions for every protected API request.

---

<div align="center">

## ✅ Authentication Documentation Complete

This document describes the complete front-end authentication behavior, routing decisions, validation rules, API operations, testing approach, and expected test outcomes.

</div>