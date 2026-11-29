import { NavLink } from "react-router-dom";
import { navbarStyles } from "../../assets/dummyStyles";
import { navLinksStyles } from "../../dummyStyles";

const guestLinks = [
  { label: "Browse Properties", to: "/properties" },
  { label: "Login", to: "/login" },
  { label: "Register", to: "/register" },
];

const NavLinksGuest = ({ onClick, className = "" }) => {
  return (
    <>
      {guestLinks.map(({ label, to }) => (
        <NavLink
          key={to}
          to={to}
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

export default NavLinksGuest;