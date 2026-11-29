import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import purchaseService from "../../services/purchaseService";
import { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/formatPrice";

const statusStyles = {
  paid: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-700",
  cancelled: "bg-bg-alt text-text-muted",
  failed: "bg-red-50 text-red-700",
  review_required: "bg-amber-50 text-amber-700",
};

const MyPurchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    purchaseService.getMine()
      .then((items) => {
        if (active) setPurchases(items);
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  return (
    <main className="container py-10 sm:py-14">
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold text-text-main">My purchases</h1>
        <p className="mt-2 text-text-muted">Track your Safepay property transactions.</p>
      </header>

      {loading && <p className="text-text-muted">Loading purchases...</p>}
      {error && <p role="alert" className="text-danger">{error}</p>}
      {!loading && !error && purchases.length === 0 && (
        <section className="card-premium rounded-2xl p-8 text-center">
          <p className="font-semibold text-text-main">You have no property purchases yet.</p>
          <Link to="/properties" className="btn btn-primary mt-5">Browse properties</Link>
        </section>
      )}

      <ul className="grid gap-4">
        {purchases.map((purchase) => (
          <li key={purchase._id} className="card-premium flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5 sm:p-6">
            <div className="min-w-0">
              <h2 className="break-words font-bold text-text-main">
                {purchase.property?.title || "Property listing"}
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                {formatPrice(purchase.amount)} {purchase.currency}
              </p>
            </div>
            <span className={`rounded-full px-3 py-1 text-sm font-bold capitalize ${statusStyles[purchase.status] || statusStyles.pending}`}>
              {purchase.status.replaceAll("_", " ")}
            </span>
            {purchase.status === "pending" && (
              <Link
                to={`/purchase/result?purchaseId=${purchase._id}`}
                className="text-sm font-bold text-primary hover:underline"
              >
                Check payment status
              </Link>
            )}
          </li>
        ))}
      </ul>
    </main>
  );
};

export default MyPurchases;
