import { useEffect, useMemo, useState } from "react";
import indianInstitutions from "./data/indianInstitutions.json";
import { supabase } from "./supabase";
import Auth from "./Auth";
import "./App.css";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "discover", label: "Discover Students", icon: "◎" },
  { id: "projects", label: "Projects", icon: "▤" },
  { id: "connections", label: "Connections", icon: "♧" },
  { id: "messages", label: "Messages", icon: "✉" },
];

const SKILL_OPTIONS = [
  "React",
  "JavaScript",
  "Python",
  "Java",
  "C++",
  "UI/UX Design",
  "Figma",
  "Machine Learning",
  "AI",
  "Web Development",
  "App Development",
  "Data Science",
  "Cloud Computing",
  "Cybersecurity",
  "SQL",
  "Node.js",
  "Communication",
  "Leadership",
  "Research",
];

const INTEREST_OPTIONS = [
  "Web Development",
  "AI & Machine Learning",
  "Startups",
  "Hackathons",
  "Open Source",
  "UI/UX Design",
  "Competitive Programming",
  "Research",
  "Mobile Apps",
  "Cloud Computing",
  "Cybersecurity",
  "Robotics",
  "Entrepreneurship",
  "Data Science",
];

const EMPTY_PROFILE = {
  name: "",
  college: "",
  branch: "",
  year: "",
  skills: [],
  interests: [],
  availability: "Flexible",
};

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f7f8fc",
    color: "#20243a",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  sidebar: {
    width: 240,
    minWidth: 240,
    background: "#fff",
    borderRight: "1px solid #e9eaf2",
    padding: 24,
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: 24,
  },
  main: {
    flex: 1,
    minWidth: 0,
    padding: 32,
  },
  card: {
    background: "#fff",
    border: "1px solid #e8eaf2",
    borderRadius: 16,
    padding: 20,
    boxSizing: "border-box",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 10,
    border: "1px solid #dfe2ec",
    fontSize: 14,
    boxSizing: "border-box",
    background: "#fff",
    color: "#20243a",
  },
  primary: {
    background: "#c8f169",
    color: "#35452a",
    border: 0,
    borderRadius: 10,
    padding: "11px 16px",
    fontWeight: 650,
    cursor: "pointer",
  },
  secondary: {
    background: "#f0f5e8",
    color: "#35452a",
    border: "1px solid #dce8cd",
    borderRadius: 10,
    padding: "10px 14px",
    fontWeight: 600,
    cursor: "pointer",
  },
  muted: {
    color: "#777e91",
    fontSize: 13,
    lineHeight: 1.6,
  },
};

// FIX: every Button defaults to type="button" so it can never submit a form
// by accident. Pass type="submit" explicitly where a real submit is wanted.
function Button({
  children,
  variant = "primary",
  type = "button",
  style = {},
  ...props
}) {
  return (
    <button
      type={type}
      {...props}
      style={{
        ...(variant === "secondary"
          ? styles.secondary
          : styles.primary),
        ...style,
      }}
    >
      {children}
    </button>
  );
}

function Field({ label, children }) {
  return (
    <label
      style={{
        display: "grid",
        gap: 8,
        minWidth: 0,
      }}
    >
      <span style={{ fontSize: 13, fontWeight: 650 }}>
        {label}
      </span>
      {children}
    </label>
  );
}

function Tag({ children }) {
  return (
    <span
      style={{
        display: "inline-block",
        background: "#f0f5e8",
        color: "#35452a",
        border: "1px solid #dce8cd",
        borderRadius: 20,
        padding: "5px 10px",
        fontSize: 12,
        fontWeight: 600,
      }}
    >
      {children}
    </span>
  );
}

function EmptyState({ title, description }) {
  return (
    <div
      style={{
        ...styles.card,
        textAlign: "center",
        padding: "40px 24px",
      }}
    >
      <div style={{ fontSize: 34, marginBottom: 12 }}>
      </div>
      <h3 style={{ margin: "0 0 8px" }}>{title}</h3>
      <p style={{ ...styles.muted, maxWidth: 440, margin: "0 auto" }}>
        {description}
      </p>
    </div>
  );
}

