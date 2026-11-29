import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";
import { scrollToTopStyles } from "../../dummyStyles";

const SCROLL_OFFSET = 300;

const ScrollToTop = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > SCROLL_OFFSET);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <button
      type="button"
      aria-label="Scroll to top"
      onClick={scrollToTop}
      className={scrollToTopStyles.button(visible)}
    >
      <ChevronUp size={22} />
    </button>
  );
};

export default ScrollToTop;