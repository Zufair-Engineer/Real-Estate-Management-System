import { Loader2 } from "lucide-react";
import {buttonStyles} from "../../dummyStyles"

const Button = ({
  children,
  type = "button",
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = "",
  ...props
}) => {
  const classes = [
    buttonStyles.base,
    buttonStyles.variants[variant] || buttonStyles.variants.primary,
    buttonStyles.sizes[size] || buttonStyles.sizes.md,
    fullWidth && buttonStyles.fullWidth,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} disabled={disabled || loading} className={classes} {...props}>
      {loading ? (
        <Loader2 size={18} className={buttonStyles.spinner} />
      ) : (
        LeftIcon && <LeftIcon size={18} />
      )}
      {children}
      {!loading && RightIcon && <RightIcon size={18} />}
    </button>
  );
};

export default Button;