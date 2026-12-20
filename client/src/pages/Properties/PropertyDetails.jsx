import {
  ArrowLeft,
  Bath,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Maximize,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../../components/common/Button";
import { useAuth } from "../../hooks/useAuth";
import { formatPrice } from "../../utils/formatPrice";
import { getPropertyById } from "../../data/properties";
import propertyService from "../../services/propertyService";
import purchaseService from "../../services/purchaseService";
import { getErrorMessage } from "../../services/api";
import propertyPlaceholder from "../../assets/images.jpg";

const PropertyImageGallery = ({ property }) => {
  const [imageIndex, setImageIndex] = useState(0);
  const propertyImages = Array.isArray(property.images)
    ? property.images
        .map((image) => (typeof image === "string" ? image : image?.url))
        .filter(Boolean)
    : [];
  const imageSources = propertyImages.length
    ? propertyImages
    : [property.image || propertyPlaceholder];
  const activeImageIndex = imageIndex % imageSources.length;

  return (
    <div
      role="region"
      aria-label="Property photo gallery"
      className="relative min-w-0 overflow-hidden rounded-2xl sm:rounded-3xl"
    >
      <img
        src={imageSources[activeImageIndex]}
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = propertyPlaceholder;
        }}
        alt={`${property.title} photo ${activeImageIndex + 1}`}
        className="h-[240px] w-full object-cover sm:h-[360px] lg:h-[440px]"
      />
      {imageSources.length > 1 && (
        <>
          <button
            type="button"
            onClick={() =>
              setImageIndex(
                (current) =>
                  (current - 1 + imageSources.length) % imageSources.length
              )
            }
            aria-label="Previous property photo"
            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-text-main shadow-md transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:left-4 sm:h-12 sm:w-12"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            type="button"
            onClick={() => setImageIndex((current) => (current + 1) % imageSources.length)}
            aria-label="Next property photo"
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-text-main shadow-md transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:right-4 sm:h-12 sm:w-12"
          >
            <ChevronRight size={24} />
          </button>
          <span
            aria-live="polite"
            className="absolute bottom-3 right-3 rounded-full bg-black/65 px-3 py-1 text-sm font-semibold text-white sm:bottom-4 sm:right-4"
          >
            {activeImageIndex + 1} / {imageSources.length}
          </span>
        </>
      )}
    </div>
  );
};

const PropertyDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const fallbackProperty = getPropertyById(id);
  const [property, setProperty] = useState(() => fallbackProperty);
  const [loading, setLoading] = useState(!fallbackProperty);
  const [purchaseLoading, setPurchaseLoading] = useState(false);
  const viewRequest = useRef(null);

  useEffect(() => {
    let active = true;
    const request = viewRequest.current?.id === id
      ? viewRequest.current.promise
      : propertyService.getById(id, { trackView: true });
    viewRequest.current = { id, promise: request };

    request
      .then((data) => {
        if (active) setProperty(data);
      })
      .catch(() => {
        if (active) setProperty(getPropertyById(id) || null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [id]);

  if (loading) {
    return (
      <section className="container py-16 text-center">
        <p className="text-text-muted">Loading property...</p>
      </section>
    );
  }

  if (!property) {
    return (
      <section className="container py-16 text-center">
        <h1 className="text-3xl font-bold text-text-main">Property not found</h1>
        <p className="mt-3 text-text-muted">
          This property is unavailable or may have been removed.
        </p>
        <Link
          to="/properties"
          className="mt-6 inline-flex items-center gap-2 text-primary hover:underline"
        >
          <ArrowLeft size={18} />
          Browse properties
        </Link>
      </section>
    );
  }

  const specs = [
    { icon: BedDouble, value: property.beds, label: "Bedrooms" },
    { icon: Bath, value: property.baths, label: "Bathrooms" },
    { icon: Maximize, value: property.sqft, label: "Sq Ft" },
  ];
  const statusLabel = property.status === "sold"
    ? "Sold"
    : property.status === "rented"
      ? "Rented"
      : "Available";
  const statusClassName = property.status === "sold"
    ? "bg-slate-100 text-slate-700"
    : property.status === "rented"
      ? "bg-amber-100 text-amber-800"
      : "bg-emerald-100 text-emerald-800";
  const handlePurchase = async () => {
    setPurchaseLoading(true);
    try {
      const { checkoutUrl } = await purchaseService.startCheckout(property.id);
      window.location.assign(checkoutUrl);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setPurchaseLoading(false);
    }
  };

  return (
    <article className="container py-6 sm:py-10">
      <Link
        to="/properties"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
      >
        <ArrowLeft size={18} />
        Back to properties
      </Link>

      <div className="grid min-w-0 gap-5 sm:gap-8 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <PropertyImageGallery key={id} property={property} />

        <div className="card-premium rounded-2xl p-5 sm:rounded-3xl sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <p className="font-bold uppercase tracking-wide text-primary">
              {property.type}
            </p>
            <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${statusClassName}`}>
              {statusLabel}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-text-main sm:text-3xl">
            {property.title}
          </h1>
          <p className="mt-4 flex items-center gap-2 text-text-muted">
            <MapPin size={18} />
            {property.location}
          </p>
          <p className="mt-6 text-2xl font-extrabold text-primary">
            {formatPrice(property.price)}
          </p>

          {property.status === "available" &&
            property.purpose === "sale" &&
            user?.role === "buyer" && (
            <Button
              fullWidth
              size="lg"
              loading={purchaseLoading}
              onClick={handlePurchase}
              className="mt-5"
            >
              Purchase this property
            </Button>
          )}
          {property.status === "available" &&
            property.purpose === "sale" &&
            !user && (
            <Link
              to="/login"
              state={{ from: location }}
              className="btn btn-primary mt-5 flex w-full justify-center"
            >
              Log in as a buyer to purchase
            </Link>
          )}

          <div className="my-7 grid grid-cols-3 border-y border-border py-5">
            {specs.map(({ icon: Icon, value, label }) => (
              <div key={label} className="text-center">
                <Icon className="mx-auto mb-2 text-primary" size={20} />
                <p className="font-bold text-text-main">{value}</p>
                <p className="text-xs text-text-muted">{label}</p>
              </div>
            ))}
          </div>

          <h2 className="text-lg font-bold text-text-main">About this property</h2>
          <p className="mt-2 leading-relaxed text-text-muted">
            {property.description}
          </p>

          <h2 className="mt-6 text-lg font-bold text-text-main">Amenities</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {property.amenities.map((amenity) => (
              <li
                key={amenity}
                className="rounded-full bg-primary-light px-3 py-1 text-sm text-primary"
              >
                {amenity}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
};

export default PropertyDetails;
