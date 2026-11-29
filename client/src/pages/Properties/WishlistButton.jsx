import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../hooks/useAuth";
import useWishlist from "../../hooks/useWishlist";
import { wishlistButtonStyles as s } from "../../dummyStyles";

const WishlistButton = ({ property, className = "" }) => {
  const { user } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();

  const active = isInWishlist(property.id);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();

    // Guests must log in first
    if (!user) {
      toast("Please login to save properties");
      navigate("/login");
      return;
    }

    toggleWishlist(property);
    toast.success(active ? "Removed from wishlist" : "Added to wishlist");
  };

  return (
    <button
      type="button"
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      onClick={handleClick}
      className={`${s.button(active)} ${className}`}
    >
      <Heart size={20} fill={active ? "currentColor" : "none"} />
    </button>
  );
};

export default WishlistButton;