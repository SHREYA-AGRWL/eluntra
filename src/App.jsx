import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ProjectsHub from "./components/ProjectsHub";
import ShowcaseHub from "./components/ShowcaseHub";
import EventsHub from "./components/EventsHub";
import AdminDashboard from "./components/AdminDashboard";
import indianInstitutions from "./data/indianInstitutions.json";
import { supabase } from "./supabase";
import Auth from "./Auth";
import { Avatar, BrandLogo } from "./components/BrandLogo";
import {
  ArrowRightIcon,
  CloseIcon,
  CalendarIcon,
  CompassIcon,
  EditIcon,
  FolderIcon,
  GraduationCapIcon,
  HomeIcon,
  LockIcon,
  LogOutIcon,
  MenuIcon,
  MessageIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
} from "./components/Icons";
import MessagesView from "./components/MessagesView";
import ProfileWizardModal from "./components/ProfileWizardModal";
import StudentCard, { formatAcademicStatus } from "./components/StudentCard";
import OverviewHero from "./components/OverviewHero";
import StudentProfileModal from "./components/StudentProfileModal";
import {
  EmptyState,
  StudentSkeletonGrid,
  VerificationBanner,
} from "./components/UiStates";
import "./App.css";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", shortLabel: "Home", icon: HomeIcon },
  {
    id: "discover",
    label: "Discover Students",
    shortLabel: "Discover",
    icon: CompassIcon,
    restricted: true,
  },
  {
    id: "projects",
    label: "Projects",
    shortLabel: "Projects",
    icon: FolderIcon,
    restricted: true,
  },
  {
    id: "showcase",
    label: "Showcase",
    shortLabel: "Showcase",
    icon: SparklesIcon,
    restricted: true,
  },
  {
    id: "events",
    label: "Hackathons & Events",
    shortLabel: "Events",
    icon: CalendarIcon,
    restricted: true,
  },
  {
    id: "connections",
    label: "Connections",
    shortLabel: "Network",
    icon: UsersIcon,
    restricted: true,
  },
  {
    id: "messages",
    label: "Messages",
    shortLabel: "Chat",
    icon: MessageIcon,
    restricted: true,
  },
];

const SKILL_OPTIONS = [
  // Programming languages
  "C",
  "C++",
  "C#",
  "Java",
  "JavaScript",
  "TypeScript",
  "Python",
  "R",
  "PHP",
  "Go",
  "Rust",

  // Frontend development
  "HTML",
  "CSS",
  "React",
  "Angular",
  "Vue.js",
  "Next.js",
  "Tailwind CSS",

  // Backend and databases
  "Node.js",
  "Express.js",
  "Django",
  "Flask",
  "SQL",
  "PostgreSQL",
  "MySQL",
  "MongoDB",
  "Firebase",
  "Supabase",

  // AI and data science
  "Artificial Intelligence",
  "Machine Learning",
  "Deep Learning",
  "Natural Language Processing",
  "Computer Vision",
  "Data Science",
  "Data Analysis",
  "Data Visualization",
  "Statistics",

  // Bioinformatics
  "Bioinformatics",
  "Computational Biology",
  "Genomics",
  "Proteomics",
  "Biostatistics",

  // Tools and technologies
  "Git",
  "GitHub",
  "Docker",
  "AWS",
  "Google Cloud",
  "Linux",
  "Figma",

  // Other skills
  "UI/UX Design",
  "Product Management",
  "App Development",
  "Cybersecurity",
  "Cloud Computing",
  "Communication",
  "Leadership",
  "Research",
  "Problem Solving",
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

const QUICK_DISCOVER_SKILLS = [
 "Python",
  "C++",
  "Java",
  "JavaScript",
  "React",
  "Node.js",
  "Machine Learning",
  "Artificial Intelligence",
  "Data Science",
  "Bioinformatics",
  "Computer Vision",
  "UI/UX Design",
  "Figma",
  "SQL",
  "Cybersecurity",
  "Cloud Computing",
];

const PROJECT_TRACKS = [
  {
    title: "Hackathon Squads",
    query: "Hackathons",
    description: "Find fast builders, designers, and presenters ready for weekend sprints.",
  },
  {
    title: "AI & ML Builds",
    query: "Machine Learning",
    description: "Pair Python and model specialists with frontend and product talent.",
  },
  {
    title: "Startup Prototypes",
    query: "Startups",
    description: "Meet entrepreneurial peers exploring early-stage campus products.",
  },
  {
    title: "Design & Frontend",
    query: "UI/UX Design",
    description: "Connect Figma designers with React and web engineering partners.",
  },
  {
    title: "Open Source & Cloud",
    query: "Open Source",
    description: "Collaborate on developer tools, backend APIs, and cloud infrastructure.",
  },
  {
    title: "Academic Research",
    query: "Research",
    description: "Team up with peers interested in papers, labs, and data analysis.",
  },
];

const EMPTY_PROFILE = {
  name: "",
  college: "",
  course: "",
  branch: "",
  year: "",
  bio: "",
  headline: "",
  linkedin_url: "",
  github_url: "",
  portfolio_url: "",
  experience: [],
  certifications: [],
  achievements: [],
  skills: [],
  interests: [],
  availability: "Flexible",
};

export default function App() {
  const [session, setSession] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [passwordRecovery, setPasswordRecovery] = useState(
    () =>
      new URLSearchParams(window.location.search).get("password-recovery") === "1"
  );
  const [verification, setVerification] = useState(null);
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [institutions, setInstitutions] = useState(indianInstitutions);
  const [institutionsLoading, setInstitutionsLoading] = useState(false);

  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [profileExists, setProfileExists] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [activeSection, setActiveSection] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState("");
  const [adminVerifications, setAdminVerifications] = useState([]);
  const [adminVerificationLoading, setAdminVerificationLoading] = useState(false);
  const [adminVerificationError, setAdminVerificationError] = useState("");
  const [verificationActionLoading, setVerificationActionLoading] = useState("");
  const [adminInstitutionRequests, setAdminInstitutionRequests] = useState([]);
  const [adminInstitutionLoading, setAdminInstitutionLoading] = useState(false);
  const [adminInstitutionError, setAdminInstitutionError] = useState("");
  const [institutionActionLoading, setInstitutionActionLoading] = useState("");

  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All branches");
  const [yearFilter, setYearFilter] = useState("All years");
  const [availabilityFilter, setAvailabilityFilter] = useState("All availability");
  const [skillFilter, setSkillFilter] = useState("All skills");

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profileStep, setProfileStep] = useState(1);
  const [toast, setToast] = useState("");

  // Guards against double-clicks while an institution request is in flight.
  const institutionRequestInFlight = useRef(false);

  const [connectionRequests, setConnectionRequests] = useState([]);
  const [connectionsLoading, setConnectionsLoading] = useState(false);
  const [connectionActionLoading, setConnectionActionLoading] = useState("");
  const [connectionsTab, setConnectionsTab] = useState("all");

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
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;

      // Supabase emits PASSWORD_RECOVERY after a valid recovery link is opened.
      if (event === "PASSWORD_RECOVERY") {
        setPasswordRecovery(true);
      }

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

      const admin = session.user.app_metadata?.role === "admin";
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
 }, [
  session?.user?.id,
  session?.user?.app_metadata?.role,
 ]);
 // Load approved institutions from Supabase.

