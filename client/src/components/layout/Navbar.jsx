import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, Menu, X, LogOut } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../hooks/useAuth";
import NavLinksGuest from "./NavLinksGuest";
import NavLinksAuth from "./NavLinksAuth";
import UserMenu from "./UserMenue";
import ProfileAvatar from "./ProfileAvatar";
import Button from "../common/Button";
import { navbarStyles, logoStyles } from "../../assets/dummyStyles";
import { userMenuStyles } from "../../dummyStyles";

const BrandLogo = ({ onClick }) => (
  <Link to="/" className={logoStyles.link} onClick={onClick}>
    <span className={logoStyles.iconWrapper}>
      <Building2 size={22} />
    </span>
    <span className={logoStyles.text}>RealEstate</span>
  </Link>
);

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const closeDrawer = () => setIsOpen(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      toast.error(error.message || "Unable to sign out. Please try again.");
    } finally {
      closeDrawer();
      navigate("/");
    }
  };

  const Links = user ? NavLinksAuth : NavLinksGuest;

  return (
    <nav
      className={navbarStyles.nav}
      onKeyDown={(event) => {
        if (event.key === "Escape") closeDrawer();
      }}
    >
      <div className={navbarStyles.container}>
        <div className={navbarStyles.grid}>
          {/* Logo */}
          <BrandLogo onClick={closeDrawer} />

          {/* Desktop links */}
          <div className={navbarStyles.desktopMenu}>
            <Links user={user} />
          </div>

          {/* Right section */}
          <div className={navbarStyles.rightSection}>
            {user && (
              <div className="hidden lg:block">
                <UserMenu />
              </div>
            )}

            <button
              type="button"
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
              className={navbarStyles.mobileToggle}
              onClick={() => setIsOpen((open) => !open)}
            >
              {isOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <div className="lg:hidden">
        <button
          type="button"
          aria-label="Close menu"
          tabIndex={isOpen ? 0 : -1}
          className={navbarStyles.backdrop(isOpen)}
          onClick={closeDrawer}
        />

        <aside
          id="mobile-navigation"
          aria-label="Mobile navigation"
          aria-hidden={!isOpen}
          inert={!isOpen}
          className={navbarStyles.drawer(isOpen)}
        >
          <div className={navbarStyles.drawerHeader}>
            <BrandLogo onClick={closeDrawer} />
            <button
              type="button"
              aria-label="Close menu"
              className={navbarStyles.drawerCloseButton}
              onClick={closeDrawer}
            >
              <X size={24} />
            </button>
          </div>

          <div className={navbarStyles.drawerNavLinks}>
            <Links onClick={closeDrawer} user={user} />
          </div>

          {user && (
            <div className={navbarStyles.drawerUserSection}>
              <div className={navbarStyles.drawerUserInfo}>
                <ProfileAvatar
                  user={user}
                  className={userMenuStyles.avatar}
                />
                <div>
                  <p className={navbarStyles.drawerUserName}>{user.fullName}</p>
                  <p className={navbarStyles.drawerUserEmail}>{user.email}</p>
                </div>
              </div>

              <Link
                to="/profile"
                onClick={closeDrawer}
                className="mb-4 block text-sm font-semibold text-primary hover:underline"
              >
                Edit profile
              </Link>

              <Button fullWidth leftIcon={LogOut} onClick={handleLogout}>
                Logout
              </Button>
            </div>
          )}
        </aside>
      </div>
    </nav>
  );
};

export default Navbar;