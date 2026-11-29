import { ShieldCheck, Zap, CircleDollarSign, Video, ArrowRight } from "lucide-react";
import FeatureCard from "./FeaturedCard";
import { whyChooseUsStyles as s } from "../../dummyStyles";

const features = [
  {
    icon: ShieldCheck,
    title: "Verified Trust",
    text: "Every listing is strictly audited for ownership, condition, and legality.",
  },
  {
    icon: Zap,
    title: "Smart Search",
    text: "Our AI-driven algorithms help you find the best matches based on preferences.",
  },
  {
    icon: CircleDollarSign,
    title: "Best Value",
    text: "Direct-from-owner listings and zero-commission options to ensure competitive prices.",
  },
  {
    icon: Video,
    title: "Virtual Tours",
    text: "High-definition 3D tours allow you to experience the property from home.",
  },
];

const benefits = [
  "Direct connection with certified agents",
  "Real-time market valuation data",
  "Secure document management system",
  "24/7 Premium customer support",
];

const WhyChooseUs = () => {
  return (
    <section className={s.section}>
      <div className={s.grid}>
        {/* Left: feature cards */}
        <div className={s.cardsGrid}>
          {features.map((feature) => (
            <FeatureCard key={feature.title} {...feature} />
          ))}
        </div>

        {/* Right: text */}
        <div className={s.content}>
          <h2 className={s.title}>
            Why RealEstate is the{" "}
            <span className={s.highlight}>Preferred Choice.</span>
          </h2>

          <p className={s.description}>
            We've reinvented the property search experience from the ground up.
            By focusing on transparency, technological precision, and
            user-centric design, we help you find not just a house, but a home.
          </p>

          <ul className={s.list}>
            {benefits.map((item) => (
              <li key={item} className={s.listItem}>
                <Zap size={16} className={s.listIcon} />
                {item}
              </li>
            ))}
          </ul>

          <a href="#how-it-works" className={s.link}>
            Learn more about our process <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;