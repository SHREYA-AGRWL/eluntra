import { useState } from "react";
import { Avatar } from "../components/BrandLogo";
import { UsersIcon } from "../components/Icons";
import StudentCard, { formatAcademicStatus } from "../components/StudentCard";
import { EmptyState } from "../components/UiStates";

export default function ConnectionsPage({
  students,
  currentUserId,
  currentUserSkills = [],
  connectionRequests,
  incomingRequests,
  sentRequests,
  connectedStudents,
  connectionsLoading,
  connectionActionLoading,
  onRespond,
  onConnect,
  onViewProfile,
  onMessage,
  onBrowseStudents,
  onOpenConnections,
}) {
  const [connectionsTab, setConnectionsTab] = useState("all");

  return (
    <div className="animate-in page-stack--lg">
      <div className="section-bar">
        <div>
          <p className="connections-intro">
            Your collaboration requests and accepted connections.
          </p>
          <p>
            Review incoming invitations, track pending requests, and
            message accepted connections.
          </p>
        </div>

        <div className="connections-tabs" role="tablist" aria-label="Connection views">
          {[
            [
              "all",
              `All (${incomingRequests.length + sentRequests.length + connectedStudents.length})`,
            ],
            ["incoming", `Incoming (${incomingRequests.length})`],
            ["sent", `Sent (${sentRequests.length})`],
            ["connected", `Connected (${connectedStudents.length})`],
          ].map(([tabId, label]) => (
            <button
              key={tabId}
              type="button"
              role="tab"
              aria-selected={connectionsTab === tabId}
              className={`filter-pill ${connectionsTab === tabId ? "is-active" : ""}`}
              onClick={() => setConnectionsTab(tabId)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {(connectionsTab === "all" || connectionsTab === "incoming") && (
        <section className="section-stack">
          <h3 className="section-subheading">
            Incoming requests ({incomingRequests.length})
          </h3>

          {connectionsLoading ? (
            <div className="card">Loading requests...</div>
          ) : incomingRequests.length === 0 ? (
            <EmptyState
              icon={<UsersIcon size={24} />}
              title="No pending incoming requests"
              description="When other verified students invite you to connect, they will appear here."
              action={
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={onBrowseStudents}
                >
                  Browse students
                </button>
              }
            />
          ) : (
            <div className="request-list">
              {incomingRequests.map((request) => {
                const sender = students.find(
                  (student) => student.id === request.sender_id
                );
                return (
                  <div key={request.id} className="request-row">
                    <div className="request-person">
                      <Avatar
                        name={sender?.name || "Student"}
                        seed={sender?.id || request.sender_id}
                        avatarId={sender?.avatar_id}
                        size={44}
                      />
                      <div className="request-person-info">
                        <strong>{sender?.name || "Student"}</strong>
                        <p>
                          {[
                            sender?.branch,
                            formatAcademicStatus(sender?.year),
                            sender?.college,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "Verified Eluntra student"}
                        </p>
                      </div>
                    </div>

                    <div className="request-actions">
                      {sender && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onViewProfile(sender)}
                        >
                          View profile
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-danger-soft btn-sm"
                        disabled={connectionActionLoading === request.id}
                        onClick={() => onRespond(request.id, "rejected")}
                      >
                        Reject
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={connectionActionLoading === request.id}
                        onClick={() => onRespond(request.id, "accepted")}
                      >
                        {connectionActionLoading === request.id
                          ? "Updating..."
                          : "Accept"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {(connectionsTab === "all" || connectionsTab === "sent") && (
        <section className="section-stack">
          <h3 className="section-subheading">
            Sent requests ({sentRequests.length})
          </h3>

          {sentRequests.length === 0 ? (
            <div className="card muted-note-card">
              You have no pending outgoing requests.
            </div>
          ) : (
            <div className="request-list">
              {sentRequests.map((request) => {
                const recipient = students.find(
                  (student) => student.id === request.receiver_id
                );
                return (
                  <div key={request.id} className="request-row">
                    <div className="request-person">
                      <Avatar
                        name={recipient?.name || "Student"}
                        seed={recipient?.id || request.receiver_id}
                        avatarId={recipient?.avatar_id}
                        size={42}
                      />
                      <div className="request-person-info">
                        <strong>{recipient?.name || "Student"}</strong>
                        <p>
                          {[recipient?.branch, recipient?.college]
                            .filter(Boolean)
                            .join(" · ") || "Request pending approval"}
                        </p>
                      </div>
                    </div>
                    <div className="request-actions">
                      <span className="status-pill status-pending">
                        <span className="status-pill-dot" />
                        Pending
                      </span>
                      {recipient && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => onViewProfile(recipient)}
                        >
                          View profile
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {(connectionsTab === "all" || connectionsTab === "connected") && (
        <section className="section-stack--md">
          <h3 className="section-subheading">
            Accepted connections ({connectedStudents.length})
          </h3>

          {connectedStudents.length === 0 ? (
            <EmptyState
              icon={<UsersIcon size={24} />}
              title="Your network starts here"
              description="Discover students and connect with peers who share your skills or project goals."
              action={
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={onBrowseStudents}
                >
                  Browse Discover Students
                </button>
              }
            />
          ) : (
            <div className="students-grid">
              {connectedStudents.map((student) => (
                <StudentCard
                  key={student.id}
                  student={student}
                  currentUserId={currentUserId}
                  currentUserSkills={currentUserSkills}
                  connectionRequests={connectionRequests}
                  connectionActionLoading={connectionActionLoading}
                  onConnect={onConnect}
                  onViewProfile={onViewProfile}
                  onMessage={onMessage}
                  onOpenConnections={onOpenConnections}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
