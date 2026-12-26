# Shared UI and route states

## Shared layout

Most application pages render inside the shared layout: responsive navigation,
the page content, footer, and scroll-to-top behavior. Login and registration
use full-page layouts without the main navigation or footer.

Reusable controls include buttons, badges, section headings, loaders, and
property cards. The app uses toast notifications for confirmations and some
request errors. Feature-specific pages provide their own loading, empty, and
error messages.

## Access and fallback pages

- `/unauthorized` explains that the signed-in user's role cannot access the
  requested page and links home.
- Any unregistered route shows a not-found page with **Go Back** and **Back to
  Home** actions.
- Protected pages preserve a guest's requested location when redirecting to
  login. See [Authentication](../Authentication/AUTHENTICATION.md).

## Accessibility and responsive behavior

The mobile navigation exposes open/close controls, closes with Escape, and
closes when its backdrop is selected. Forms use labels and inline validation;
interactive controls provide accessible names for icon-only actions. Layouts
adapt their navigation and content arrangement to smaller screens.

## Current inactive or placeholder UI

- The login screen's **Forgot Password?** link points to a route that is not
  implemented.
- Footer newsletter, social icons, and legal labels are not connected to
  working destinations or services.
- Contact form submission is a frontend simulation only; see
  [Account and contact](ACCOUNT_AND_CONTACT.md).
- Existing inquiry and alternate property-detail components are not mounted
  by the active route tree and are not described as live features here.

Implementation: `../../App.jsx`, `../../components/layout`,
`../../components/common`, `../../pages/NotFound.jsx`, and
`../../pages/Unauthorized.jsx`.