function StudentCard({
  student,
  currentUserId,
  connectionRequests,
  connectionActionLoading,
  onConnect,
  onViewProfile,
  onMessage,
}) {
  const connection = connectionRequests.find(
    (request) =>
      (request.sender_id === currentUserId &&
        request.receiver_id === student.id) ||
      (request.sender_id === student.id &&
        request.receiver_id === currentUserId)
  );

  const status = !connection
    ? "none"
    : connection.status === "accepted"
      ? "connected"
      : connection.status === "pending"
        ? connection.sender_id === currentUserId
          ? "sent"
          : "received"
        : "declined";

  const initials = (student.name || "Student")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <article
      style={{
        ...styles.card,
        display: "flex",
        flexDirection: "column",
        gap: 14,
        minWidth: 0,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div
          style={{
            width: 48,
            height: 48,
            minWidth: 48,
            borderRadius: 15,
            display: "grid",
            placeItems: "center",
            background: "#ece9ff",
            color: "#5141a5",
            fontWeight: 750,
          }}
        >
          {initials}
        </div>

        <div style={{ minWidth: 0 }}>
          <h3 style={{ margin: "0 0 4px", overflowWrap: "anywhere" }}>
            {student.name || "Student"}
          </h3>
          
        <p style={{ ...styles.muted, margin: 0 }}>
          {student.branch || "Branch not specified"}
          {student.year ? ` · Year ${student.year}` : ""}
        </p>

        </div>
      </div>

      <div>
        <strong style={{ fontSize: 13 }}>College</strong>
        <p style={{ ...styles.muted, margin: "5px 0 0" }}>
          {student.college || "Not specified"}
        </p>
      </div>

      <div>
        <strong style={{ fontSize: 13 }}>Skills</strong>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            marginTop: 8,
          }}
        >
          {student.skills?.length ? (
            student.skills.slice(0, 5).map((skill) => (
              <Tag key={skill}>{skill}</Tag>
            ))
          ) : (
            <span style={styles.muted}>No skills added yet</span>
          )}
        </div>
      </div>

      <div>
        <strong style={{ fontSize: 13 }}>Interests</strong>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            marginTop: 8,
          }}
        >
          {student.interests?.length ? (
            student.interests.slice(0, 4).map((interest) => (
              <Tag key={interest}>{interest}</Tag>
            ))
          ) : (
            <span style={styles.muted}>No interests added yet</span>
          )}
        </div>
      </div>

      <p style={{ ...styles.muted, margin: 0 }}>
        Availability: {student.availability || "Flexible"}
      </p>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 8,
          marginTop: "auto",
        }}
      >
        <Button
          variant="secondary"
          onClick={() => onViewProfile(student)}
        >
          View profile
        </Button>

        {status === "none" && (
          <Button
            disabled={connectionActionLoading === student.id}
            onClick={() => onConnect(student.id)}
          >
            {connectionActionLoading === student.id
              ? "Sending..."
              : "Connect"}
          </Button>
        )}

        {status === "sent" && (
          <Button variant="secondary" disabled>
            Request pending
          </Button>
        )}

        {status === "received" && (
          <Button variant="secondary" disabled>
            Incoming request
          </Button>
        )}

        {status === "connected" && (
          <Button
            variant="secondary"
            onClick={() => onMessage(student)}
          >
            Message
          </Button>
        )}

        {status === "declined" && (
          <Button variant="secondary" disabled>
            Request declined
          </Button>
        )}
      </div>
    </article>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [verification, setVerification] = useState(null);
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [profileExists, setProfileExists] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [activeSection, setActiveSection] = useState("overview");
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState("");

  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All branches");
  const [yearFilter, setYearFilter] = useState("All years");

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profileStep, setProfileStep] = useState(1);
  const [toast, setToast] = useState("");

  const [connectionRequests, setConnectionRequests] = useState([]);
  const [connectionsLoading, setConnectionsLoading] = useState(false);
  const [connectionActionLoading, setConnectionActionLoading] = useState("");

  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageDraft, setMessageDraft] = useState("");
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messageSending, setMessageSending] = useState(false);
  const [messagesError, setMessagesError] = useState("");

  // Authentication
  useEffect(() => {
    let mounted = true;

    async function initializeSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        console.error("Session loading failed:", error.message);
      }

      setSession(data?.session ?? null);
      setSessionLoading(false);
    }

    initializeSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      setSessionLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Load the signed-in user's verification status and admin role.
  useEffect(() => {
    if (!session?.user?.id) {
      setVerification(null);
      setVerificationLoading(false);
      setIsAdmin(false);
      return;
    }

    let cancelled = false;

    async function loadVerification() {
      setVerificationLoading(true);
      setVerification(null);

      const admin =
        session.user.app_metadata?.role === "admin";

      setIsAdmin(admin);

      const { data, error } = await supabase
        .from("student_verifications")
        .select("*")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (cancelled) return;

      if (error) {
        console.error("Verification loading failed:", error.message);
        setToast(`Couldn't load verification: ${error.message}`);
      } else {
        setVerification(data || null);
      }

      setVerificationLoading(false);
    }

    loadVerification();

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, session?.user?.app_metadata?.role]);

  // Load the signed-in user's profile.
  useEffect(() => {
    if (!session?.user?.id) {
      setProfile(EMPTY_PROFILE);
      setProfileExists(false);
      setProfileLoading(false);
      return;
    }

    let cancelled = false;

    async function loadProfile() {
      setProfileLoading(true);

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .maybeSingle();

      if (cancelled) return;

      if (error) {
        console.error("Profile loading failed:", error.message);
        setToast(`Couldn't load profile: ${error.message}`);
      } else if (data) {
        setProfile({
          name: data.name || "",
          college: data.college || "",
          branch: data.branch || "",
          year: data.year == null ? "" : String(data.year),
          skills: Array.isArray(data.skills) ? data.skills : [],
          interests: Array.isArray(data.interests) ? data.interests : [],
          availability: data.availability || "Flexible",
        });
        setProfileExists(true);
      } else {
        setProfile(EMPTY_PROFILE);
        setProfileExists(false);
        setShowProfileForm(true);
      }

      setProfileLoading(false);
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id]);

  // Load discoverable profiles.
  // Load discoverable profiles only for approved students and admins.
  useEffect(() => {
    if (!session?.user?.id) {
      setStudents([]);
      setStudentsLoading(false);
      return;
    }

    if (verificationLoading) return;

    if (!isAdmin && verification?.status !== "approved") {
      setStudents([]);
      setStudentsLoading(false);
      return;
    }

    let cancelled = false;

    async function loadStudents() {
      setStudentsLoading(true);
      setStudentsError("");

      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id, name, college, branch, year, skills, interests, availability"
        )
        .order("name", { ascending: true });

      if (cancelled) return;

      if (error) {
        console.error("Student loading failed:", error.message);
        setStudentsError(error.message);
        setStudents([]);
      } else {
        setStudents(data || []);
      }

      setStudentsLoading(false);
    }

    loadStudents();

    return () => {
      cancelled = true;
    };
  }, [
    session?.user?.id,
    verificationLoading,
    verification?.status,
    isAdmin,
  ]);
  // Load incoming and outgoing connection requests.

  // Load connection requests only for approved students and admins.
  useEffect(() => {
    if (!session?.user?.id) {
      setConnectionRequests([]);
      setConnectionsLoading(false);
      return;
    }

    if (verificationLoading) return;

    if (!isAdmin && verification?.status !== "approved") {
      setConnectionRequests([]);
      setConnectionsLoading(false);
      return;
    }

    let cancelled = false;

    async function loadRequests() {
      setConnectionsLoading(true);

      const { data, error } = await supabase
        .from("connection_requests")
        .select("*")
        .or(
          `sender_id.eq.${session.user.id},receiver_id.eq.${session.user.id}`
        )
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (error) {
        console.error("Connection request loading failed:", error.message);
        setToast(`Couldn't load connection requests: ${error.message}`);
      } else {
        setConnectionRequests(data || []);
      }

      setConnectionsLoading(false);
    }

    loadRequests();

    return () => {
      cancelled = true;
    };
  }, [
    session?.user?.id,
    verificationLoading,
    verification?.status,
    isAdmin,
  ]);


  // Auto-dismiss notifications.
  useEffect(() => {
    if (!toast) return undefined;

    const timer = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Save or update the user's profile.
  async function saveProfile(event) {
    event?.preventDefault();

    // FIX: saving is only allowed from the final step (Interests). Anything
    // else that triggers a submit (Enter key in a field, a stray submit
    // button) is ignored instead of saving and closing the form.
    if (profileStep !== 3) return;

    // FIX: ignore a second call while a save is already in flight.
    if (saving) return;

    if (!session?.user?.id) {
      setToast("Please sign in first.");
      return;
    }

    if (!profile.name.trim()) {
      setToast("Please enter your name.");
      return;
    }

    setSaving(true);

    const payload = {
      id: session.user.id,
      name: profile.name.trim(),
      college: profile.college.trim(),
      branch: profile.branch.trim(),
      year: profile.year || null,
      skills: profile.skills,
      interests: profile.interests,
      availability: profile.availability || "Flexible",
    };

    try {
      const { data, error } = await supabase
        .from("profiles")
        .upsert(payload, { onConflict: "id" })
        .select()
        .single();

      if (error) throw error;

      setProfile({
        name: data.name || "",
        college: data.college || "",
        branch: data.branch || "",
        year: data.year == null ? "" : String(data.year),
        skills: Array.isArray(data.skills) ? data.skills : [],
        interests: Array.isArray(data.interests) ? data.interests : [],
        availability: data.availability || "Flexible",
      });

      setProfileExists(true);
      setShowProfileForm(false);
      setProfileStep(1);
      setToast("Profile saved successfully!");

      const { data: refreshed, error: refreshError } = await supabase
        .from("profiles")
        .select(
          "id, name, college, branch, year, skills, interests, availability"
        )
        .order("name", { ascending: true });

      if (!refreshError) setStudents(refreshed || []);
    } catch (error) {
      console.error("Profile save failed:", error);
      setToast(`Couldn't save profile: ${error.message}`);
    } finally {
      setSaving(false);
    }
  }

  // Send a connection request.
  async function sendConnectionRequest(receiverId) {
    if (!session?.user?.id || !receiverId) return;

    if (verificationLoading) {
      setToast("Please wait while your verification status loads.");
      return;
    }

    if (!isAdmin && verification?.status !== "approved") {
      setToast("Only verified students can send connection requests.");
      return;
    }

    const existing = connectionRequests.find(
      (request) =>
        (request.sender_id === session.user.id &&
          request.receiver_id === receiverId) ||
        (request.sender_id === receiverId &&
          request.receiver_id === session.user.id)
    );

    if (existing) {
      if (existing.status === "accepted") {
        setToast("You're already connected.");
      } else if (existing.status === "pending") {
        setToast("A connection request already exists.");
      } else {
        setToast("A previous request exists between these students.");
      }
      return;
    }

    setConnectionActionLoading(receiverId);

    try {
      const { data, error } = await supabase
        .from("connection_requests")
        .insert({
          sender_id: session.user.id,
          receiver_id: receiverId,
          status: "pending",
        })
        .select()
        .single();

      if (error) throw error;

      setConnectionRequests((current) => [data, ...current]);
      setToast("Connection request sent!");
    } catch (error) {
      console.error("Sending request failed:", error);
      setToast(`Couldn't send request: ${error.message}`);
    } finally {
      setConnectionActionLoading("");
    }
  }

  // Accept or reject an incoming request.
  
  // Accept or reject an incoming request.
  async function respondToConnectionRequest(requestId, status) {
    if (verificationLoading) {
      setToast("Please wait while your verification status loads.");
      return;
    }

    if (!isAdmin && verification?.status !== "approved") {
      setToast("Only verified students can manage connection requests.");
      return;
    }

    if (!session?.user?.id || !["accepted", "rejected"].includes(status)) {
      return;
    }

    const request = connectionRequests.find(
      (item) => item.id === requestId
    );

    if (
      !request ||
      request.receiver_id !== session.user.id ||
      request.status !== "pending"
    ) {
      setToast("This request cannot be updated.");
      return;
    }

    setConnectionActionLoading(requestId);

    try {
      const { data, error } = await supabase
        .from("connection_requests")
        .update({ status })
        .eq("id", requestId)
        .eq("receiver_id", session.user.id)
        .eq("status", "pending")
        .select()
        .single();

      if (error) throw error;

      setConnectionRequests((current) =>
        current.map((item) => (item.id === requestId ? data : item))
      );

      setToast(
        status === "accepted"
          ? "Connection accepted!"
          : "Connection request rejected."
      );
    } catch (error) {
      console.error("Updating request failed:", error);
      setToast(`Couldn't update request: ${error.message}`);
    } finally {
      setConnectionActionLoading("");
    }
  }
  // Part 3 continues here: messaging effects and the page JSX.

  // Load messages for the selected conversation.
  
  // Load messages only for approved students and admins.
  useEffect(() => {
    if (
      !session?.user?.id ||
      !activeChat?.id ||
      verificationLoading ||
      (!isAdmin && verification?.status !== "approved")
    ) {
      setMessages([]);
      setMessagesError("");
      setMessagesLoading(false);
      return undefined;
    }

    const userId = session.user.id;
    const otherUserId = activeChat.id;
    let cancelled = false;

    async function loadMessages() {
      setMessagesLoading(true);
      setMessagesError("");

      const { data, error } = await supabase
        .from("messages")
        .select("id, sender_id, receiver_id, content, created_at")
        .or(
          `and(sender_id.eq.${userId},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${userId})`
        )
        .order("created_at", { ascending: true });

      if (cancelled) return;

      if (error) {
        setMessagesError(error.message);
      } else {
        setMessages(data || []);
      }

      setMessagesLoading(false);
    }

    loadMessages();

    const channel = supabase
      .channel(`messages-${userId}-${otherUserId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const message = payload.new;

          const belongsToChat =
            (message.sender_id === userId &&
              message.receiver_id === otherUserId) ||
            (message.sender_id === otherUserId &&
              message.receiver_id === userId);

          if (!belongsToChat) return;

          setMessages((current) => {
            if (current.some((item) => item.id === message.id)) {
              return current;
            }

            return [...current, message].sort(
              (a, b) =>
                new Date(a.created_at).getTime() -
                new Date(b.created_at).getTime()
            );
          });
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [
    session?.user?.id,
    activeChat?.id,
    verificationLoading,
    verification?.status,
    isAdmin,
  ]);


  async function sendMessage(event) {
    event.preventDefault();

    if (verificationLoading) {
      setMessagesError("Please wait while your verification status loads.");
    return;
    }

  if (!isAdmin && verification?.status !== "approved") {
    setMessagesError("Only verified students can send messages.");
    return;
  }

    const content = messageDraft.trim();

    if (
      !content ||
      !session?.user?.id ||
      !activeChat?.id ||
      messageSending
    ) {
      return;
    }

    if (content.length > 4000) {
      setMessagesError("Messages must be 4,000 characters or fewer.");
      return;
    }

    setMessageSending(true);
    setMessagesError("");

    try {
      const { data, error } = await supabase
        .from("messages")
        .insert({
          sender_id: session.user.id,
          receiver_id: activeChat.id,
          content,
        })
        .select("id, sender_id, receiver_id, content, created_at")
        .single();

      if (error) throw error;

      setMessageDraft("");

      setMessages((current) => {
        if (current.some((item) => item.id === data.id)) {
          return current;
        }

        return [...current, data].sort(
          (a, b) =>
            new Date(a.created_at).getTime() -
            new Date(b.created_at).getTime()
        );
      });
    } catch (error) {
      setMessagesError(error.message || "Unable to send message.");
    } finally {
      setMessageSending(false);
    }
  }

  function openChat(student) {
  if (verificationLoading) {
    setToast("Please wait while your verification status loads.");
    return;
  }

  if (!isAdmin && verification?.status !== "approved") {
    setToast("Please get your student verification approved first.");
    return;
  }

  setActiveChat(student);
  setActiveSection("messages");
  setSelectedStudent(null);
  setMessageDraft("");
  setMessagesError("");
}

  function navigateTo(section) {
  const restrictedSections = [
    "discover",
    "projects",
    "connections",
    "messages",
  ];

  if (restrictedSections.includes(section)) {
    if (verificationLoading) {
      setToast("Please wait while your verification status loads.");
      return;
    }

    if (!isAdmin && verification?.status !== "approved") {
      setToast("Please get your student verification approved first.");
      return;
    }
  }

  setActiveSection(section);
  setSelectedStudent(null);
}

  const pageTitle =
    NAV_ITEMS.find((item) => item.id === activeSection)?.label ||
    "Overview";

  if (sessionLoading) {
    return (
      <div
        style={{
          ...styles.page,
          display: "grid",
          placeItems: "center",
          padding: 24,
        }}
      >
        <div style={styles.card}>Loading SkillSync...</div>
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <div style={styles.page}>
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          alignItems: "stretch",
        }}
      >
        <aside style={styles.sidebar}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 22,
              fontWeight: 850,
            }}
          >
            <span
              style={{
                display: "grid",
                placeItems: "center",
                width: 38,
                height: 38,
                borderRadius: 12,
                background: "#c8f169",
                color: "#35452a",
              }}
            >
              S
            </span>
            SkillSync
          </div>

          <div>
            <p style={styles.muted}>WORKSPACE</p>

            <nav style={{ display: "grid", gap: 6 }}>
              {NAV_ITEMS.map((item) => {
                const active = activeSection === item.id;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      width: "100%",
                      padding: "12px 14px",
                      textAlign: "left",
                      border: 0,
                      borderRadius: 10,
                      cursor: "pointer",
                      fontSize: 14,
                      fontWeight: active ? 700 : 500,
                      background: active ? "#f0f5e8" : "transparent",
                      color: active ? "#35452a" : "#777e91",
                    }}
                  >
                    <span>{item.icon}</span>
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div
            style={{
              ...styles.card,
              marginTop: "auto",
              padding: 14,
            }}
          >
            <div style={{ fontWeight: 700 }}>
              {profile.name || session.user.email || "Student"}
            </div>
            <p style={{ ...styles.muted, margin: "5px 0 12px" }}>
              {profile.branch || "Complete your profile"}
            </p>
            <Button
              variant="secondary"
              style={{ width: "100%" }}
              onClick={signOut}
            >
              Sign out
            </Button>
          </div>
        </aside>

        <main style={styles.main}>
          <header
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
              marginBottom: 28,
            }}
          >
            <div>
              <h1 style={{ margin: 0, fontSize: 28 }}>{pageTitle}</h1>
              <p style={{ ...styles.muted, margin: "6px 0 0" }}>
                Find collaborators. Share skills. Build together.
              </p>
            </div>

            <Button
              variant="secondary"
              onClick={() => {
                setProfileStep(1);
                setShowProfileForm(true);
              }}
            >
              Edit profile
            </Button>
          </header>

          {profileLoading && (
            <div style={{ ...styles.card, marginBottom: 20 }}>
              Loading your profile...
            </div>
          )}

          {activeSection === "overview" && (
            <section style={{ display: "grid", gap: 24 }}>
              <div
                style={{
                  ...styles.card,
                  background: "#f0f5e8",
                  padding: 28,
                }}
              >
                <p style={{ ...styles.muted, marginTop: 0 }}>
                  YOUR COMMUNITY STARTS HERE
                </p>
                <h2 style={{ fontSize: 26, margin: "8px 0" }}>
                  Welcome, {profile.name || "student"}!
                </h2>
                <p style={{ ...styles.muted, marginBottom: 20 }}>
                  Discover students with complementary skills and turn
                  your ideas into projects.
                </p>
                <Button onClick={() => navigateTo("discover")}>
                  Discover students
                </Button>
              </div>

              <div>
                <h2>Suggested collaborators</h2>

                {studentsLoading ? (
                  <div style={styles.card}>Loading students...</div>
                ) : studentsError ? (
                  <EmptyState
                    title="Couldn't load students"
                    description={studentsError}
                  />
                ) : students.filter(
                    (student) => student.id !== session.user.id
                  ).length === 0 ? (
                  <EmptyState
                    title="You're among the first!"
                    description="Other students will appear here when they create profiles."
                  />
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(min(100%, 250px), 1fr))",
                      gap: 16,
                    }}
                  >
                    {students
                      .filter(
                        (student) => student.id !== session.user.id
                      )
                      .slice(0, 3)
                      .map((student) => (
                        <StudentCard
                          key={student.id}
                          student={student}
                          currentUserId={session.user.id}
                          connectionRequests={connectionRequests}
                          connectionActionLoading={connectionActionLoading}
                          onConnect={sendConnectionRequest}
                          onViewProfile={setSelectedStudent}
                          onMessage={openChat}
                        />
                      ))}
                  </div>
                )}
              </div>

              <div style={styles.card}>
                <h3 style={{ marginTop: 0 }}>Your network</h3>
                <p style={styles.muted}>
                  {connectedStudents.length} connected student
                  {connectedStudents.length === 1 ? "" : "s"}
                </p>
                <Button
                  variant="secondary"
                  onClick={() => navigateTo("connections")}
                >
                  View connections
                </Button>
              </div>
            </section>
          )}

          {activeSection === "discover" && (
            <section style={{ display: "grid", gap: 20 }}>
              <div style={styles.card}>
                <h2 style={{ marginTop: 0 }}>Find your people</h2>
                <p style={styles.muted}>
                  Search by name, college, branch, skills, or interests.
                </p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: 12,
                    marginTop: 16,
                  }}
                >
                  <Field label="Search students">
                    <input
                      style={styles.input}
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="e.g. Python, design..."
                    />
                  </Field>

                  <Field label="Branch">
                    <select
                      style={styles.input}
                      value={branchFilter}
                      onChange={(event) =>
                        setBranchFilter(event.target.value)
                      }
                    >
                      <option>All branches</option>
                      {branches.map((branch) => (
                        <option key={branch} value={branch}>
                          {branch}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="Academic year">
                    <select
                      style={styles.input}
                      value={yearFilter}
                      onChange={(event) =>
                        setYearFilter(event.target.value)
                      }
                    >
                      <option>All years</option>
                      {years.map((year) => (
                        <option key={year} value={year}>
                          Year {year}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              </div>

              {studentsLoading ? (
                <div style={styles.card}>Loading student profiles...</div>
              ) : studentsError ? (
                <EmptyState
                  title="Student discovery needs attention"
                  description={studentsError}
                />
              ) : filteredStudents.length === 0 ? (
                <EmptyState
                  title="No matching students"
                  description="Try changing your search or filters."
                />
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(min(100%, 250px), 1fr))",
                    gap: 16,
                  }}
                >
                  {filteredStudents.map((student) => (
                    <StudentCard
                      key={student.id}
                      student={student}
                      currentUserId={session.user.id}
                      connectionRequests={connectionRequests}
                      connectionActionLoading={connectionActionLoading}
                      onConnect={sendConnectionRequest}
                      onViewProfile={setSelectedStudent}
                      onMessage={openChat}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {activeSection === "projects" && (
            <section style={{ display: "grid", gap: 20 }}>
              <div style={styles.card}>
                <h2 style={{ marginTop: 0 }}>Build something together</h2>
                <p style={styles.muted}>
                  Find collaborators through student profiles, then use
                  messaging to discuss project ideas.
                </p>
                <Button onClick={() => navigateTo("discover")}>
                  Find collaborators
                </Button>
              </div>

              <div style={styles.card}>
                <h3 style={{ marginTop: 0 }}>Your skills</h3>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                  }}
                >
                  {profile.skills.length ? (
                    profile.skills.map((skill) => (
                      <Tag key={skill}>{skill}</Tag>
                    ))
                  ) : (
                    <p style={styles.muted}>
                      Add skills to your profile to help collaborators
                      find you.
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}

          {activeSection === "connections" && (
            <section style={{ display: "grid", gap: 24 }}>
              <div>
                <h2>Incoming requests</h2>

                {connectionsLoading ? (
                  <div style={styles.card}>Loading requests...</div>
                ) : connectionRequests.filter(
                    (request) =>
                      request.receiver_id === session.user.id &&
                      request.status === "pending"
                  ).length === 0 ? (
                  <EmptyState
                    title="No pending requests"
                    description="New connection requests will appear here."
                  />
                ) : (
                  <div style={{ display: "grid", gap: 12 }}>
                    {connectionRequests
                      .filter(
                        (request) =>
                          request.receiver_id === session.user.id &&
                          request.status === "pending"
                      )
                      .map((request) => {
                        const sender = students.find(
                          (student) => student.id === request.sender_id
                        );

                        return (
                          <div
                            key={request.id}
                            style={{
                              ...styles.card,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 12,
                              flexWrap: "wrap",
                            }}
                          >
                            <div>
                              <strong>{sender?.name || "Student"}</strong>
                              <p style={{ ...styles.muted, margin: "5px 0 0" }}>
                                {sender?.branch || "Branch not specified"}
                              </p>
                            </div>

                            <div style={{ display: "flex", gap: 8 }}>
                              <Button
                                disabled={
                                  connectionActionLoading === request.id
                                }
                                onClick={() =>
                                  respondToConnectionRequest(
                                    request.id,
                                    "accepted"
                                  )
                                }
                              >
                                Accept
                              </Button>
                              <Button
                                variant="secondary"
                                disabled={
                                  connectionActionLoading === request.id
                                }
                                onClick={() =>
                                  respondToConnectionRequest(
                                    request.id,
                                    "rejected"
                                  )
                                }
                              >
                                Reject
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              <div>
                <h2>Sent requests</h2>
                {connectionRequests.filter(
                  (request) =>
                    request.sender_id === session.user.id &&
                    request.status === "pending"
                ).length === 0 ? (
                  <p style={styles.muted}>You have no pending sent requests.</p>
                ) : (
                  <div style={{ display: "grid", gap: 12 }}>
                    {connectionRequests
                      .filter(
                        (request) =>
                          request.sender_id === session.user.id &&
                          request.status === "pending"
                      )
                      .map((request) => {
                        const recipient = students.find(
                          (student) => student.id === request.receiver_id
                        );

                        return (
                          <div key={request.id} style={styles.card}>
                            <strong>{recipient?.name || "Student"}</strong>
                            <p style={styles.muted}>Request pending</p>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              <div>
                <h2>Accepted connections</h2>
                {connectedStudents.length === 0 ? (
                  <EmptyState
                    title="Your network starts here"
                    description="Discover students and connect with people who share your interests."
                  />
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(min(100%, 250px), 1fr))",
                      gap: 16,
                    }}
                  >
                    {connectedStudents.map((student) => (
                      <StudentCard
                        key={student.id}
                        student={student}
                        currentUserId={session.user.id}
                        connectionRequests={connectionRequests}
                        connectionActionLoading={connectionActionLoading}
                        onConnect={sendConnectionRequest}
                        onViewProfile={setSelectedStudent}
                        onMessage={openChat}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {activeSection === "messages" && (
            <section
              style={{
                ...styles.card,
                display: "grid",
                gridTemplateColumns: "minmax(180px, 0.8fr) minmax(0, 1.8fr)",
                gap: 20,
                minHeight: 520,
              }}
            >
              <div
                style={{
                  borderRight: "1px solid #e8eaf2",
                  paddingRight: 16,
                }}
              >
                <h3 style={{ marginTop: 0 }}>Chats</h3>

                {connectedStudents.length === 0 ? (
                  <p style={styles.muted}>
                    Accept a connection before starting a conversation.
                  </p>
                ) : (
                  <div style={{ display: "grid", gap: 8 }}>
                    {connectedStudents.map((student) => (
                      <button
                        key={student.id}
                        type="button"
                        onClick={() => openChat(student)}
                        style={{
                          border: 0,
                          borderRadius: 10,
                          padding: 12,
                          textAlign: "left",
                          cursor: "pointer",
                          background:
                            activeChat?.id === student.id
                              ? "#f0f5e8"
                              : "#fff",
                        }}
                      >
                        <strong>{student.name || "Student"}</strong>
                        <div style={styles.muted}>
                          {student.branch || "Student"}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
                {!activeChat ? (
                  <EmptyState
                    title="Select a conversation"
                    description="Choose one of your accepted connections to view messages."
                  />
                ) : (
                  <>
                    <h3 style={{ marginTop: 0 }}>
                      {activeChat.name || "Student"}
                    </h3>

                    <div
                      style={{
                        flex: 1,
                        minHeight: 280,
                        maxHeight: 440,
                        overflowY: "auto",
                        display: "flex",
                        flexDirection: "column",
                        gap: 10,
                        padding: 8,
                      }}
                    >
                      {messagesLoading && (
                        <p style={styles.muted}>Loading messages...</p>
                      )}

                      {messagesError && (
                        <p style={{ color: "#b42318", fontSize: 13 }}>
                          {messagesError}
                        </p>
                      )}

                      {!messagesLoading && messages.length === 0 && (
                        <p style={styles.muted}>
                          No messages yet. Say hello!
                        </p>
                      )}

                      {messages.map((message) => {
                        const ownMessage =
                          message.sender_id === session.user.id;

                        return (
                          <div
                            key={message.id}
                            style={{
                              alignSelf: ownMessage ? "flex-end" : "flex-start",
                              maxWidth: "80%",
                              background: ownMessage ? "#e8f5ce" : "#f2f3f8",
                              padding: "10px 14px",
                              borderRadius: 14,
                              overflowWrap: "anywhere",
                            }}
                          >
                            <div>{message.content}</div>
                            <div
                              style={{
                                ...styles.muted,
                                fontSize: 10,
                                marginTop: 5,
                              }}
                            >
                              {message.created_at
                                ? new Date(message.created_at).toLocaleString()
                                : ""}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <form
                      onSubmit={sendMessage}
                      style={{
                        display: "flex",
                        gap: 8,
                        marginTop: 16,
                      }}
                    >
                      <input
                        style={styles.input}
                        value={messageDraft}
                        onChange={(event) =>
                          setMessageDraft(event.target.value)
                        }
                        placeholder="Write a message..."
                        maxLength={4000}
                      />
                      <Button
                        type="submit"
                        disabled={
                          messageSending || !messageDraft.trim()
                        }
                      >
                        {messageSending ? "Sending..." : "Send"}
                      </Button>
                    </form>
                  </>
                )}
              </div>
            </section>
          )}

          {showProfileForm && (
            <div
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 1000,
                background: "rgba(20, 24, 40, 0.55)",
                display: "grid",
                placeItems: "center",
                padding: 16,
                overflowY: "auto",
              }}
            >
              <div
                style={{
                  ...styles.card,
                  width: "min(100%, 620px)",
                  maxHeight: "90vh",
                  overflowY: "auto",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div>
                    <h2 style={{ margin: 0 }}>Your profile</h2>
                    <p style={styles.muted}>
                      Step {profileStep} of 3
                    </p>
                  </div>

                  {profileExists && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setShowProfileForm(false);
                        setProfileStep(1);
                      }}
                    >
                      Close
                    </Button>
                  )}
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    margin: "16px 0 24px",
                  }}
                >
                  {[1, 2, 3].map((step) => (
                    <div
                      key={step}
                      style={{
                        height: 5,
                        flex: 1,
                        borderRadius: 10,
                        background:
                          step <= profileStep ? "#c8f169" : "#e8eaf2",
                      }}
                    />
                  ))}
                </div>

                
<form
  onSubmit={(event) => {
    event.preventDefault();
  }}
>

                  {profileStep === 1 && (
                    <div style={{ display: "grid", gap: 16 }}>
                      <h3>Academic details</h3>

                      <Field label="Full name">
                        <input
                          style={styles.input}
                          value={profile.name}
                          onChange={(event) =>
                            setProfile({
                              ...profile,
                              name: event.target.value,
                            })
                          }
                          placeholder="Your full name"
                          required
                        />
                      </Field>

                      <Field label="College or university">
  <input
    style={styles.input}
    list="skillsync-institutions"
    value={profile.college}
    onChange={(event) =>
      setProfile({
        ...profile,
        college: event.target.value,
      })
    }
    placeholder="Search your college or university"
    required
  />

  <datalist id="skillsync-institutions">
    {indianInstitutions.map((institution) => (
      <option
        key={`${institution.name}-${institution.city}`}
        value={institution.name}
      />
    ))}
  </datalist>
</Field>

                      <Field label="Branch or department">
                        <input
                          style={styles.input}
                          value={profile.branch}
                          onChange={(event) =>
                            setProfile({
                              ...profile,
                              branch: event.target.value,
                            })
                          }
                          placeholder="e.g. Computer Science"
                        />
                      </Field>

                      <Field label="Academic status">
  <select
    style={styles.input}
    value={profile.year}
    onChange={(event) =>
      setProfile({
        ...profile,
        year: event.target.value,
      })
    }
    required
  >
    <option value="">Select academic status</option>
    <option value="1">First year</option>
    <option value="2">Second year</option>
    <option value="3">Third year</option>
    <option value="4">Fourth year</option>
    <option value="Postgraduate">Postgraduate</option>
    <option value="Researcher">Researcher</option>
    <option value="Professor">Professor</option>
    <option value="Alumni">Alumni</option>
  </select>
</Field>

                      <Field label="Availability">
                        <select
                          style={styles.input}
                          value={profile.availability}
                          onChange={(event) =>
                            setProfile({
                              ...profile,
                              availability: event.target.value,
                            })
                          }
                        >
                          <option value="Flexible">Flexible</option>
                          <option value="Weekdays">Weekdays</option>
                          <option value="Weekends">Weekends</option>
                          <option value="Evenings">Evenings</option>
                        </select>
                      </Field>
                    </div>
                  )}

                  {profileStep === 2 && (
                    <div style={{ display: "grid", gap: 16 }}>
                      <h3>What can you do?</h3>
                      <p style={styles.muted}>
                        Select the skills you want other students to see.
                      </p>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fit, minmax(150px, 1fr))",
                          gap: 10,
                        }}
                      >
                        {SKILL_OPTIONS.map((skill) => {
                          const selected = profile.skills.includes(skill);

                          return (
                            <label
                              key={skill}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                padding: 10,
                                borderRadius: 10,
                                border: "1px solid #e8eaf2",
                                background: selected
                                  ? "#f0f5e8"
                                  : "#fff",
                                cursor: "pointer",
                                fontSize: 13,
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={() =>
                                  toggleArrayValue("skills", skill)
                                }
                              />
                              {skill}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {profileStep === 3 && (
                    <div style={{ display: "grid", gap: 16 }}>
                      <h3>What interests you?</h3>
                      <p style={styles.muted}>
                        Choose the topics and activities you enjoy.
                      </p>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fit, minmax(160px, 1fr))",
                          gap: 10,
                        }}
                      >
                        {INTEREST_OPTIONS.map((interest) => {
                          const selected =
                            profile.interests.includes(interest);

                          return (
                            <label
                              key={interest}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                padding: 10,
                                borderRadius: 10,
                                border: "1px solid #e8eaf2",
                                background: selected
                                  ? "#f0f5e8"
                                  : "#fff",
                                cursor: "pointer",
                                fontSize: 13,
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={selected}
                                onChange={() =>
                                  toggleArrayValue("interests", interest)
                                }
                              />
                              {interest}
                            </label>
                          );
                        })}
                      </div>

                      <div style={styles.card}>
                        <h4 style={{ marginTop: 0 }}>Profile summary</h4>
                        <p style={styles.muted}>
                          <strong>Name:</strong>{" "}
                          {profile.name || "Not provided"}
                        </p>
                        <p style={styles.muted}>
                          <strong>College:</strong>{" "}
                          {profile.college || "Not provided"}
                        </p>
                        <p style={styles.muted}>
                          <strong>Skills selected:</strong>{" "}
                          {profile.skills.length}
                        </p>
                        <p style={styles.muted}>
                          <strong>Interests selected:</strong>{" "}
                          {profile.interests.length}
                        </p>
                      </div>
                    </div>
                  )}

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 10,
                      marginTop: 28,
                      flexWrap: "wrap",
                    }}
                  >
                    <Button
                      key="profile-back"
                      type="button"
                      variant="secondary"
                      disabled={profileStep === 1 || saving}
                      onClick={() =>
                        setProfileStep((step) => Math.max(1, step - 1))
                      }
                    >
                      Back
                    </Button>

                    {/*
                      FIX (root cause): Continue and Save used to be two
                      <Button> elements in the same spot of a ternary, so
                      React reused ONE <button> DOM node and just flipped its
                      type from "button" to "submit" while the Step 2 click
                      was still being processed. The browser then submitted
                      the form. Distinct keys force React to create a
                      separate DOM node for each, so a Continue click can
                      never turn into a submit.
                    */}
                    {profileStep < 3 ? (
                      <Button
                        key="profile-continue"
                        type="button"
                        onClick={() => {
                          if (profileStep === 1 && !profile.name.trim()) {
                            setToast("Please enter your name.");
                            return;
                          }

                          setProfileStep((step) =>
                            Math.min(3, step + 1)
                          );
                        }}
                      >
                        Continue
                      </Button>
                    ) : (
                      
<Button
  key="profile-save"
  type="button"
  disabled={saving}
  onClick={() => saveProfile()}
>
  {saving ? "Saving..." : "Save profile"}
</Button>

                    )}
                  </div>
                </form>
              </div>
            </div>
          )}

          {selectedStudent && (
            <div
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 900,
                background: "rgba(20, 24, 40, 0.55)",
                display: "grid",
                placeItems: "center",
                padding: 16,
                overflowY: "auto",
              }}
              onClick={() => setSelectedStudent(null)}
            >
              <div
                style={{
                  ...styles.card,
                  width: "min(100%, 520px)",
                  maxHeight: "90vh",
                  overflowY: "auto",
                }}
                onClick={(event) => event.stopPropagation()}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <h2 style={{ marginTop: 0 }}>
                    Student profile
                  </h2>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setSelectedStudent(null)}
                  >
                    Close
                  </Button>
                </div>

                <h3>{selectedStudent.name || "Student"}</h3>

                <p style={styles.muted}>
                  {selectedStudent.college || "College not specified"}
                </p>

                <p style={styles.muted}>
                  {selectedStudent.branch || "Branch not specified"}
                  {selectedStudent.year
                    ? `Year ${selectedStudent.year}`
                    : ""}
                </p>

                <h4>Skills</h4>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                  }}
                >
                  {selectedStudent.skills?.length ? (
                    selectedStudent.skills.map((skill) => (
                      <Tag key={skill}>{skill}</Tag>
                    ))
                  ) : (
                    <p style={styles.muted}>No skills added yet.</p>
                  )}
                </div>

                <h4>Interests</h4>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                  }}
                >
                  {selectedStudent.interests?.length ? (
                    selectedStudent.interests.map((interest) => (
                      <Tag key={interest}>{interest}</Tag>
                    ))
                  ) : (
                    <p style={styles.muted}>No interests added yet.</p>
                  )}
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 10,
                    marginTop: 24,
                  }}
                >
                  {!connectionRequests.some(
                    (request) =>
                      request.status === "accepted" &&
                      ((request.sender_id === session.user.id &&
                        request.receiver_id === selectedStudent.id) ||
                        (request.sender_id === selectedStudent.id &&
                          request.receiver_id === session.user.id))
                  ) && (
                    <Button
                      onClick={() =>
                        sendConnectionRequest(selectedStudent.id)
                      }
                    >
                      Connect
                    </Button>
                  )}

                  {connectedStudents.some(
                    (student) => student.id === selectedStudent.id
                  ) && (
                    <Button
                      onClick={() => openChat(selectedStudent)}
                    >
                      Message
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {toast && (
            <div
              role="status"
              style={{
                position: "fixed",
                right: 24,
                bottom: 24,
                zIndex: 2000,
                maxWidth: "min(420px, calc(100vw - 48px))",
                background: "#20243a",
                color: "#fff",
                padding: "14px 18px",
                borderRadius: 12,
                boxShadow: "0 8px 30px rgba(0,0,0,0.18)",
                fontSize: 14,
              }}
            >
              {toast}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
