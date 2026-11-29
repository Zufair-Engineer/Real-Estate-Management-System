import { stepCardStyles as s } from "../../dummyStyles";

const StepCard = ({ step, icon: Icon, title, text }) => {
  return (
    <div className={s.card}>
      <span className={s.number}>{String(step).padStart(2, "0")}</span>

      <div className={s.iconWrapper}>
        <Icon size={30} />
      </div>

      <h3 className={s.title}>{title}</h3>
      <p className={s.text}>{text}</p>
    </div>
  );
};

export default StepCard;