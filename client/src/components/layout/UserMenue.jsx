import { Link, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../hooks/useAuth";
import Button from "../common/Button";
import ProfileAvatar from "./ProfileAvatar";
import { userMenuStyles } from "../../dummyStyles";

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
      <ProfileAvatar user={user} className={userMenuStyles.avatar} />
      <Link
        to="/profile"
        className="text-sm font-semibold text-primary hover:underline"
      >
        Edit profile
      </Link>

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