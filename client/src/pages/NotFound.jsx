import { useNavigate } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";
import Button from "../components/common/Button";
import { notFoundStyles as s } from "../dummyStyles";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <section className={s.section}>
      <h1 className={s.code}>404</h1>
      <h2 className={s.title}>Page not found</h2>
      <p className={s.text}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div className={s.actions}>
        <Button variant="outline" leftIcon={ArrowLeft} onClick={() => navigate(-1)}>
          Go Back
        </Button>
        <Button leftIcon={Home} onClick={() => navigate("/")}>
          Back to Home
        </Button>
      </div>
    </section>
  );
};

export default NotFound;