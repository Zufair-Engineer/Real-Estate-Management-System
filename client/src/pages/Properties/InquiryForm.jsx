import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Send } from "lucide-react";
import toast from "react-hot-toast";
import {useAuth} from "../../hooks/useAuth";
import Button from "../common/Button";
import { inquiryFormStyles as s } from "../../dummyStyles";

const InquiryForm = ({ property }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [message, setMessage] = useState(
    `Hi, I'm interested in "${property?.title}". Please share more details.`
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const canInquire = user && (!user.role || user.role === "buyer");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (message.trim().length < 10) {
      setError("Message must be at least 10 characters.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // TODO: replace with inquiryService.send({ propertyId: property.id, message })
      await new Promise((resolve) => setTimeout(resolve, 600));
      toast.success("Inquiry sent to the seller!");
      setMessage("");
    } catch {
      toast.error("Could not send inquiry. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={s.wrapper}>
      <h4 className={s.title}>Inquire</h4>

      <div className={s.box}>
        {/* Guest */}
        {!user && (
          <>
            <p className={s.hint}>Please login as a buyer to send inquiries.</p>
            <Button fullWidth size="lg" onClick={() => navigate("/login")}>
              Login
            </Button>
          </>
        )}

        {/* Logged in, but not a buyer */}
        {user && !canInquire && (
          <p className={s.hint}>Only buyers can send inquiries.</p>
        )}

        {/* Buyer */}
        {canInquire && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message to the seller..."
              className={s.textarea}
            />
            {error && <p className={s.error}>{error}</p>}
            <Button type="submit" fullWidth loading={loading} leftIcon={Send}>
              Send Inquiry
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};

export default InquiryForm;