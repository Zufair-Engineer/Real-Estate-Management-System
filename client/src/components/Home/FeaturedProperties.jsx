import { useNavigate } from "react-router-dom";
import PropertyCard from "../property/PropertyCard";
import SectionHeading from "../common/SectionHeading";
import Button from "../common/Button";
import { useEffect, useState } from "react";
import propertyService from "../../services/propertyService";
import { properties as dummyProperties } from "../../data/properties";
import { featuredStyles as s } from "../../dummyStyles";

const FeaturedProperties = ({ limit = 3 }) => {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState(dummyProperties.slice(0, limit));

  useEffect(() => {
    let active = true;
    propertyService.getFeatured(limit).then((properties) => {
      if (active && properties.length) setFeatured(properties);
    }).catch(() => {});
    return () => { active = false; };
  }, [limit]);

  return (
    <section className={s.section}>
      <SectionHeading
        tag="Handpicked for you"
        title="Featured Collections"
        subtitle="Discover high-value properties curated by our experts for their exceptional design, location, and investment potential."
      />

      <div className={s.grid}>
        {featured.map((property) => (
          <PropertyCard key={property.id} property={property} />
        ))}
      </div>

      <div className={s.footer}>
        <Button size="lg" onClick={() => navigate("/properties")}>
          Discover More Properties
        </Button>
      </div>
    </section>
  );
};

export default FeaturedProperties;