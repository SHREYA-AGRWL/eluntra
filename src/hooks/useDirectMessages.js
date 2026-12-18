import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../supabase";

const READ_STORE_PREFIX = "eluntra:chat-read:";

function readStoredChatTimes(userId) {
  if (!userId) return {};
  try {
    const raw = window.localStorage.getItem(`${READ_STORE_PREFIX}${userId}`);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeStoredChatTimes(userId, map) {
  if (!userId) return;
  try {
    window.localStorage.setItem(`${READ_STORE_PREFIX}${userId}`, JSON.stringify(map));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

function mergeMessage(list, message) {
  if (!message?.id) return list;
  if (list.some((item) => item.id === message.id)) return list;
  return [message, ...list];
}

export function useDirectMessages({ userId, isAdmin, students, connectionRequests }) {
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageSummaries, setMessageSummaries] = useState([]);
  const [lastReadByPeer, setLastReadByPeer] = useState({});
  const [messageDraft, setMessageDraft] = useState("");
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messageSending, setMessageSending] = useState(false);
  const [messagesError, setMessagesError] = useState("");

  // Additive query: load recent messages across all threads to populate conversation
  // list previews, timestamps, and unread counts without altering existing queries.
  useEffect(() => {
    if (!userId) {
      setMessageSummaries([]);
      setLastReadByPeer({});
      return undefined;
    }
    setLastReadByPeer(readStoredChatTimes(userId));
    let cancelled = false;

    async function loadMessageSummaries() {
      const { data, error } = await supabase
        .from("messages")
        .select("id, sender_id, receiver_id, content, created_at")
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
        .order("created_at", { ascending: false })
        .limit(500);
      if (cancelled || error) return;
      setMessageSummaries(data || []);
    }

    loadMessageSummaries();

    const summaryChannel = supabase
      .channel(`message-summaries-${userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const msg = payload.new;
          if (!msg || (msg.sender_id !== userId && msg.receiver_id !== userId)) return;
          setMessageSummaries((current) => mergeMessage(current, msg));
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(summaryChannel);
    };
  }, [userId]);

  const markConversationRead = useCallback(
    (peerId, timestamp = new Date().toISOString()) => {
      if (!userId || !peerId) return;
      setLastReadByPeer((current) => {
        const next = { ...current, [peerId]: timestamp };
        writeStoredChatTimes(userId, next);
        return next;
      });
    },
    [userId]
  );

  // Existing per-chat messages query & realtime subscription (kept unchanged).
  useEffect(() => {
    if (!userId || !activeChat?.id) {
      setMessages([]);
      setMessagesError("");
      setMessagesLoading(false);
      return undefined;
    }
    const otherUserId = activeChat.id;
    let cancelled = false;

    async function loadMessages() {
      setMessagesLoading(true);
      setMessagesError("");
      const { data, error } = await supabase
        .from("messages")
        .select("id, sender_id, receiver_id, content, created_at")
        .or(`and(sender_id.eq.${userId},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${userId})`)
        .order("created_at", { ascending: true });
      if (cancelled) return;
      if (error) {
        setMessagesError(error.message);
      } else {
        setMessages(data || []);
        if (data?.length) {
          setMessageSummaries((current) => data.reduce(mergeMessage, current));
          markConversationRead(otherUserId, data[data.length - 1].created_at);
        }
      }
      setMessagesLoading(false);
    }

    loadMessages();

    const channel = supabase
      .channel(`messages-${userId}-${otherUserId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const message = payload.new;
          const belongsToChat =
            (message.sender_id === userId && message.receiver_id === otherUserId) ||
            (message.sender_id === otherUserId && message.receiver_id === userId);
          if (!belongsToChat) return;
          setMessages((current) => {
            if (current.some((item) => item.id === message.id)) return current;
            return [...current, message].sort(
              (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
            );
          });
          setMessageSummaries((current) => mergeMessage(current, message));
          if (message.sender_id === otherUserId) {
            markConversationRead(otherUserId, message.created_at);
          }
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [userId, activeChat?.id, isAdmin, markConversationRead]);

  async function sendMessage(event) {
    event.preventDefault();
    const content = messageDraft.trim();
    if (!content || !userId || !activeChat?.id || messageSending) return;
    if (content.length > 4000) {
      setMessagesError("Messages must be 4,000 characters or fewer.");
      return;
    }
    setMessageSending(true);
    setMessagesError("");
    try {
      const { data, error } = await supabase
        .from("messages")
        .insert({ sender_id: userId, receiver_id: activeChat.id, content })
        .select("id, sender_id, receiver_id, content, created_at")
        .single();
      if (error) throw error;
      setMessageDraft("");
      setMessages((current) => {
        if (current.some((item) => item.id === data.id)) return current;
        return [...current, data].sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      });
      setMessageSummaries((current) => mergeMessage(current, data));
      markConversationRead(activeChat.id, data.created_at);
    } catch (error) {
      setMessagesError(error.message || "Unable to send message.");
    } finally {
      setMessageSending(false);
    }
  }

  const connectedStudents = useMemo(() => {
    if (!userId) return [];
    const ids = new Set(
      connectionRequests
        .filter((r) => r.status === "accepted" && (r.sender_id === userId || r.receiver_id === userId))
        .map((r) => (r.sender_id === userId ? r.receiver_id : r.sender_id))
    );

    const byPeer = new Map();
    for (const msg of messageSummaries) {
      const peerId = msg.sender_id === userId ? msg.receiver_id : msg.sender_id;
      if (!ids.has(peerId)) continue;
      const msgMs = new Date(msg.created_at).getTime();
      const entry = byPeer.get(peerId) || { latest: null, latestMs: -Infinity, unread: 0 };
      if (msgMs >= entry.latestMs) {
        entry.latest = msg;
        entry.latestMs = msgMs;
      }
      const readMs = lastReadByPeer[peerId] ? new Date(lastReadByPeer[peerId]).getTime() : 0;
      if (msg.sender_id === peerId && msg.receiver_id === userId && msgMs > readMs && activeChat?.id !== peerId) {
        entry.unread += 1;
      }
      byPeer.set(peerId, entry);
    }

    return students
      .filter((student) => ids.has(student.id))
      .map((student) => {
        const meta = byPeer.get(student.id);
        const latest = meta?.latest;
        return {
          ...student,
          last_message_preview: latest
            ? `${latest.sender_id === userId ? "You: " : ""}${latest.content || ""}`
            : "",
          last_message_at: latest?.created_at || null,
          unread_count: meta?.unread || 0,
        };
      })
      .sort((a, b) => {
        const tA = a.last_message_at ? new Date(a.last_message_at).getTime() : 0;
        const tB = b.last_message_at ? new Date(b.last_message_at).getTime() : 0;
        return tB - tA;
      });
  }, [students, connectionRequests, messageSummaries, lastReadByPeer, activeChat?.id, userId]);

  const totalUnreadMessages = useMemo(
    () => connectedStudents.reduce((sum, s) => sum + (Number(s.unread_count) || 0), 0),
    [connectedStudents]
  );

  const selectChat = useCallback(
    (student) => {
      setActiveChat(student);
      markConversationRead(student?.id);
      setMessageDraft("");
      setMessagesError("");
    },
    [markConversationRead]
  );

  return {
    activeChat,
    setActiveChat,
    selectChat,
    messages,
    messagesLoading,
    messagesError,
    messageDraft,
    setMessageDraft,
    messageSending,
    sendMessage,
    connectedStudents,
    totalUnreadMessages,
  };
}
