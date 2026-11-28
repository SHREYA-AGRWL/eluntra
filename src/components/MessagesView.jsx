import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "./BrandLogo";
import {
  BackIcon,
  MessageIcon,
  SearchIcon,
  SendIcon,
} from "./Icons";
import { EmptyState } from "./UiStates";

export default function MessagesView({
  connectedStudents,
  activeChat,
  onSelectChat,
  onClearActiveChat,
  onViewProfile,
  onGoDiscover,
  messages,
  messagesLoading,
  messagesError,
  messageDraft,
  setMessageDraft,
  messageSending,
  onSendMessage,
  currentUserId,
}) {
  const [chatSearch, setChatSearch] = useState("");
  const streamEndRef = useRef(null);

  const filteredChats = useMemo(() => {
    const q = chatSearch.trim().toLowerCase();
    if (!q) return connectedStudents;
    return connectedStudents.filter((student) =>
      [student.name, student.branch, student.college]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [connectedStudents, chatSearch]);

  useEffect(() => {
    streamEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, activeChat?.id]);

  return (
    <section
      className={`messages-shell animate-in ${activeChat ? "has-active-chat" : ""}`}
      aria-label="Direct messages"
    >
      <aside className="chat-sidebar">
        <div className="chat-sidebar-head">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <h2>Messages</h2>
            <span className="tag">{connectedStudents.length}</span>
          </div>

          <div className="search-input-wrap">
            <SearchIcon size={16} />
            <input
              className="input"
              style={{ minHeight: 38, fontSize: "0.85rem" }}
              value={chatSearch}
              onChange={(e) => setChatSearch(e.target.value)}
              placeholder="Search connections..."
              aria-label="Search conversations"
            />
          </div>
        </div>

        <div className="chat-list">
          {connectedStudents.length === 0 ? (
            <div style={{ padding: 16, textAlign: "center", color: "var(--muted)", fontSize: "0.86rem" }}>
              Accept a connection request first to start messaging.
            </div>
          ) : filteredChats.length === 0 ? (
            <div style={{ padding: 16, textAlign: "center", color: "var(--muted)", fontSize: "0.86rem" }}>
              No connected students match &ldquo;{chatSearch}&rdquo;.
            </div>
          ) : (
            filteredChats.map((student) => {
              const selected = activeChat?.id === student.id;
              return (
                <button
                  key={student.id}
                  type="button"
                  className={`chat-list-item ${selected ? "is-active" : ""}`}
                  onClick={() => onSelectChat(student)}
                >
                  <Avatar name={student.name} seed={student.id || student.name} size={40} radius={12} />
                  <div className="chat-list-meta">
                    <strong>{student.name || "Student"}</strong>
                    <span>
                      {student.branch || student.college || "Connected student"}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      <div className="chat-main">
        {!activeChat ? (
          <div style={{ margin: "auto", padding: 24, maxWidth: 420 }}>
            <EmptyState
              icon={<MessageIcon size={24} />}
              title={
                connectedStudents.length === 0
                  ? "No conversations available yet"
                  : "Select a conversation"
              }
              description={
                connectedStudents.length === 0
                  ? "Connect with verified students in Discover to start planning projects together."
                  : "Pick any accepted connection on the left to read and send messages in real time."
              }
              action={
                connectedStudents.length === 0 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={onGoDiscover}
                  >
                    Discover students
                  </button>
                ) : null
              }
            />
          </div>
        ) : (
          <>
            <header className="chat-header">
              <div className="chat-header-left">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm chat-back-btn"
                  onClick={onClearActiveChat}
                  aria-label="Back to conversation list"
                >
                  <BackIcon size={16} />
                  Chats
                </button>

                <Avatar
                  name={activeChat.name}
                  seed={activeChat.id || activeChat.name}
                  size={40}
                  radius={12}
                />

                <div className="chat-header-info">
                  <h3>{activeChat.name || "Student"}</h3>
                  <p>
                    {[activeChat.branch, activeChat.college]
                      .filter(Boolean)
                      .join(" · ") || "Connected student"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onViewProfile(activeChat)}
              >
                View profile
              </button>
            </header>

            <div className="chat-stream">
              {messagesLoading && (
                <p style={{ color: "var(--muted)", fontSize: "0.875rem", textAlign: "center", margin: "auto 0" }}>
                  Loading conversation...
                </p>
              )}

              {messagesError && (
                <div className="chat-error" role="alert">
                  {messagesError}
                </div>
              )}

              {!messagesLoading && messages.length === 0 && (
                <div style={{ margin: "auto", textAlign: "center", maxWidth: 340, color: "var(--muted)" }}>
                  <p style={{ fontWeight: 600, color: "var(--ink)", marginBottom: 6 }}>
                    Start a conversation with {activeChat.name || "this student"}
                  </p>
                  <p style={{ fontSize: "0.85rem" }}>
                    Say hello, share a hackathon idea, or ask about their availability.
                  </p>
                </div>
              )}

              {messages.map((message) => {
                const ownMessage = message.sender_id === currentUserId;
                return (
                  <div
                    key={message.id}
                    className={`chat-bubble ${ownMessage ? "is-mine" : "is-theirs"}`}
                  >
                    <div>{message.content}</div>
                    <div className="chat-time">
                      {message.created_at
                        ? new Date(message.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </div>
                  </div>
                );
              })}

              <div ref={streamEndRef} />
            </div>

            <form className="chat-composer" onSubmit={onSendMessage}>
              <input
                className="input"
                value={messageDraft}
                onChange={(event) => setMessageDraft(event.target.value)}
                placeholder={`Message ${activeChat.name || "student"}...`}
                maxLength={4000}
                aria-label="Message text"
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={messageSending || !messageDraft.trim()}
              >
                <SendIcon size={15} />
                {messageSending ? "Sending..." : "Send"}
              </button>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
