import { propertyDetailsTableStyles as s } from "../../dummyStyles";

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const PropertyDetailsTable = ({ property }) => {
  const { id, addedOn, type, status } = property;

  const rows = [
    { label: "Property ID", value: String(id).slice(-8).toUpperCase() },
    { label: "Added On", value: formatDate(addedOn) },
    { label: "Property Type", value: type },
    { label: "Status", value: status === "sold" ? "Sold" : "For Sale" },
  ];

  return (
    <div className={s.card}>
      <h3 className={s.title}>Property Details</h3>
      <div className={s.grid}>
        {rows.map(({ label, value }) => (
          <div key={label} className={s.row}>
            <span className={s.label}>{label}</span>
            <span className={s.value}>{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PropertyDetailsTable;