import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import purchaseService from "../../services/purchaseService";
import { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/formatPrice";

const PurchaseResult = () => {
  const [searchParams] = useSearchParams();
  const purchaseId = searchParams.get("purchaseId");
  const [purchase, setPurchase] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let timer;
    let attempts = 0;

    const refreshStatus = async () => {
      try {
        const status = await purchaseService.getStatus(purchaseId);
        if (!active) return;
        setPurchase(status);
        setError("");

        if (status.status === "pending" && attempts < 9) {
          attempts += 1;
          timer = window.setTimeout(refreshStatus, 2000);
        }
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError));
      }
    };

    if (purchaseId) {
      refreshStatus();
    }

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [purchaseId]);

  const isPaid = purchase?.status === "paid";
  const isWaiting = purchase?.status === "pending";
  const isReview = purchase?.status === "review_required";
  const Icon = isPaid ? CheckCircle2 : isWaiting ? Clock3 : XCircle;
  const title = isPaid
    ? "Payment confirmed"
    : isWaiting
      ? "Confirming your payment"
      : isReview
        ? "Payment needs review"
        : "Payment not completed";

  return (
    <main className="container flex min-h-[60vh] items-center justify-center py-12">
      <section className="card-premium w-full max-w-xl rounded-3xl p-6 text-center sm:p-10">
        <Icon
          size={52}
          className={`mx-auto mb-5 ${isPaid ? "text-emerald-600" : "text-primary"}`}
        />
        <h1 className="text-2xl font-extrabold text-text-main">{title}</h1>
        {purchase && (
          <div className="mt-4 space-y-2 text-text-muted">
            {purchase.propertyTitle && <p>{purchase.propertyTitle}</p>}
            <p>
              {formatPrice(purchase.amount)} {purchase.currency}
            </p>
          </div>
        )}
        {isWaiting && (
          <p className="mt-4 text-text-muted">
            Safepay is still processing the transaction. This page will check again shortly.
          </p>
        )}
        {isReview && (
          <p className="mt-4 text-text-muted">
            Your payment was received, but the property needs administrator review.
          </p>
        )}
        {(error || (!purchaseId && "A purchase reference is missing.")) && (
          <p role="alert" className="mt-4 text-danger">
            {error || "A purchase reference is missing."}
          </p>
        )}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/purchases" className="btn btn-primary">View my purchases</Link>
          <Link to="/properties" className="btn btn-outline">Browse properties</Link>
        </div>
      </section>
    </main>
  );
};

export default PurchaseResult;