useEffect(() => {
  setInstitutions(indianInstitutions);
  setInstitutionsLoading(false);
}, []);

  // Load the signed-in user's profile.


  // Load all student verification applications for admins.
  useEffect(() => {
    if (!session?.user?.id || !isAdmin) {
      setAdminVerifications([]);
      setAdminVerificationLoading(false);
      return;
    }

    let cancelled = false;

    async function loadAdminVerifications() {
      setAdminVerificationLoading(true);
      setAdminVerificationError("");

      try {
        const { data: verificationRows, error: verificationError } =
          await supabase
            .from("student_verifications")
            .select("*")
            .order("created_at", { ascending: false });

        if (verificationError) throw verificationError;

        const userIds = (verificationRows || []).map(
          (item) => item.user_id
        );

        let profilesById = {};

        if (userIds.length > 0) {
          const { data: profileRows, error: profileError } =
            await supabase
              .from("profiles")
              .select("id, name, college, branch, year")
              .in("id", userIds);

          if (profileError) throw profileError;

          profilesById = Object.fromEntries(
            (profileRows || []).map((profile) => [
              profile.id,
              profile,
            ])
          );
        }

        if (cancelled) return;

        const combinedRows = (verificationRows || []).map((item) => ({
          ...item,
          profile: profilesById[item.user_id] || null,
        }));

        setAdminVerifications(combinedRows);
      } catch (error) {
        console.error("Admin verification loading failed:", error);
        if (!cancelled) {
          setAdminVerificationError(error.message);
          setAdminVerifications([]);
        }
      } finally {
        if (!cancelled) {
          setAdminVerificationLoading(false);
        }
      }
    }

    loadAdminVerifications();

    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, isAdmin]);

// Load institution requests for admins.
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
          course: data.course || "",
          branch: data.branch || "",
          year: data.year == null ? "" : String(data.year),
          bio: data.bio || "",
          headline: data.headline || "",
          linkedin_url: data.linkedin_url || "",
          github_url: data.github_url || "",
          portfolio_url: data.portfolio_url || "",
          experience: Array.isArray(data.experience) ? data.experience : [],
          certifications: Array.isArray(data.certifications) ? data.certifications : [],
          achievements: Array.isArray(data.achievements) ? data.achievements : [],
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
          "id, name, college, course, branch, year, bio, headline, linkedin_url, github_url, portfolio_url, experience, certifications, achievements, skills, interests, availability"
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

  // Submit a request to add a missing institution.
  async function requestInstitution(institutionName) {
    const name = (institutionName || "").trim().replace(/\s+/g, " ");

    if (!session?.user?.id) {
      setToast("Please sign in first.");
      return;
    }

    if (!name) {
      setToast("Please enter an institution name.");
      return;
    }

    if (name.length < 3 || name.length > 200) {
      setToast("Institution name must be between 3 and 200 characters.");
      return;
    }

    // Already in the directory? Then there is nothing to request.
    const alreadyListed = institutions.some(
  (inst) => (inst.name || "").trim().toLowerCase() === name.toLowerCase()
);

    if (alreadyListed) {
      setToast(
        "This institution is already in the directory. Please select it from the list."
      );
      return;
    }

    // Ignore extra clicks while a request is already being submitted.
    if (institutionRequestInFlight.current) return;
    institutionRequestInFlight.current = true;

    try {
      // Escape LIKE wildcards so the name is matched literally.
      const escapedName = name.replace(/[\\%_]/g, "\\$&");

      const { data: existingRows, error: lookupError } = await supabase
        .from("institution_requests")
        .select("id, status")
        .eq("user_id", session.user.id)
        .ilike("institution_name", escapedName)
        .limit(1);

      if (lookupError) throw lookupError;

      if (existingRows?.length > 0) {
        setToast(
          existingRows[0].status === "approved"
            ? "This institution has already been approved."
            : "You have already requested this institution."
        );
        return;
      }

      const { error } = await supabase
        .from("institution_requests")
        .insert({
          user_id: session.user.id,
          institution_name: name,
          status: "pending",
        });

      if (error) {
        // 23505 = unique violation (a matching request already exists).
        if (error.code === "23505") {
          setToast("You have already requested this institution.");
          return;
        }
        throw error;
      }

      setToast(
        "Institution request submitted! We'll review it and add it to the directory."
      );
    } catch (error) {
      console.error("Institution request failed:", error);

      // 42501 = row-level security / permission denied.
      if (error?.code === "42501") {
        setToast(
          "You don't have permission to submit this request. Please sign in again and retry."
        );
      } else {
        setToast(
          `Couldn't submit request: ${error?.message || "Unknown error"}`
        );
      }
    } finally {
      institutionRequestInFlight.current = false;
    }
  }

  // Approve or reject a student verification application (admins only).
  async function reviewVerification(userId, decision) {
    if (!isAdmin || !session?.user?.id) {
      setToast("Admin access required.");
      return;
    }
    if (!["approved", "rejected"].includes(decision)) return;
    let rejectionReason = null;
    if (decision === "rejected") {
      rejectionReason = window.prompt(
        "Enter the reason for rejecting this application:"
      );
      if (rejectionReason === null) return;
      rejectionReason = rejectionReason.trim();
      if (!rejectionReason) {
        setToast("Please provide a rejection reason.");
        return;
      }
    }
    setVerificationActionLoading(userId);
    try {
      const { data, error } = await supabase
        .from("student_verifications")
        .update({
          status: decision,
          reviewed_by: session.user.id,
          reviewed_at: new Date().toISOString(),
          rejection_reason: rejectionReason,
        })
        .eq("user_id", userId)
        .eq("status", "pending")
        .select()
        .single();
      if (error) throw error;
      setAdminVerifications((current) =>
        current.map((item) =>
          item.user_id === userId
            ? { ...item, ...data }
            : item
        )
      );
      setToast(
        decision === "approved"
          ? "Student verification approved!"
          : "Student verification rejected."
      );
    } catch (error) {
      console.error("Verification review failed:", error);
      setToast(`Couldn't update verification: ${error.message}`);
    } finally {
      setVerificationActionLoading("");
    }
  }
  
