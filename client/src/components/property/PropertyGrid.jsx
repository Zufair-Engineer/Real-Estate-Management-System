import { SearchX } from "lucide-react";
import PropertyCard from "./PropertyCard";
import Loader from "../common/Loader";
import Button from "../common/Button";
import { propertyGridStyles as s } from "../../dummyStyles";

const PropertyGrid = ({
  properties = [],
  view = "grid", // "grid" | "list"
  loading = false,
  isInWishlist,
  onToggleWishlist,
  onReset,
}) => {
  if (loading) return <Loader />;

  if (properties.length === 0) {
    return (
      <div className={s.emptyCard}>
        <SearchX size={56} className={s.emptyIcon} />
        <h3 className={s.emptyTitle}>No properties found</h3>
        <p className={s.emptyText}>No properties match your search.</p>
        {onReset && (
          <Button variant="outline" onClick={onReset}>
            Reset Filters
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className={s.grid(view)}>
      {properties.map((property) => (
        <PropertyCard
          key={property.id}
          property={property}
          isWishlisted={isInWishlist?.(property.id)}
          onToggleWishlist={onToggleWishlist}
        />
      ))}
    </div>
  );
};

export default PropertyGrid;