import { useEffect, useState } from "react";
import { supabase } from "../supabase";
import AdminDashboard from "../components/AdminDashboard";
import ConfirmModal from "../components/ConfirmModal";

export default function AdminPage({
  session,
  isAdmin,
  onInstitutionsRefresh,
  onToast,
}) {
  const [adminInstitutionRequests, setAdminInstitutionRequests] = useState([]);
  const [adminInstitutionLoading, setAdminInstitutionLoading] = useState(false);
  const [adminInstitutionError, setAdminInstitutionError] = useState("");
  const [institutionActionLoading, setInstitutionActionLoading] = useState("");
  const [rejectingInstitutionId, setRejectingInstitutionId] = useState(null);

  useEffect(() => {
    if (!session?.user?.id || !isAdmin) {
      setAdminInstitutionRequests([]);
      setAdminInstitutionLoading(false);
      return;
    }

    let cancelled = false;

    async function loadInstitutionRequests() {
      setAdminInstitutionLoading(true);
      setAdminInstitutionError("");

      const { data, error } = await supabase
        .from("institution_requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (error) {
        console.error("Institution requests loading failed:", error.message);
        setAdminInstitutionError(error.message);
        setAdminInstitutionRequests([]);
      } else {
        setAdminInstitutionRequests(data || []);
      }

      setAdminInstitutionLoading(false);
    }

    loadInstitutionRequests();

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, isAdmin]);

  async function approveInstitutionRequest(requestId) {
    if (!isAdmin || !session?.user?.id) {
      onToast?.("Admin access required.");
      return;
    }

    const request = adminInstitutionRequests.find(
      (item) => item.id === requestId
    );

    if (!request || request.status !== "pending") {
      onToast?.("This request cannot be approved.");
      return;
    }

    const city = request.city || "";
    const state = request.state || "";

    setInstitutionActionLoading(requestId);

    try {
      const { error } = await supabase.rpc("admin_approve_institution_request", {
        p_request_id: requestId,
        p_city: city.trim() || null,
        p_state: state.trim() || null,
      });

      if (error) throw error;

      setAdminInstitutionRequests((current) =>
        current.map((item) =>
          item.id === requestId ? { ...item, status: "approved" } : item
        )
      );

      await onInstitutionsRefresh?.();
      onToast?.("Institution approved and added to the directory!");
    } catch (error) {
      console.error("Institution approval failed:", error);
      onToast?.(`Couldn't approve institution: ${error.message}`);
    } finally {
      setInstitutionActionLoading("");
    }
  }

  async function rejectInstitutionRequest(requestId, reasonInput) {
    if (!isAdmin || !session?.user?.id) {
      onToast?.("Admin access required.");
      return;
    }

    const request = adminInstitutionRequests.find(
      (item) => item.id === requestId
    );

    if (!request || request.status !== "pending") {
      onToast?.("This request cannot be rejected.");
      return;
    }

    const reason = String(reasonInput || "").trim();
    if (!reason) {
      onToast?.("Please provide a rejection reason.");
      return;
    }

    setInstitutionActionLoading(requestId);

    try {
      const { data, error } = await supabase
        .from("institution_requests")
        .update({
          status: "rejected",
          reviewed_by: session.user.id,
          reviewed_at: new Date().toISOString(),
          rejection_reason: reason,
        })
        .eq("id", requestId)
        .eq("status", "pending")
        .select()
        .single();

      if (error) throw error;

      setAdminInstitutionRequests((current) =>
        current.map((item) => (item.id === requestId ? data : item))
      );

      onToast?.("Institution request rejected.");
    } catch (error) {
      console.error("Institution rejection failed:", error);
      onToast?.(`Couldn't reject request: ${error.message}`);
    } finally {
      setInstitutionActionLoading("");
    }
  }

  return (
    <div className="animate-in page-stack">
      <AdminDashboard />

      <section className="card admin-inst-card">
        <div className="section-bar">
          <div>
            <h2>Institution Requests</h2>
            <p>
              Review requests from students to add missing institutions
              to the directory.
            </p>
          </div>

          <span className="status-pill status-pending">
            {adminInstitutionRequests.filter((item) => item.status === "pending").length}{" "}
            Pending
          </span>
        </div>

        {adminInstitutionLoading ? (
          <p>Loading institution requests...</p>
        ) : adminInstitutionError ? (
          <p>Couldn't load requests: {adminInstitutionError}</p>
        ) : adminInstitutionRequests.length === 0 ? (
          <p>No institution requests have been submitted yet.</p>
        ) : (
          <div className="admin-inst-list">
            {adminInstitutionRequests.map((item) => (
              <div key={item.id} className="admin-inst-item">
                <div className="section-bar">
                  <div>
                    <h3>{item.institution_name}</h3>
                    <p>
                      Submitted:{" "}
                      {item.created_at
                        ? new Date(item.created_at).toLocaleString()
                        : "Unknown"}
                    </p>
                    <p>
                      {[item.city, item.state].filter(Boolean).join(", ") ||
                        "Location not provided"}
                    </p>
                    <p>Request ID: {item.id}</p>
                  </div>

                  <span className="status-pill status-pending">
                    {item.status}
                  </span>
                </div>

                {item.rejection_reason && (
                  <p>
                    <strong>Rejection reason:</strong> {item.rejection_reason}
                  </p>
                )}

                {item.status === "pending" && (
                  <div className="admin-inst-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={institutionActionLoading === item.id}
                      onClick={() => approveInstitutionRequest(item.id)}
                    >
                      {institutionActionLoading === item.id
                        ? "Processing..."
                        : "Approve"}
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={institutionActionLoading === item.id}
                      onClick={() => setRejectingInstitutionId(item.id)}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmModal
        open={Boolean(rejectingInstitutionId)}
        title="Reject institution request"
        description="Provide a short reason that will be saved with the review."
        mode="prompt"
        inputLabel="Rejection reason"
        inputPlaceholder="e.g. Unable to verify institution details"
        confirmLabel="Reject request"
        destructive
        onCancel={() => setRejectingInstitutionId(null)}
        onConfirm={(reason) => {
          const id = rejectingInstitutionId;
          setRejectingInstitutionId(null);
          if (id) rejectInstitutionRequest(id, reason);
        }}
      />
    </div>
  );
}
