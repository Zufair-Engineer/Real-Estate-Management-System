import { CircleCheck } from "lucide-react";
import { amenitiesListStyles as s } from "../../dummyStyles";

const AmenitiesList = ({ amenities = [] }) => {
  if (!amenities.length) return null;

  return (
    <div className={s.wrapper}>
      <h3 className={s.title}>Amenities</h3>
      <ul className={s.grid}>
        {amenities.map((item) => (
          <li key={item} className={s.item}>
            <CircleCheck size={18} className={s.icon} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AmenitiesList;