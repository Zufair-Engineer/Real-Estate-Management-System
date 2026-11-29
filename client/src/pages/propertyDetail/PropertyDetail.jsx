import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, SearchX, ShieldCheck } from "lucide-react";
import PropertyStats from "../Properties/PropertyStatus";
import AmenitiesList from "../Properties/AmenitiestList";
import PropertyDetailsTable from "../Properties/PropertyDetailsTable";
import SellerCard from "../Properties/SellerCard";
import InquiryForm from "../Properties/InquiryForm";
import WishlistButton from "../Properties/WishlistButton";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import { getPropertyById } from "../../data/properties";
import { formatPrice } from "../../utils/formatPrice";
import { propertyDetailStyles as s } from "../../dummyStyles";

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const property = getPropertyById(id);

  // Not found
  if (!property) {
    return (
      <div className={s.notFound}>
        <SearchX size={64} className={s.notFoundIcon} />
        <h2 className={s.notFoundTitle}>Property not found</h2>
        <p className={s.notFoundText}>
          This listing may have been removed or the link is incorrect.
        </p>
        <Button onClick={() => navigate("/properties")}>Browse Properties</Button>
      </div>
    );
  }

  const {
    title, price, location, image, description,
    amenities, seller, status, isNew, isVerified,
  } = property;

  return (
    <section className={s.section}>
      <Link to="/properties" className={s.back}>
        <ArrowLeft size={16} /> Back to properties
      </Link>

      <div className={s.layout}>
        {/* Left: main content */}
        <div className={s.main}>
          <div className={s.imageWrap}>
            <img src={image} alt={title} className={s.image} />
            <div className={s.imageBadges}>
              {isNew && <Badge variant="new">New</Badge>}
              {isVerified && (
                <Badge variant="verified" leftIcon={ShieldCheck}>
                  Verified
                </Badge>
              )}
            </div>
          </div>

          <div className={s.headRow}>
            <div>
              <h1 className={s.title}>{title}</h1>
              <p className={s.location}>
                <MapPin size={16} className={s.locationIcon} />
                {location}
              </p>
            </div>
            <WishlistButton property={property} />
          </div>

          <PropertyStats property={property} />

          <div className={s.descriptionWrap}>
            <h3 className={s.sectionTitle}>Description</h3>
            <p className={s.description}>{description}</p>
          </div>

          <AmenitiesList amenities={amenities} />
          <PropertyDetailsTable property={property} />
        </div>

        {/* Right: price + seller + inquiry */}
        <aside className={s.aside}>
          <div className={s.priceCard}>
            <p className={s.priceLabel}>Price</p>
            <p className={s.price}>{formatPrice(price)}</p>
            <span className={s.statusPill}>
              {status === "sold" ? "Sold" : "Available for Sale"}
            </span>
          </div>

          <div className={s.contactCard}>
            <SellerCard seller={seller} />
            <InquiryForm property={property} />
          </div>
        </aside>
      </div>
    </section>
  );
};

export default PropertyDetail;