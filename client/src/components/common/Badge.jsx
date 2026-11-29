import { badgeStyles } from "../../dummyStyles";

const Badge = ({
  children,
  variant = "primary",
  leftIcon: LeftIcon,
  className = "",
}) => {
  const classes = [
    badgeStyles.base,
    badgeStyles.variants[variant] || badgeStyles.variants.primary,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes}>
      {LeftIcon && <LeftIcon size={12} className={badgeStyles.icon} />}
      {children}
    </span>
  );
};

export default Badge;