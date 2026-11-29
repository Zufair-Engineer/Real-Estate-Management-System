import { Zap, Video, ShieldCheck } from "lucide-react";
import StepCard from "./StepCard";
import SectionHeading from "../common/SectionHeading";
import { howItWorksStyles as s } from "../../dummyStyles";

const steps = [
  {
    icon: Zap,
    title: "Smart Search",
    text: "Leverage our AI-driven Smart Search algorithms to find the best property matches tailored to your specific preferences.",
  },
  {
    icon: Video,
    title: "Virtual Tours",
    text: "Experience your future home from anywhere with our high-definition 3D virtual tours and immersive walkthroughs.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Trust",
    text: "Every listing is strictly audited for ownership and condition, ensuring your peace of mind and a secure transaction.",
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className={s.section}>
      <SectionHeading
        tag="How it works"
        title="Our Seamless"
        highlight="Process"
        subtitle="We've simplified the journey of finding your dream home into three clear, stress-free steps."
      />

      <div className={s.grid}>
        {steps.map((step, index) => (
          <StepCard key={step.title} step={index + 1} {...step} />
        ))}
      </div>
    </section>
  );
};

export default HowItWorks;