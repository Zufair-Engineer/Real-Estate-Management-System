import { BedDouble, Bath, Armchair, Maximize, Building2 } from "lucide-react";
import { propertyStatsStyles as s } from "../../dummyStyles";

const PropertyStats = ({ property }) => {
  const { beds, baths, furnishing, sqft, type } = property;

  const items = [
    beds > 0 && { icon: BedDouble, value: beds, label: "Bedrooms" },
    baths > 0 && { icon: Bath, value: baths, label: "Bathrooms" },
    { icon: Armchair, value: furnishing, label: "Furnishing" },
    { icon: Maximize, value: `${sqft} Sqft`, label: "Living Area" },
    { icon: Building2, value: type, label: "Type" },
  ].filter(Boolean);

  return (
    <div className={s.grid}>
      {items.map(({ icon: Icon, value, label }) => (
        <div key={label} className={s.item}>
          <Icon size={22} className={s.icon} />
          <span className={s.value}>{value}</span>
          <span className={s.label}>{label}</span>
        </div>
      ))}
    </div>
  );
};

export default PropertyStats;