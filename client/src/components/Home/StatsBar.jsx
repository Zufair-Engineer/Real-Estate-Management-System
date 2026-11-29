import { Fragment } from "react";
import { statsBarStyles as s } from "../../dummyStyles";

const stats = [
  { value: "12k+", label: "Ready Properties" },
  { value: "500+", label: "Agent Network" },
  { value: "4.9/5", label: "User Rating" },
];

const StatsBar = () => {
  return (
    <div className={s.wrapper}>
      {stats.map(({ value, label }, index) => (
        <Fragment key={label}>
          <div className={s.item}>
            <span className={s.value}>{value}</span>
            <span className={s.label}>{label}</span>
          </div>
          {index < stats.length - 1 && <span className={s.divider} />}
        </Fragment>
      ))}
    </div>
  );
};

export default StatsBar;