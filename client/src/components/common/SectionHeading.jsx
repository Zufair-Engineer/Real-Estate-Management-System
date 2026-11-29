import { sectionHeadingStyles } from "../../dummyStyles";

const SectionHeading = ({
  tag,
  title,
  highlight,
  subtitle,
  align = "center",
  className = "",
}) => {
  return (
    <div className={`${sectionHeadingStyles.wrapper(align)} ${className}`}>
      {tag && <span className={sectionHeadingStyles.tag}>{tag}</span>}

      <h2 className={sectionHeadingStyles.title}>
        {title}{" "}
        {highlight && (
          <span className={sectionHeadingStyles.highlight}>{highlight}</span>
        )}
      </h2>

      {subtitle && <p className={sectionHeadingStyles.subtitle}>{subtitle}</p>}
    </div>
  );
};

export default SectionHeading;