import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../hooks/useAuth";
import Button from "../common/Button";
import { userMenuStyles } from "../../dummyStyles";

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

const UserMenu = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      toast.error(error.message || "Unable to sign out. Please try again.");
    } finally {
      navigate("/");
    }
  };

  return (
    <div className={userMenuStyles.wrapper}>
      <div className={userMenuStyles.avatar} title={user?.fullName}>
        {getInitials(user?.fullName) || "U"}
      </div>

      <Button
        variant="outline"
        size="sm"
        leftIcon={LogOut}
        onClick={handleLogout}
        className={userMenuStyles.logoutButton}
      >
        Logout
      </Button>
    </div>
  );
};

export default UserMenu;