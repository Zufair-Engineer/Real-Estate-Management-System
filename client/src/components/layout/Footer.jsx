import { useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Mail, Phone, MapPin } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../common/Button";
import { footerStyles } from "../../dummyStyles";
import { logoStyles } from "../../assets/dummyStyles";

// Inline brand icons (lucide-react v1 no longer ships brand logos)
const SocialIcon = ({ children }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {children}
  </svg>
);

const socialLinks = [
  {
    label: "Facebook",
    icon: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  },
  {
    label: "Twitter",
    icon: (
      <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
    ),
  },
  {
    label: "Instagram",
    icon: (
      <>
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </>
    ),
  },
  {
    label: "LinkedIn",
    icon: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
];

const companyLinks = [
  { label: "Home", to: "/" },
  { label: "Property", to: "/properties" },
  { label: "Wishlist", to: "/wishlist" },
  { label: "Contact", to: "/contact" },
];

const supportInfo = [
  { icon: Mail, text: "zufairshafique1@gmail.com", href: "mailto:zufairshafique1@gmail.com" },
  { icon: Phone, text: "03277431237", href: "tel:+923277431237" },
  { icon: MapPin, text: "Pakpattan, Pakistan" },
];

const legalLinks = ["Privacy Policy", "Terms of Service", "Cookies Settings"];

const Footer = () => {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Please enter a valid email");
      return;
    }
    toast("Newsletter sign-up is not available yet.");
  };

  return (
    <footer className={footerStyles.footer}>
      <div className={footerStyles.container}>
        <div className={footerStyles.grid}>
          {/* Brand */}
          <div>
            <Link to="/" className={logoStyles.link}>
              <span className={logoStyles.iconWrapper}>
                <Building2 size={22} />
              </span>
              <span className={logoStyles.text}>RealEstate</span>
            </Link>
            <p className={footerStyles.brandText}>
              A trusted platform for discovering, buying, selling, and renting
              properties.
            </p>
            <div className={footerStyles.socials}>
              {socialLinks.map(({ label, icon }) => (
                <span
                  key={label}
                  aria-label={label}
                  className={footerStyles.socialLink}
                  role="img"
                >
                  <SocialIcon>{icon}</SocialIcon>
                </span>
              ))}
            </div>
          </div>

          {/* Company */}
          <div>
            <h4 className={footerStyles.heading}>Company</h4>
            <ul className={footerStyles.linkList}>
              {companyLinks.map(({ label, to }) => (
                <li key={to}>
                  <Link to={to} className={footerStyles.link}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className={footerStyles.heading}>Support</h4>
            <ul className={footerStyles.linkList}>
              {supportInfo.map(({ icon: Icon, text, href }) => (
                <li key={text} className={footerStyles.contactItem}>
                  <Icon size={16} className={footerStyles.contactIcon} />
                  {href ? (
                    <a href={href} className={footerStyles.link}>
                      {text}
                    </a>
                  ) : (
                    text
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className={footerStyles.heading}>Newsletter</h4>
            <p className={footerStyles.newsText}>
              Subscribe to get the latest listings and market insights directly
              in your inbox.
            </p>
            <form onSubmit={handleSubscribe} className={footerStyles.form}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className={footerStyles.input}
              />
              <Button type="submit" size="sm">
                Join
              </Button>
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className={footerStyles.bottom}>
          <p>© 2026 Zufair Shafique. All rights reserved.</p>
          <div className={footerStyles.legal}>
            {legalLinks.map((item) => (
              <span key={item} className={footerStyles.link}>
                {item}
              </span>
            ))}
          </div>
        </div>

        <p className={footerStyles.designed}>
          Designed by{" "}
          <span className={footerStyles.designedLink}>Zufair Shafique</span>
        </p>
      </div>
    </footer>
  );
};

export default Footer;