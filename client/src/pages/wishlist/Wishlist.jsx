import { useNavigate } from "react-router-dom";
import { Heart, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import PropertyGrid from "../../components/property/PropertyGrid";
import Button from "../../components/common/Button";
import useWishlist from "../../hooks/useWishlist";
import { wishlistPageStyles as s } from "../../dummyStyles";

const Wishlist = () => {
  const navigate = useNavigate();
  const { wishlist, count, clearWishlist, isInWishlist, toggleWishlist } = useWishlist();

  const handleClear = () => {
    clearWishlist();
    toast.success("Wishlist cleared");
  };

  return (
    <section className={s.section}>
      <div className={s.header}>
        <div>
          <h1 className={s.title}>My Wishlist</h1>
          <p className={s.subtitle}>
            {count} saved {count === 1 ? "property" : "properties"}
          </p>
        </div>

        {count > 0 && (
          <Button variant="outline" leftIcon={Trash2} onClick={handleClear}>
            Clear All
          </Button>
        )}
      </div>

      {count === 0 ? (
        <div className={s.empty}>
          <Heart size={56} className={s.emptyIcon} />
          <h3 className={s.emptyTitle}>Your wishlist is empty</h3>
          <p className={s.emptyText}>
            Tap the heart on any property to save it here for later.
          </p>
          <Button size="lg" onClick={() => navigate("/properties")}>
            Browse Properties
          </Button>
        </div>
      ) : (
        <PropertyGrid
          properties={wishlist}
          isInWishlist={isInWishlist}
          onToggleWishlist={toggleWishlist}
        />
      )}
    </section>
  );
};

export default Wishlist;