import { useNavigate } from "react-router-dom";
import { ShieldCheck, MessageSquare } from "lucide-react";
import {useAuth} from "../../hooks/useAuth";
import Button from "../common/Button";
import { sellerCardStyles as s } from "../../dummyStyles";

const getInitials = (name = "") =>
  name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("");

const SellerCard = ({ seller }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!seller) return null;

  const handleChat = () => {
    // Guests must log in first
    navigate(user ? "/chat-messages" : "/login");
  };

  return (
    <div className={s.card}>
      <div className={s.top}>
        <div className={s.avatar}>{getInitials(seller.name) || "S"}</div>
        <div>
          <h4 className={s.name}>{seller.name}</h4>
          {seller.verified && (
            <p className={s.verified}>
              <ShieldCheck size={14} /> Verified Seller
            </p>
          )}
        </div>
      </div>

      <Button variant="outline" fullWidth leftIcon={MessageSquare} onClick={handleChat}>
        Chat
      </Button>
    </div>
  );
};

export default SellerCard;