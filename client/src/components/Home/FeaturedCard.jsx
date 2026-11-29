import { featureCardStyles as s } from "../../dummyStyles";

const FeatureCard = ({ icon: Icon, title, text }) => {
  return (
    <div className={s.card}>
      <div className={s.iconWrapper}>
        <Icon size={26} />
      </div>
      <h3 className={s.title}>{title}</h3>
      <p className={s.text}>{text}</p>
    </div>
  );
};

export default FeatureCard;