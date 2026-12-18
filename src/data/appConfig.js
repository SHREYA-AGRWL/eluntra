import {
  CalendarIcon,
  CodeIcon,
  CompassIcon,
  FolderIcon,
  HomeIcon,
  LayersIcon,
  MessageIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "../components/Icons";

export const NAV_ITEMS = [
  { id: "overview", label: "Overview", shortLabel: "Home", icon: HomeIcon, group: "Overview", path: "/overview" },
  { id: "discover", label: "Students", shortLabel: "Students", icon: CompassIcon, restricted: true, group: "Find", path: "/students" },
  { id: "projects", label: "Projects", shortLabel: "Projects", icon: FolderIcon, restricted: true, group: "Build", path: "/projects" },
  { id: "project-architect", label: "AI Project Architect", shortLabel: "AI Architect", icon: CodeIcon, restricted: true, group: "Build", path: "/architect" },
  { id: "showcase", label: "Showcase", shortLabel: "Showcase", icon: LayersIcon, restricted: true, group: "Build", path: "/showcase" },
  { id: "events", label: "Events", shortLabel: "Events", icon: CalendarIcon, restricted: true, group: "Find", path: "/events" },
  { id: "connections", label: "Connections", shortLabel: "Connections", icon: UsersIcon, restricted: true, group: "Talk", path: "/connections" },
  { id: "messages", label: "Messages", shortLabel: "Messages", icon: MessageIcon, restricted: true, group: "Talk", path: "/messages" },
];

export const ADMIN_NAV_ITEM = {
  id: "admin",
  label: "Admin Dashboard",
  shortLabel: "Admin",
  icon: ShieldCheckIcon,
  group: "Administration",
  path: "/admin",
};

export const PATH_TO_SECTION = {
  "/": "overview",
  "/overview": "overview",
  "/students": "discover",
  "/events": "events",
  "/projects": "projects",
  "/architect": "project-architect",
  "/showcase": "showcase",
  "/connections": "connections",
  "/messages": "messages",
  "/admin": "admin",
};

export const SECTION_TO_PATH = {
  overview: "/overview",
  discover: "/students",
  events: "/events",
  projects: "/projects",
  "project-architect": "/architect",
  showcase: "/showcase",
  connections: "/connections",
  messages: "/messages",
  admin: "/admin",
};

export function sectionFromPath(pathname = "/") {
  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  return PATH_TO_SECTION[normalized] || "overview";
}

export function pathFromSection(section) {
  return SECTION_TO_PATH[section] || "/overview";
}

export const SKILL_OPTIONS = [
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

export const INTEREST_OPTIONS = [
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

export const QUICK_DISCOVER_SKILLS = [
  "React",
  "Python",
  "UI/UX Design",
  "Machine Learning",
  "Node.js",
  "Figma",
  "Cloud Computing",
  "Cybersecurity",
];

export const EMPTY_PROFILE = {
  avatar_id: "",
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

export function mapProfileRow(data) {
  return {
    avatar_id: data.avatar_id || "",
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
  };
}