async function approveInstitutionRequest(requestId) {
  if (!isAdmin || !session?.user?.id) {
    setToast("Admin access required.");
    return;
  }

  const request = adminInstitutionRequests.find(
    (item) => item.id === requestId
  );

  if (!request || request.status !== "pending") {
    setToast("This request cannot be approved.");
    return;
  }

  const city = window.prompt("Enter the institution's city (optional):");
  if (city === null) return;

  const state = window.prompt("Enter the institution's state (optional):");
  if (state === null) return;

  setInstitutionActionLoading(requestId);

  try {
    const { error } = await supabase.rpc(
      "admin_approve_institution_request",
      {
        p_request_id: requestId,
        p_city: city.trim() || null,
        p_state: state.trim() || null,
      }
    );

    if (error) throw error;

    setAdminInstitutionRequests((current) =>
      current.map((item) =>
        item.id === requestId
          ? { ...item, status: "approved" }
          : item
      )
    );

    // Refresh the institution directory.
    
setInstitutions((current) => {
  const exists = current.some(
    (inst) =>
      inst.name?.trim().toLowerCase() ===
      request.institution_name.trim().toLowerCase()
  );

  if (exists) return current;

  return [
    ...current,
    {
      name: request.institution_name,
      city: city.trim() || "",
      state: state.trim() || "",
    },
  ];
});


    setToast("Institution approved and added to the directory!");
  } catch (error) {
    console.error("Institution approval failed:", error);
    setToast(`Couldn't approve institution: ${error.message}`);
  } finally {
    setInstitutionActionLoading("");
  }
}

async function rejectInstitutionRequest(requestId) {
  if (!isAdmin || !session?.user?.id) {
    setToast("Admin access required.");
    return;
  }

  const request = adminInstitutionRequests.find(
    (item) => item.id === requestId
  );

  if (!request || request.status !== "pending") {
    setToast("This request cannot be rejected.");
    return;
  }

  const reason = window.prompt("Why are you rejecting this institution request?");

  if (reason === null) return;

  if (!reason.trim()) {
    setToast("Please provide a rejection reason.");
    return;
  }

  setInstitutionActionLoading(requestId);

  try {
    const { data, error } = await supabase
      .from("institution_requests")
      .update({
  status: "rejected",
})
      .eq("id", requestId)
      .eq("status", "pending")
      .select()
      .single();

    if (error) throw error;

    setAdminInstitutionRequests((current) =>
      current.map((item) =>
        item.id === requestId ? data : item
      )
    );

    setToast("Institution request rejected.");
  } catch (error) {
    console.error("Institution rejection failed:", error);
    setToast(`Couldn't reject request: ${error.message}`);
  } finally {
    setInstitutionActionLoading("");
  }
}

  // Save or update the user's profile.
  async function saveProfile(event) {
    event?.preventDefault();
    if (profileStep !== 4) return;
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
      course: profile.course.trim(),
      branch: profile.branch.trim(),
      year: profile.year || null,
      bio: profile.bio.trim(),
      headline: profile.headline?.trim() || null,
      linkedin_url: profile.linkedin_url?.trim() || null,
      github_url: profile.github_url?.trim() || null,
      portfolio_url: profile.portfolio_url?.trim() || null,
      experience: Array.isArray(profile.experience) ? profile.experience : [],
      certifications: Array.isArray(profile.certifications) ? profile.certifications : [],
      achievements: Array.isArray(profile.achievements) ? profile.achievements : [],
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


      if (!isAdmin) {
        const { data: existingVerification, error: lookupError } =
          await supabase
            .from("student_verifications")
            .select("*")
            .eq("user_id", session.user.id)
            .maybeSingle();

        if (lookupError) throw lookupError;

        if (!existingVerification) {
          const { data: newVerification, error: insertError } =
            await supabase
              .from("student_verifications")
              .insert({
                user_id: session.user.id,
                institution_name: payload.college,
                status: "pending",
                verification_method: "manual",
              })
              .select()
              .single();

          if (insertError) throw insertError;
          setVerification(newVerification);
        } else if (existingVerification.status === "rejected") {
          const { data: resubmittedVerification, error: updateError } =
            await supabase
              .from("student_verifications")
              .update({
                institution_name: payload.college,
                status: "pending",
                reviewed_by: null,
                reviewed_at: null,
                rejection_reason: null,
                verification_method: "manual",
              })
              .eq("user_id", session.user.id)
              .eq("status", "rejected")
              .select()
              .single();

          if (updateError) throw updateError;
          setVerification(resubmittedVerification);
        } else {
          setVerification(existingVerification);
        }
      }


      setProfile({
        name: data.name || "",
        college: data.college || "",
        course: data.course || "",
        branch: data.branch || "",
        year: data.year == null ? "" : String(data.year),
        bio: data.bio || "",
        headline: data.headline || "",
        linkedin_url: data.linkedin_url || "",
        github_url: data.github_url || "",
        portfolio_url: data.portfolio_url || "",
        experience: Array.isArray(data.experience) ? data.experience : [],
        certifications: Array.isArray(data.certifications) ? data.certifications : [],
        achievements: Array.isArray(data.achievements) ? data.achievements : [],
        skills: Array.isArray(data.skills) ? data.skills : [],
        interests: Array.isArray(data.interests) ? data.interests : [],
        availability: data.availability || "Flexible",
      });

      setProfileExists(true);
      setShowProfileForm(false);
      setProfileStep(1);
      setToast("Profile saved successfully!");

      if (isAdmin || verification?.status === "approved") {
        const { data: refreshed, error: refreshError } = await supabase
          .from("profiles")
          .select(
            "id, name, college, course, branch, year, bio, headline, linkedin_url, github_url, portfolio_url, experience, certifications, achievements, skills, interests, availability"
          )
          .order("name", { ascending: true });

        if (!refreshError) setStudents(refreshed || []);
      }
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

    const request = connectionRequests.find((item) => item.id === requestId);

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

  function toggleArrayValue(field, value) {
    setProfile((current) => {
      const values = current[field] || [];
      const updated = values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value];

      return { ...current, [field]: updated };
    });
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setToast(`Couldn't sign out: ${error.message}`);
    } else {
      setActiveSection("overview");
      setActiveChat(null);
      setMobileMenuOpen(false);
      setToast("Signed out.");
    }
  }

  
