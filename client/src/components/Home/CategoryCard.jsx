import { Link } from "react-router-dom";
import { categoryStyles as s } from "../../dummyStyles";

const CategoryCard = ({ icon: Icon, label, count, type }) => {
  return (
    <Link to={`/properties?type=${type}`} className={s.card}>
      <div className={s.iconWrapper}>
        <Icon size={28} />
      </div>
      <h3 className={s.title}>{label}</h3>
      <p className={s.count}>
        {count} {count === 1 ? "Property" : "Properties"}
      </p>
    </Link>
  );
};

export default CategoryCard;