import { Building2, Home, Building, Store } from "lucide-react";
import CategoryCard from "./CategoryCard";
import SectionHeading from "../common/SectionHeading";
import { categories, getCategoryCount } from "../../data/properties";
import { categoryStyles as s } from "../../dummyStyles";

const categoryIcons = {
  flat: Building2,
  villa: Home,
  penthouse: Building,
  commercial: Store,
};

const CategorySection = () => {
  return (
    <section className={s.section}>
      <SectionHeading
        align="left"
        title="Browse by Category"
        subtitle="Explore curated collections of properties tailored to your specific lifestyle and needs."
      />

      <div className={s.grid}>
        {categories.map(({ type, label }) => (
          <CategoryCard
            key={type}
            type={type}
            label={label}
            icon={categoryIcons[type]}
            count={getCategoryCount(type)}
          />
        ))}
      </div>
    </section>
  );
};

export default CategorySection;