const branches = useMemo(() => {
  const standardBranches = [
    "Computer Science & Engineering",
    "Computer Science",
    "CSE (AI & ML)",
    "CSE (Data Science)",
    "CSE (Cybersecurity)",
    "Information Technology",
    "Electronics & Communication Engineering",
    "Electrical & Electronics Engineering",
    "Electrical Engineering",
    "Mechanical Engineering",
    "Civil Engineering",
    "Biotechnology",
    "Bioinformatics",
    "Biomedical Engineering",
    "Mathematics & Computing",
    "Chemical Engineering",
    "Aerospace Engineering",
    "Other",
  ];

  const allBranches = [
    ...standardBranches,
    ...students.map((student) => student.branch).filter(Boolean),
  ];

  const uniqueBranches = new Map();

  allBranches.forEach((branch) => {
    const cleanName = branch.trim();
    const key = cleanName.toLowerCase();

    if (!uniqueBranches.has(key)) {
      uniqueBranches.set(key, cleanName);
    }
  });

  return [...uniqueBranches.values()].sort((a, b) =>
    a.localeCompare(b)
  );
}, [students]);


  
const years = useMemo(() => {
  const standardYears = [
    "1",
    "2",
    "3",
    "4",
    "5",
    "Diploma",
    "Master's",
    "PhD Scholar",
  ];

  const allYears = [
    ...standardYears,
    ...students
      .map((student) => student.year)
      .filter((year) => year !== null && year !== undefined && year !== "")
      .map(String),
  ];

  return [...new Set(allYears)].sort((a, b) => {
    const numberA = Number(a);
    const numberB = Number(b);

    if (!Number.isNaN(numberA) && !Number.isNaN(numberB)) {
      return numberA - numberB;
    }

    if (!Number.isNaN(numberA)) return -1;
    if (!Number.isNaN(numberB)) return 1;

    return a.localeCompare(b);
  });
}, [students]);


  const otherStudents = useMemo(
    () => students.filter((student) => student.id !== session?.user?.id),
    [students, session?.user?.id]
  );

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return otherStudents.filter((student) => {
      const text = [
        student.name,
        student.college,
        student.branch,
        student.year,
        ...(student.skills || []),
        ...(student.interests || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSkill =
        skillFilter === "All skills" ||
        (Array.isArray(student.skills) &&
          student.skills.includes(skillFilter));

      const matchesAvailability =
        availabilityFilter === "All availability" ||
        (student.availability || "Flexible") === availabilityFilter;

      return (
        (!query || text.includes(query)) &&
        (branchFilter === "All branches" || student.branch === branchFilter) &&
        (yearFilter === "All years" || String(student.year) === yearFilter) &&
        matchesSkill &&
        matchesAvailability
      );
    });
  }, [
    otherStudents,
    search,
    branchFilter,
    yearFilter,
    skillFilter,
    availabilityFilter,
  ]);

  const connectedStudents = useMemo(() => {
    if (!session?.user?.id) return [];

    const ids = new Set(
      connectionRequests
        .filter(
          (request) =>
            request.status === "accepted" &&
            (request.sender_id === session.user.id ||
              request.receiver_id === session.user.id)
        )
        .map((request) =>
          request.sender_id === session.user.id
            ? request.receiver_id
            : request.sender_id
        )
    );

    return students.filter((student) => ids.has(student.id));
  }, [students, connectionRequests, session?.user?.id]);

  const incomingRequests = useMemo(
    () =>
      connectionRequests.filter(
        (request) =>
          request.receiver_id === session?.user?.id &&
          request.status === "pending"
      ),
    [connectionRequests, session?.user?.id]
  );

  const sentRequests = useMemo(
    () =>
      connectionRequests.filter(
        (request) =>
          request.sender_id === session?.user?.id &&
          request.status === "pending"
      ),
    [connectionRequests, session?.user?.id]
  );

  const suggestedStudents = useMemo(() => {
    const mySkills = new Set(profile.skills || []);
    const myInterests = new Set(profile.interests || []);

    return [...otherStudents]
      .sort((a, b) => {
        const score = (s) => {
          const overlapSkills = (s.skills || []).filter((k) =>
            mySkills.has(k)
          ).length;
          const overlapInterests = (s.interests || []).filter((k) =>
            myInterests.has(k)
          ).length;
          return overlapInterests * 2 + overlapSkills;
        };
        return score(b) - score(a);
      })
      .slice(0, 6);
  }, [otherStudents, profile.skills, profile.interests]);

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
    setMobileMenuOpen(false);
    setMessageDraft("");
    setMessagesError("");
  }

  const navigateTo = useCallback(
    (section) => {
      const restrictedSections = [
        "discover",
        "projects",
        "showcase",
        "events",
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
      setMobileMenuOpen(false);
    },
    [verificationLoading, isAdmin, verification?.status]
  );

  function exploreWithQuery({ queryText = "", skill = "All skills" }) {
    if (verificationLoading) {
      setToast("Please wait while your verification status loads.");
      return;
    }
    if (!isAdmin && verification?.status !== "approved") {
      setToast("Please get your student verification approved first.");
      return;
    }
    setSearch(queryText);
    setSkillFilter(skill);
    setBranchFilter("All branches");
    setYearFilter("All years");
    setAvailabilityFilter("All availability");
    setActiveSection("discover");
    setSelectedStudent(null);
    setMobileMenuOpen(false);
  }

  function resetDiscoverFilters() {
    setSearch("");
    setBranchFilter("All branches");
    setYearFilter("All years");
    setAvailabilityFilter("All availability");
    setSkillFilter("All skills");
  }

  const hasActiveFilters =
    Boolean(search.trim()) ||
    branchFilter !== "All branches" ||
    yearFilter !== "All years" ||
    availabilityFilter !== "All availability" ||
    skillFilter !== "All skills";

  const canAccessNetwork =
    !verificationLoading && (isAdmin || verification?.status === "approved");

  const visibleNavItems = isAdmin
  ? [
      ...NAV_ITEMS,
      {
        id: "admin",
        label: "Admin Dashboard",
        shortLabel: "Admin",
        icon: ShieldCheckIcon,
      },
    ]
  : NAV_ITEMS;

const pageTitle =
  visibleNavItems.find((item) => item.id === activeSection)?.label || "Overview";

  const verificationBadge = verificationLoading ? (
    <span className="status-pill status-pending">Checking status...</span>
  ) : isAdmin ? (
    <span className="status-pill status-admin">
      <span className="status-pill-dot" />
      Admin access
    </span>
  ) : verification?.status === "approved" ? (
    <span className="status-pill status-approved">
      <span className="status-pill-dot" />
      Verified student
    </span>
  ) : verification?.status === "rejected" ? (
    <span className="status-pill status-rejected">
      <span className="status-pill-dot" />
      Verification rejected
    </span>
  ) : (
    <span className="status-pill status-pending">
      <span className="status-pill-dot" />
      {verification?.status === "pending"
        ? "Pending verification"
        : "Unverified"}
    </span>
  );

  if (sessionLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          background: "var(--bg)",
        }}
      >
        <div className="card" style={{ display: "grid", gap: 14, justifyItems: "center", padding: "32px 40px" }}>
          <BrandLogo showTagline={false} />
          <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
            Loading your workspace...
          </p>
        </div>
      </div>
    );
  }

  // A recovery link creates a temporary authenticated session. Show the
  // password form before the normal workspace so the user can set a new password.
  if (passwordRecovery) {
    return (
      <Auth
        passwordRecovery
        onPasswordRecoveryComplete={() => {
          setPasswordRecovery(false);

          // Remove the recovery marker so a later refresh does not reopen this screen.
          const url = new URL(window.location.href);
          url.searchParams.delete("password-recovery");
          window.history.replaceState({}, document.title, url.toString());
        }}
      />
    );
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="app-shell">
      {mobileMenuOpen && (
        <button
          type="button"
          className="sidebar-scrim"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <aside className={`app-sidebar ${mobileMenuOpen ? "is-open" : ""}`}>
        <div className="sidebar-top">
          <BrandLogo dark showTagline={false} />
          <button
            type="button"
            className="sidebar-close-btn"
            aria-label="Close navigation menu"
            onClick={() => setMobileMenuOpen(false)}
          >
            <CloseIcon size={17} />
          </button>
        </div>

        <p className="sidebar-group-label">Workspace</p>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            const locked = item.restricted && !canAccessNetwork;

            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-btn ${active ? "is-active" : ""} ${
                  locked ? "is-locked" : ""
                }`}
                onClick={() => navigateTo(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.id === "connections" && incomingRequests.length > 0 && !locked && (
                  <span className="sidebar-badge">{incomingRequests.length}</span>
                )}
                {locked && (
                  <span className="sidebar-lock-icon" title="Requires verification">
                    <LockIcon size={14} />
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {!verificationLoading && !isAdmin && verification?.status !== "approved" && (
          <div className="sidebar-verification-card">
            <strong>
              {verification?.status === "rejected"
                ? "Verification rejected"
                : "Verification pending"}
            </strong>
            <p>
              Approved students can discover peers, connect, and message in real
              time.
            </p>
          </div>
        )}

        <div className="sidebar-user-box">
          <div className="sidebar-user-row">
            <Avatar
              name={profile.name || session.user.email || "Student"}
              seed={session.user.id}
              size={38}
              radius={11}
            />
            <div className="sidebar-user-info">
              <strong>
                {profile.name || session.user.email || "Student"}
              </strong>
              <span>
                {profile.branch || profile.college || "Complete your profile"}
              </span>
            </div>
          </div>

          <div className="sidebar-user-actions">
            <button
              type="button"
              className="btn btn-ghost-dark btn-sm"
              onClick={() => {
                setProfileStep(1);
                setShowProfileForm(true);
                setMobileMenuOpen(false);
              }}
            >
              <EditIcon size={14} />
              Profile
            </button>
            <button
              type="button"
              className="btn btn-ghost-dark btn-sm"
              onClick={signOut}
            >
              <LogOutIcon size={14} />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="topbar-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <MenuIcon size={20} />
            </button>

            <div className="topbar-title-group">
              <h1>{pageTitle}</h1>
              <p className="topbar-subtitle">
                Discover verified students, collaborate on projects, and build
                together.
              </p>
            </div>
          </div>

          <div className="topbar-right">
            {profile.college && (
              <div className="campus-badge" title={profile.college}>
                <GraduationCapIcon size={15} />
                <span>{profile.college}</span>
              </div>
            )}

            {verificationBadge}

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setProfileStep(1);
                setShowProfileForm(true);
              }}
            >
              <EditIcon size={14} />
              Edit profile
            </button>
          </div>
        </header>

        <main className="app-content">
          {profileLoading && (
            <div className="card" style={{ padding: "14px 18px", fontSize: "0.9rem", color: "var(--muted)" }}>
              Loading your profile...
            </div>
          )}

          <VerificationBanner
            verification={verification}
            verificationLoading={verificationLoading}
            isAdmin={isAdmin}
            onEditProfile={() => {
              setProfileStep(1);
              setShowProfileForm(true);
            }}
          />

          {/* ==================== OVERVIEW ==================== */}
          {activeSection === "overview" && (
            <div className="animate-in" style={{ display: "grid", gap: 22 }}>
              <OverviewHero
                userName={profile.name || "student"}
                unlocked={canAccessNetwork}
                items={[
                  { label: "Add your name", done: Boolean(profile.name) },
                  { label: "Add your institution", done: Boolean(profile.college) },
                  { label: "Add your course & department", done: Boolean(profile.branch) },
                  { label: "Add your academic year", done: Boolean(profile.year) },
                  { label: "Add at least 3 skills", done: profile.skills.length >= 3 },
                  { label: "Add at least 3 interests", done: profile.interests.length >= 3 },
                ]}
                onPrimary={() => navigateTo("discover")}
                onSecondary={() => navigateTo("projects")}
                onCompleteProfile={() => {
                  setProfileStep(1);
                  setShowProfileForm(true);
                }}
              />

              <section className="kpi-grid" aria-label="Workspace metrics">
                <div className="kpi-card">
                  <div className="kpi-icon tone-green">
                    <UsersIcon size={20} />
                  </div>
                  <div className="kpi-meta">
                    <strong>{connectedStudents.length}</strong>
                    <span>Connected peers</span>
                  </div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-icon tone-amber">
                    <SparklesIcon size={20} />
                  </div>
                  <div className="kpi-meta">
                    <strong>{incomingRequests.length}</strong>
                    <span>Incoming requests</span>
                  </div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-icon tone-blue">
                    <CompassIcon size={20} />
                  </div>
                  <div className="kpi-meta">
                    <strong>{otherStudents.length}</strong>
                    <span>Discoverable students</span>
                  </div>
                </div>

                <div className="kpi-card">
                  <div className="kpi-icon tone-plum">
                    <ShieldCheckIcon size={20} />
                  </div>
                  <div className="kpi-meta">
                    <strong>{profile.skills.length}</strong>
                    <span>Skills showcased</span>
                  </div>
                </div>
              </section>

              <section className="quick-skills-card">
                <div>
                  <strong style={{ fontSize: "0.95rem" }}>
                    Jump straight into skill discovery
                  </strong>
                  <p style={{ color: "var(--muted)", fontSize: "0.82rem", marginTop: 2 }}>
                    Pick a skill to filter verified collaborators immediately.
                  </p>
                </div>
                <div className="quick-skills-chips">
                  {QUICK_DISCOVER_SKILLS.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      className="filter-pill"
                      onClick={() => exploreWithQuery({ skill })}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </section>

              <section style={{ display: "grid", gap: 16 }}>
                <div className="section-bar">
                  <div>
                    <h2>Suggested collaborators</h2>
                    <p>
                      Verified students ordered by overlapping interests and
                      complementary skills.
                    </p>
                  </div>
                  {canAccessNetwork && (
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => navigateTo("discover")}
                    >
                      Browse all students <ArrowRightIcon size={14} />
                    </button>
                  )}
                </div>

                {!canAccessNetwork ? (
                  <EmptyState
                    icon={<LockIcon size={24} />}
                    title="Student discovery unlocks after verification"
                    description="Once your student verification is approved, suggested collaborators and the full student marketplace will appear here."
                  />
                ) : studentsLoading ? (
                  <StudentSkeletonGrid count={3} />
                ) : studentsError ? (
                  <EmptyState
                    title="Couldn't load students"
                    description={studentsError}
                  />
                ) : suggestedStudents.length === 0 ? (
                  <EmptyState
                    title="You're among the first!"
                    description="Other verified students will appear here as soon as their profiles are ready."
                  />
                ) : (
                  <div className="students-grid">
                    {suggestedStudents.map((student) => (
                      <StudentCard
                        key={student.id}
                        student={student}
                        currentUserId={session.user.id}
                        currentUserSkills={profile.skills}
                        connectionRequests={connectionRequests}
                        connectionActionLoading={connectionActionLoading}
                        onConnect={sendConnectionRequest}
                        onViewProfile={setSelectedStudent}
                        onMessage={openChat}
                        onOpenConnections={() => navigateTo("connections")}
                      />
                    ))}
                  </div>
                )}
              </section>

              <section className="overview-two-col">
                <div className="card" style={{ display: "grid", gap: 14 }}>
                  <div className="section-bar">
                    <div>
                      <h3 style={{ fontSize: "1.1rem" }}>Your skill snapshot</h3>
                      <p style={{ fontSize: "0.83rem" }}>
                        Keep your profile crisp so collaborators know how you
                        contribute.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setProfileStep(2);
                        setShowProfileForm(true);
                      }}
                    >
                      Edit skills
                    </button>
                  </div>
                  <div className="tag-row">
                    {profile.skills.length > 0 ? (
                      profile.skills.map((skill) => (
                        <span key={skill} className="tag tag-skill">
                          {skill}
                        </span>
                      ))
                    ) : (
                      <p style={{ color: "var(--muted)", fontSize: "0.875rem" }}>
                        No skills selected yet. Add skills to boost discovery.
                      </p>
                    )}
                  </div>
                </div>

                <div className="card" style={{ display: "grid", gap: 14 }}>
                  <div className="section-bar">
                    <div>
                      <h3 style={{ fontSize: "1.1rem" }}>Network activity</h3>
                      <p style={{ fontSize: "0.83rem" }}>
                        {incomingRequests.length > 0
                          ? `You have ${incomingRequests.length} incoming request${
                              incomingRequests.length === 1 ? "" : "s"
                            } waiting.`
                          : `${connectedStudents.length} active connection${
                              connectedStudents.length === 1 ? "" : "s"
                            } ready to collaborate.`}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => navigateTo("connections")}
                    >
                      Open network
                    </button>
                  </div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => navigateTo("messages")}
                    >
                      <MessageIcon size={14} />
                      Open messages
                    </button>
                    <button
                      type="button"
                      className="btn btn-tint btn-sm"
                      onClick={() => navigateTo("projects")}
                    >
                      Explore project tracks
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* ==================== DISCOVER STUDENTS ==================== */}
          {activeSection === "discover" && (
            <div className="animate-in" style={{ display: "grid", gap: 20 }}>
              <section className="discovery-toolbar">
                <div className="section-bar">
                  <div>
                    <h2>Discover verified students</h2>
                    <p>
                      Search across colleges by skills, branch, academic status,
                      or shared interests.
                    </p>
                  </div>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={resetDiscoverFilters}
                    >
                      Clear all filters
                    </button>
                  )}
                </div>

                <div className="discovery-controls">
                  <label className="field">
                    <span className="field-label">Search</span>
                    <div className="search-input-wrap">
                      <SearchIcon size={17} />
                      <input
                        className="input"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Name, college, React, AI, startups..."
                      />
                      {search && (
                        <button
                          type="button"
                          className="search-clear-btn"
                          onClick={() => setSearch("")}
                          aria-label="Clear search"
                        >
                          <CloseIcon size={14} />
                        </button>
                      )}
                    </div>
                  </label>

                  <label className="field">
                    <span className="field-label">Branch</span>
                    <select
                      className="select"
                      value={branchFilter}
                      onChange={(event) => setBranchFilter(event.target.value)}
                    >
                      <option>All branches</option>
                      {branches.map((branch) => (
                        <option key={branch} value={branch}>
                          {branch}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    <span className="field-label">Academic status</span>
                    <select
                      className="select"
                      value={yearFilter}
                      onChange={(event) => setYearFilter(event.target.value)}
                    >
                      <option>All years</option>
                      {years.map((year) => (
                        <option key={year} value={year}>
                          {["1", "2", "3", "4", "5"].includes(year)
  ? `${year}${year === "1" ? "st" : year === "2" ? "nd" : year === "3" ? "rd" : "th"} Year`
  : year}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field">
                    <span className="field-label">Availability</span>
                    <select
                      className="select"
                      value={availabilityFilter}
                      onChange={(event) =>
                        setAvailabilityFilter(event.target.value)
                      }
                    >
                      <option>All availability</option>
                      <option value="Flexible">Flexible</option>
                      <option value="Weekdays">Weekdays</option>
                      <option value="Weekends">Weekends</option>
                      <option value="Evenings">Evenings</option>
                    </select>
                  </label>
                </div>

                <div className="quick-skills-chips" role="group" aria-label="Filter by skill">
                  <button
                    type="button"
                    className={`filter-pill ${
                      skillFilter === "All skills" ? "is-active" : ""
                    }`}
                    onClick={() => setSkillFilter("All skills")}
                  >
                    All skills
                  </button>
                  {QUICK_DISCOVER_SKILLS.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      className={`filter-pill ${
                        skillFilter === skill ? "is-active" : ""
                      }`}
                      onClick={() =>
                        setSkillFilter((cur) =>
                          cur === skill ? "All skills" : skill
                        )
                      }
                    >
                      {skill}
                    </button>
                  ))}
                </div>

                <div className="discovery-meta-row">
                  <p className="results-count" aria-live="polite">
                    Showing <strong>{filteredStudents.length}</strong> of{" "}
                    {otherStudents.length} verified students
                  </p>
                  {profile.skills.length > 0 && (
                    <span style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                      Highlighted tags indicate skills you also share
                    </span>
                  )}
                </div>
              </section>

              {studentsLoading ? (
                <StudentSkeletonGrid count={6} />
              ) : studentsError ? (
                <EmptyState
                  title="Student discovery needs attention"
                  description={studentsError}
                />
              ) : filteredStudents.length === 0 ? (
                <EmptyState
                  icon={<SearchIcon size={24} />}
                  title="No matching students found"
                  description="Try adjusting your search keywords, branch, or skill filters."
                  action={
                    hasActiveFilters ? (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={resetDiscoverFilters}
                      >
                        Reset filters
                      </button>
                    ) : null
                  }
                />
              ) : (
                <div className="students-grid">
                  {filteredStudents.map((student) => (
                    <StudentCard
                      key={student.id}
                      student={student}
                      currentUserId={session.user.id}
                      currentUserSkills={profile.skills}
                      connectionRequests={connectionRequests}
                      connectionActionLoading={connectionActionLoading}
                      onConnect={sendConnectionRequest}
                      onViewProfile={setSelectedStudent}
                      onMessage={openChat}
                      onOpenConnections={() => navigateTo("connections")}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==================== PROJECTS ==================== */}
          {activeSection === "projects" && (
            <ProjectsHub
              userId={session.user.id}
              onDiscover={() => navigateTo("discover")}
            />
          )}

          {/* ==================== PROJECT SHOWCASE ==================== */}
          {activeSection === "showcase" && (
            <ShowcaseHub userId={session.user.id} />
          )}

          {/* ==================== HACKATHONS & EVENTS ==================== */}
          {activeSection === "events" && (
            <EventsHub
              userId={session.user.id}
              canPublish={isAdmin || verification?.status === "approved"}
            />
          )}

          {/* ==================== CONNECTIONS ==================== */}
          {activeSection === "connections" && (
            <div className="animate-in" style={{ display: "grid", gap: 22 }}>
              <div className="section-bar">
                <div>
                  <h2>Manage your network</h2>
                  <p>
                    Review incoming invitations, track pending requests, and
                    message accepted connections.
                  </p>
                </div>

                <div className="connections-tabs" role="tablist" aria-label="Connection views">
                  {[
                    ["all", `All (${incomingRequests.length + sentRequests.length + connectedStudents.length})`],
                    ["incoming", `Incoming (${incomingRequests.length})`],
                    ["sent", `Sent (${sentRequests.length})`],
                    ["connected", `Connected (${connectedStudents.length})`],
                  ].map(([tabId, label]) => (
                    <button
                      key={tabId}
                      type="button"
                      role="tab"
                      aria-selected={connectionsTab === tabId}
                      className={`filter-pill ${
                        connectionsTab === tabId ? "is-active" : ""
                      }`}
                      onClick={() => setConnectionsTab(tabId)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {(connectionsTab === "all" || connectionsTab === "incoming") && (
                <section style={{ display: "grid", gap: 12 }}>
                  <h3 style={{ fontSize: "1.15rem" }}>
                    Incoming requests ({incomingRequests.length})
                  </h3>

                  {connectionsLoading ? (
                    <div className="card">Loading requests...</div>
                  ) : incomingRequests.length === 0 ? (
                    <EmptyState
                      title="No pending incoming requests"
                      description="When other verified students invite you to connect, they will appear here."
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
                                  onClick={() => setSelectedStudent(sender)}
                                >
                                  View profile
                                </button>
                              )}
                              <button
                                type="button"
                                className="btn btn-danger-soft btn-sm"
                                disabled={connectionActionLoading === request.id}
                                onClick={() =>
                                  respondToConnectionRequest(
                                    request.id,
                                    "rejected"
                                  )
                                }
                              >
                                Reject
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                disabled={connectionActionLoading === request.id}
                                onClick={() =>
                                  respondToConnectionRequest(
                                    request.id,
                                    "accepted"
                                  )
                                }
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
                <section style={{ display: "grid", gap: 12 }}>
                  <h3 style={{ fontSize: "1.15rem" }}>
                    Sent requests ({sentRequests.length})
                  </h3>

                  {sentRequests.length === 0 ? (
                    <div className="card" style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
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
                                  onClick={() => setSelectedStudent(recipient)}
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
                <section style={{ display: "grid", gap: 14 }}>
                  <h3 style={{ fontSize: "1.15rem" }}>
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
                          onClick={() => navigateTo("discover")}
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
                          currentUserId={session.user.id}
                          currentUserSkills={profile.skills}
                          connectionRequests={connectionRequests}
                          connectionActionLoading={connectionActionLoading}
                          onConnect={sendConnectionRequest}
                          onViewProfile={setSelectedStudent}
                          onMessage={openChat}
                          onOpenConnections={() => navigateTo("connections")}
                        />
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}

          {/* ==================== MESSAGES ==================== */}

          {activeSection === "messages" && (
            <MessagesView
              connectedStudents={connectedStudents}
              activeChat={activeChat}
              onSelectChat={openChat}
              onClearActiveChat={() => setActiveChat(null)}
              onViewProfile={setSelectedStudent}
              onGoDiscover={() => navigateTo("discover")}
              messages={messages}
              messagesLoading={messagesLoading}
              messagesError={messagesError}
              messageDraft={messageDraft}
              setMessageDraft={setMessageDraft}
              messageSending={messageSending}
              onSendMessage={sendMessage}
              currentUserId={session.user.id}
            />
          )}

          {/* ==================== ADMIN VERIFICATION ==================== */}
          {activeSection === "admin" && isAdmin && (
            <div
              className="animate-in"
              style={{ display: "grid", gap: 20 }}
            >
              <AdminDashboard />
              <section className="card" style={{ padding: 24 }}>
                <div className="section-bar">
                  <div>
                    <h2>Student Verification Requests</h2>
                    <p>
                      Review student applications and manage their
                      verification status.
                    </p>
                  </div>
                  <span className="status-pill status-pending">
                    {adminVerifications.filter(
                      (item) => item.status === "pending"
                    ).length}{" "}
                    Pending
                  </span>
                </div>
              </section>

{/* INSTITUTION REQUEST MANAGEMENT */}
<section className="card" style={{ padding: 24 }}>
  <div className="section-bar">
    <div>
      <h2>Institution Requests</h2>
      <p>
        Review requests from students to add missing institutions
        to the directory.
      </p>
    </div>

    <span className="status-pill status-pending">
      {adminInstitutionRequests.filter(
        (item) => item.status === "pending"
      ).length} Pending
    </span>
  </div>

  {adminInstitutionLoading ? (
    <p>Loading institution requests...</p>
  ) : adminInstitutionError ? (
    <p>Couldn't load requests: {adminInstitutionError}</p>
  ) : adminInstitutionRequests.length === 0 ? (
    <p>No institution requests have been submitted yet.</p>
  ) : (
    <div style={{ display: "grid", gap: 14, marginTop: 18 }}>
      {adminInstitutionRequests.map((item) => (
        <div
          key={item.id}
          style={{
            padding: 18,
            border: "1px solid var(--border)",
            borderRadius: 14,
            display: "grid",
            gap: 12,
          }}
        >
          <div className="section-bar">
            <div>
              <h3>{item.institution_name}</h3>
              <p>
                Submitted:{" "}
                {item.created_at
                  ? new Date(item.created_at).toLocaleString()
                  : "Unknown"}
              </p>
              <p>Request ID: {item.id}</p>
            </div>

            <span className="status-pill status-pending">
              {item.status}
            </span>
          </div>

          {item.rejection_reason && (
            <p>
              <strong>Rejection reason:</strong>{" "}
              {item.rejection_reason}
            </p>
          )}

          {item.status === "pending" && (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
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
                onClick={() => rejectInstitutionRequest(item.id)}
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

              {adminVerificationLoading ? (
                <div className="card" style={{ padding: 24 }}>
                  Loading verification applications...
                </div>
              ) : adminVerificationError ? (
                <div className="card" style={{ padding: 24 }}>
                  <h3>Couldn't load applications</h3>
                  <p>{adminVerificationError}</p>
                </div>
              ) : adminVerifications.length === 0 ? (
                <div className="card" style={{ padding: 32 }}>
                  <h3>No verification applications yet</h3>
                  <p>
                    Student applications will appear here when they
                    submit their profiles.
                  </p>
                </div>
              ) : (
                <div style={{ display: "grid", gap: 16 }}>
                  {adminVerifications.map((item) => (
                    <section
                      className="card"
                      key={item.user_id}
                      style={{
                        padding: 22,
                        display: "grid",
                        gap: 14,
                      }}
                    >
                      <div className="section-bar">
                        <div>
                          <h3>
                            {item.profile?.name || "Name unavailable"}
                          </h3>
                          <p>
                            {item.profile?.college ||
                              item.institution_name ||
                              "Institution unavailable"}
                          </p>
                        </div>

                        <span className="status-pill status-pending">
                          {item.status}
                        </span>
                      </div>

                      <div>
                        <p>
                          <strong>Branch:</strong>{" "}
                          {item.profile?.branch || "Not provided"}
                        </p>
                        <p>
                          <strong>Academic year:</strong>{" "}
                          {formatAcademicStatus(item.profile?.year) ||
                            "Not provided"}
                        </p>
                        <p>
                          <strong>Verification method:</strong>{" "}
                          {item.verification_method || "Manual"}
                        </p>
                        <p>
                          <strong>Submitted:</strong>{" "}
                          {item.created_at
                            ? new Date(item.created_at).toLocaleString()
                            : "Unknown"}
                        </p>
                        <p>
                          <strong>User ID:</strong> {item.user_id}
                        </p>
                      </div>

                      {item.rejection_reason && (
                        <p>
                          <strong>Rejection reason:</strong>{" "}
                          {item.rejection_reason}
                        </p>
                      )}
                      {item.status === "pending" && (
                        <div style={{ display: "flex", gap: 10 }}>
                          <button
                            type="button"
                            className="btn btn-primary"
                            disabled={verificationActionLoading === item.user_id}
                            onClick={() => reviewVerification(item.user_id, "approved")}
                          >
                            Approve
                          </button>

                          <button
                            type="button"
                            className="btn btn-secondary"
                            disabled={verificationActionLoading === item.user_id}
                            onClick={() => reviewVerification(item.user_id, "rejected")}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </section>

                  ))}
                </div>
              )}
            </div>
          )}

        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          const locked = item.restricted && !canAccessNetwork;

          return (
            <button
              key={item.id}
              type="button"
              className={`mobile-tab-btn ${active ? "is-active" : ""}`}
              onClick={() => navigateTo(item.id)}
              aria-current={active ? "page" : undefined}
            >
              <span className="mobile-tab-pill">
                <Icon size={18} />
              </span>
              <span>{item.shortLabel}</span>
              {item.id === "connections" && incomingRequests.length > 0 && !locked && (
                <span className="mobile-tab-badge">
                  {incomingRequests.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* PROFILE SETUP / EDIT WIZARD */}
      <ProfileWizardModal
        open={showProfileForm}
        profile={profile}
        setProfile={setProfile}
        profileExists={profileExists}
        profileStep={profileStep}
        setProfileStep={setProfileStep}
        saving={saving}
        skillOptions={SKILL_OPTIONS}
        interestOptions={INTEREST_OPTIONS}
        institutions={institutions}
        onToggleArrayValue={toggleArrayValue}
        onSave={saveProfile}
        onClose={() => {
          setShowProfileForm(false);
          setProfileStep(1);
        }}
        onToast={setToast}
        onRequestInstitution={requestInstitution}
      />

      {/* STUDENT PROFILE DETAIL MODAL */}
      <StudentProfileModal
        student={selectedStudent}
        currentUserId={session.user.id}
        currentUserSkills={profile.skills}
        connectionRequests={connectionRequests}
        connectionActionLoading={connectionActionLoading}
        onClose={() => setSelectedStudent(null)}
        onConnect={sendConnectionRequest}
        onRespond={respondToConnectionRequest}
        onMessage={openChat}
      />

      {toast && (
        <div role="status" className="toast">
          <span className="toast-dot" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}