# Home and navigation

## Home page

The home page (`/`) is available to visitors and signed-in users. It combines:

- **Hero search:** enter a city and optionally choose a property category, then
  continue to `/properties` with those values in the URL.
- **Category cards:** open the property browser pre-filtered by category.
- **How it works** and **Why choose us:** informational sections.
- **Featured listings:** shows a small selection of properties and links to the
  full property browser. Sample listings are used initially; API results
  replace them when available.

## Navigation

The desktop navigation and mobile drawer share the same role-aware links.

| Visitor/account | Navigation links |
|---|---|
| Guest | Browse Properties, Login, Register |
| Signed-in buyer | Home, Property, My Purchases, Wishlist, Contact |
| Signed-in agent | Home, Property, Add Property, Wishlist, Contact |
| Admin | Home, Property, Add Property, Agent Approvals, Wishlist, Contact |

Signed-in users can open **Edit profile** and **Logout** from the account menu.
The mobile drawer can be closed with its close button, backdrop, or Escape key.
Navigation changes scroll the page back to the top.

## Footer

The footer provides links to the home page, listings, wishlist, and contact
screen, plus displayed email, phone, and location details.

Some footer elements are visual placeholders rather than working features:

- Newsletter submission validates the email but reports that sign-up is not
  available yet.
- Social icons and legal labels are not interactive links.

## Implementation

Main files: `../../pages/Home/Home.jsx`, `../../components/Home`,
`../../components/layout/Navbar.jsx`, `../../components/layout/NavLinksGuest.jsx`,
`../../components/layout/NavLinksAuth.jsx`, and
`../../components/layout/Footer.jsx`.
