import { useEffect, useState } from "react";
import { Check, Clock3, RefreshCw, X } from "lucide-react";
import toast from "react-hot-toast";
import adminService from "../../services/adminService";

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || "Please try again.";

const AgentApprovals = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeAgentId, setActiveAgentId] = useState(null);

  const loadAgents = async () => {
    setLoading(true);
    setError("");
    try {
      setAgents(await adminService.getPendingAgents());
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    adminService
      .getPendingAgents()
      .then((pendingAgents) => {
        if (!cancelled) setAgents(pendingAgents);
      })
      .catch((requestError) => {
        if (!cancelled) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleReview = async (agentId, status) => {
    setActiveAgentId(agentId);
    setError("");
    try {
      await adminService.reviewAgent(agentId, status);
      setAgents((currentAgents) =>
        currentAgents.filter((agent) => agent._id !== agentId)
      );
      toast.success(
        status === "approved"
          ? "Agent approved. They can now sign in and create listings."
          : "Agent application rejected."
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setActiveAgentId(null);
    }
  };

  return (
    <section className="container py-8 sm:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-primary">
            Admin
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-text-main">
            Agent applications
          </h1>
          <p className="mt-2 text-text-muted">
            Review agent accounts before they can manage property listings.
          </p>
        </div>
        <button
          type="button"
          onClick={loadAgents}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold text-text-main transition hover:border-primary disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="rounded-2xl border border-border bg-white p-8 text-center text-text-muted">
          Loading agent applications...
        </p>
      ) : agents.length === 0 ? (
        <div className="rounded-2xl border border-border bg-white p-8 text-center">
          <Clock3 className="mx-auto text-text-muted" size={28} />
          <p className="mt-3 font-semibold text-text-main">
            No pending agent applications
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {agents.map((agent) => (
            <article
              key={agent._id}
              className="flex flex-col gap-5 rounded-2xl border border-border bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h2 className="text-lg font-bold text-text-main">
                  {agent.fullName}
                </h2>
                <p className="mt-1 text-sm text-text-muted">{agent.email}</p>
                {agent.phone && (
                  <p className="mt-1 text-sm text-text-muted">{agent.phone}</p>
                )}
                <p className="mt-2 text-xs text-text-muted">
                  Applied{" "}
                  {agent.createdAt
                    ? new Date(agent.createdAt).toLocaleDateString()
                    : "recently"}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={activeAgentId === agent._id}
                  onClick={() => handleReview(agent._id, "approved")}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primary-dark disabled:opacity-60"
                >
                  <Check size={16} />
                  Approve
                </button>
                <button
                  type="button"
                  disabled={activeAgentId === agent._id}
                  onClick={() => handleReview(agent._id, "rejected")}
                  className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-bold text-text-main transition hover:border-red-300 hover:text-red-700 disabled:opacity-60"
                >
                  <X size={16} />
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default AgentApprovals;
