import { Link } from "react-router-dom";
import { BedDouble, Bath, Maximize, Home, ShieldCheck, Eye, MapPin, Heart } from "lucide-react";
import { formatPrice } from "../../utils/formatPrice";
import { propertyCardStyles as s } from "../../assets/dummyStyles";
import propertyPlaceholder from "../../assets/property-placeholder.svg";

const SpecItem = ({ icon: Icon, value, label, divider }) => (
  <div className={`${s.specItem} ${divider ? s.specDivider : ""}`}>
    <div className={s.specIcon}>
      <Icon size={18} />
    </div>
    <p className={s.specValue}>{value}</p>
    <p className={s.specLabel}>{label}</p>
  </div>
);

const handleImageError = (event) => {
  event.currentTarget.onerror = null;
  event.currentTarget.src = propertyPlaceholder;
};

const PropertyCard = ({
  property,
  isWishlisted = false,
  onToggleWishlist,
  actions, // optional extra buttons (e.g. admin/seller actions)
}) => {
  const {
    id, title, type, status, price, location,
    beds, baths, sqft, legal, views, isNew, isVerified, image,
  } = property;

  const detailsPath = `/property/${id}`;
  const isResidential = beds > 0;
  const statusLabel = {
    available: "Available",
    sold: "Sold",
    rented: "Rented",
  }[status];

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleWishlist?.(property);
  };

  return (
    <article className={s.card}>
      {/* Image + badges + price */}
      <div className={s.imageSection}>
        <Link to={detailsPath}>
          <img
            src={image || propertyPlaceholder}
            alt={title}
            className={s.image}
            loading="lazy"
            onError={handleImageError}
          />
        </Link>

        <div className={s.topBadges}>
          <div className={s.badgesLeft}>
            {statusLabel && (
              <span className={s.badgeStatus(status)}>{statusLabel}</span>
            )}
            {isNew && <span className={s.badgeNew}>New</span>}
            {isVerified && (
              <span className={s.badgeVerified}>
                <ShieldCheck size={12} /> Verified
              </span>
            )}
          </div>

          {onToggleWishlist && (
            <button
              type="button"
              aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={isWishlisted}
              onClick={handleWishlist}
              className={s.wishlistButton(isWishlisted)}
            >
              <Heart size={16} fill={isWishlisted ? "currentColor" : "none"} />
            </button>
          )}
        </div>

        <div className={s.priceOverlay}>
          <p className={s.price}>{formatPrice(price)}</p>
        </div>
      </div>

      {/* Content */}
      <div className={s.content}>
        <div className="flex justify-between items-center">
          <span className={s.propertyType}>{type}</span>
          <span className={`${s.views} text-text-muted`}>
            <Eye size={14} /> {views}
          </span>
        </div>

        <Link to={detailsPath}>
          <h3 className={s.title}>{title}</h3>
        </Link>

        <p className={s.location}>
          <MapPin size={14} className={s.locationIcon} />
          <span className="truncate">{location}</span>
        </p>

        <div className={s.specsGrid}>
          {isResidential ? (
            <>
              <SpecItem icon={BedDouble} value={beds} label="Beds" />
              <SpecItem icon={Bath} value={baths} label="Baths" divider />
              <SpecItem icon={Maximize} value={sqft} label="Sq Ft" />
            </>
          ) : (
            <>
              <SpecItem icon={Home} value={type} label="Type" />
              <SpecItem icon={Maximize} value={sqft} label="Sq Ft" divider />
              <SpecItem icon={ShieldCheck} value={legal} label="Legal" />
            </>
          )}
        </div>

        <div className={s.viewDetailsButton}>
          <Link to={detailsPath} className={s.viewDetailsBtn}>
            View Details
          </Link>
        </div>
      </div>

      {actions && <div className={s.actionsContainer}>{actions}</div>}
    </article>
  );
};

export default PropertyCard;