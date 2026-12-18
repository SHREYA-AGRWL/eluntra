import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "./BrandLogo";
import {
  BackIcon,
  MessageIcon,
  SearchIcon,
  SendIcon,
} from "./Icons";
import { EmptyState } from "./UiStates";

function relativeMessageTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return "now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`;
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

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
          <div className="chat-sidebar-toolbar"><span className="tag">{connectedStudents.length} connections</span></div>

          <div className="search-input-wrap">
            <SearchIcon size={16} />
            <input
              className="input chat-search-input"
              value={chatSearch}
              onChange={(e) => setChatSearch(e.target.value)}
              placeholder="Search connections..."
              aria-label="Search conversations"
            />
          </div>
        </div>

        <div className="chat-list">
          {connectedStudents.length === 0 ? (
            <div className="chat-list-empty">
              Connect with students to start chatting.
            </div>
          ) : filteredChats.length === 0 ? (
            <div className="chat-list-empty">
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
                  <Avatar name={student.name} seed={student.id || student.name} avatarId={student.avatar_id} size={40} radius={12} />
                  <div className="chat-list-meta">
                    <strong>{student.name || "Student"}</strong>
                    <span className="chat-list-preview">
                      {student.last_message_preview || student.branch || student.college || "Connected student"}
                    </span>
                  </div>
                  <div className="chat-list-trailing">
                    {student.last_message_at && <time dateTime={student.last_message_at}>{relativeMessageTime(student.last_message_at)}</time>}
                    {Number(student.unread_count) > 0 && <span className="chat-unread-badge" aria-label={`${student.unread_count} unread messages`}>{student.unread_count}</span>}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      <div className="chat-main">
        {!activeChat ? (
          <div className="chat-empty-pane">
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
                  avatarId={activeChat.avatar_id}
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
                <p className="chat-loading-copy">
                  Loading conversation...
                </p>
              )}

              {messagesError && (
                <div className="chat-error" role="alert">
                  {messagesError}
                </div>
              )}

              {!messagesLoading && messages.length === 0 && (
                <div className="chat-start-empty">
                  <p className="chat-start-title">
                    Start a conversation with {activeChat.name || "this student"}
                  </p>
                  <p className="chat-start-copy">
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
