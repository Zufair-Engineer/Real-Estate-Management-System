import { ShieldCheck } from "lucide-react";
import SearchBar from "./SearchBar";
import StatsBar from "./StatsBar";
import Badge from "../common/Badge";
import { heroStyles as s } from "../../dummyStyles";
import propertyPlaceholder from "../../assets/property-placeholder.svg";

const Hero = () => {
  return (
    <section className={s.section}>
      <div className={s.grid}>
        {/* Left: text + search + stats */}
        <div className={s.content}>
          <span className={s.tag}>Trusted by 20,000+ homeowners</span>

          <h1 className={s.title}>
            Find Your <span className={s.highlight}>Perfect</span> Next Chapter.
          </h1>

          <p className={s.description}>
            Experience the most advanced real estate search platform. Discover
            verified listings, connect with top agents, and find a place you'll
            love.
          </p>

          <SearchBar />
          <StatsBar />
        </div>

        {/* Right: image + floating card */}
        <div className={s.imageWrapper}>
          <img
            src={propertyPlaceholder}
            alt="Illustration of a modern home"
            className={s.image}
          />

          <div className={s.floatCard}>
            <div className={s.floatIcon}>
              <ShieldCheck size={22} />
            </div>
            <div className={s.floatBody}>
              <p className={s.floatTitle}>Verified Listing</p>
              <p className={s.floatText}>Inspected by our professional team</p>
            </div>
            <Badge variant="primary">Pre-approved</Badge>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;