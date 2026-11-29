import { NavLink } from "react-router-dom";
import { navbarStyles } from "../../assets/dummyStyles";
import { navLinksStyles } from "../../dummyStyles";

const authLinks = [
  { label: "Home", to: "/" },
  { label: "Property", to: "/properties" },
  { label: "Wishlist", to: "/wishlist" },
  { label: "Contact", to: "/contact" },
];

const NavLinksAuth = ({ onClick, className = "", user }) => {
  const roleLinks =
    user?.role === "admin"
      ? [
          { label: "Add Property", to: "/properties/new" },
          { label: "Agent Approvals", to: "/admin/agents" },
        ]
      : user?.role === "agent"
        ? [{ label: "Add Property", to: "/properties/new" }]
        : user?.role === "buyer"
          ? [{ label: "My Purchases", to: "/purchases" }]
          : [];
  const links = [...authLinks.slice(0, 2), ...roleLinks, ...authLinks.slice(2)];

  return (
    <>
      {links.map(({ label, to }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          onClick={onClick}
          className={({ isActive }) =>
            `${navbarStyles.navLink} ${
              isActive ? navLinksStyles.active : navLinksStyles.inactive
            } ${className}`
          }
        >
          {label}
        </NavLink>
      ))}
    </>
  );
};

export default NavLinksAuth;