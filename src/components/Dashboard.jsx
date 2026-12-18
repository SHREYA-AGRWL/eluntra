import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "../supabase";
import {
  SearchIcon,
  ArrowRightIcon,
  UsersIcon,
} from "./Icons";
import { Avatar } from "./BrandLogo";
import "./Dashboard.css";

const POPULAR_SKILLS = ["React", "Python", "UI/UX Design", "Machine Learning", "Figma"];

function getLocalToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const TODAY = getLocalToday();

const FRONTEND_SKILLS = new Set([
  "react", "javascript", "typescript", "html", "css", "next.js", "vue",
  "angular", "svelte", "responsive design", "web development",
]);
const BACKEND_SKILLS = new Set([
  "python", "node.js", "java", "sql", "postgresql", "mysql", "mongodb",
  "express", "django", "flask", "fastapi", "spring boot", "rest api",
  "api development", "redis", "php", "go", "c#",
]);
const MACHINE_LEARNING_SKILLS = new Set([
  "machine learning", "deep learning", "tensorflow", "pytorch", "keras",
  "scikit-learn", "nlp", "natural language processing", "computer vision",
  "model training", "llm", "large language models", "transformers",
  "reinforcement learning",
]);
const DESIGN_SKILLS = new Set([
  "ui/ux design", "ui design", "ux design", "figma", "wireframing",
  "prototyping", "user research", "usability testing", "interaction design",
  "product design",
]);
const DATA_SKILLS = new Set([
  "data analysis", "data visualization", "pandas", "numpy", "r",
  "statistics", "excel", "power bi", "tableau", "sql", "python",
]);
const RESEARCH_SKILLS = new Set([
  "research", "research methods", "literature review", "academic writing",
  "bioinformatics", "laboratory research", "experimental design",
]);

function normalizeSkill(value) {
  const cleaned = String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
  const aliases = {
    js: "javascript",
    "react.js": "react",
    ts: "typescript",
    node: "node.js",
    nodejs: "node.js",
    postgres: "postgresql",
    "scikit learn": "scikit-learn",
    ml: "machine learning",
    "ui ux": "ui/ux design",
    "ui-ux": "ui/ux design",
    ux: "ux design",
    "user experience": "ux design",
    "user interface": "ui design",
    "powerbi": "power bi",
    "natural language processing": "nlp",
  };
  return aliases[cleaned] || cleaned;
}

function normalizeSkills(skills) {
  return (Array.isArray(skills) ? skills : [])
    .filter(Boolean)
    .map((skill) => String(skill).trim())
    .filter(Boolean);
}

function getName(person) {
  return person?.name || person?.full_name || person?.email?.split("@")[0] || "Student";
}

function roleCategory(role) {
  const title = String(role?.role_title || "").toLowerCase();
  if (/machine learning|ml engineer|deep learning|data scientist|ai engineer|nlp|computer vision/.test(title)) return "machine-learning";
  if (/front[\s-]?end|web developer|react developer/.test(title)) return "frontend";
  if (/back[\s-]?end|api engineer|server[- ]side/.test(title)) return "backend";
  if (/ui.?ux|ux designer|ui designer|product designer|visual designer/.test(title)) return "design";
  if (/data analyst|data analytics|business intelligence/.test(title)) return "data";
  if (/research|researcher|bioinformatic/.test(title)) return "research";
  return "other";
}

function categoryColorVars(category) {
  const map = {
    frontend: { color: "var(--role-web)", soft: "var(--role-web-soft)", border: "var(--role-web-border)" },
    backend: { color: "var(--role-cloud)", soft: "var(--role-cloud-soft)", border: "var(--role-cloud-border)" },
    "machine-learning": { color: "var(--role-ml)", soft: "var(--role-ml-soft)", border: "var(--role-ml-border)" },
    design: { color: "var(--role-design)", soft: "var(--role-design-soft)", border: "var(--role-design-border)" },
    data: { color: "var(--role-research)", soft: "var(--role-research-soft)", border: "var(--role-research-border)" },
    research: { color: "var(--role-research)", soft: "var(--role-research-soft)", border: "var(--role-research-border)" },
  };
  return map[category] || { color: "var(--role-startup)", soft: "var(--role-startup-soft)", border: "var(--role-startup-border)" };
}

function skillTone(skill) {
  const token = normalizeSkill(skill);
  if (FRONTEND_SKILLS.has(token)) return categoryColorVars("frontend");
  if (BACKEND_SKILLS.has(token)) return categoryColorVars("backend");
  if (MACHINE_LEARNING_SKILLS.has(token)) return categoryColorVars("machine-learning");
  if (DESIGN_SKILLS.has(token)) return categoryColorVars("design");
  if (DATA_SKILLS.has(token)) return categoryColorVars("data");
  if (RESEARCH_SKILLS.has(token)) return categoryColorVars("research");
  return categoryColorVars("other");
}

function hasAnySkill(skills, skillSet) {
  return normalizeSkills(skills).some((skill) => skillSet.has(normalizeSkill(skill)));
}

function exactSkillMatch(skills, requiredSkill) {
  const target = normalizeSkill(requiredSkill);
  return normalizeSkills(skills).some((skill) => normalizeSkill(skill) === target);
}

function matchesRole(skills, role) {
  const category = roleCategory(role);
  const requiredSkills = normalizeSkills(role?.required_skills);

  if (category === "machine-learning") {
    return hasAnySkill(skills, MACHINE_LEARNING_SKILLS)
      && (!requiredSkills.length || requiredSkills.some((skill) => exactSkillMatch(skills, skill)));
  }
  if (category === "frontend") {
    return hasAnySkill(skills, FRONTEND_SKILLS)
      && (!requiredSkills.length || requiredSkills.some((skill) => exactSkillMatch(skills, skill)));
  }
  if (category === "backend") {
    return hasAnySkill(skills, BACKEND_SKILLS)
      && (!requiredSkills.length || requiredSkills.some((skill) => exactSkillMatch(skills, skill)));
  }
  if (category === "design") {
    return hasAnySkill(skills, DESIGN_SKILLS)
      && (!requiredSkills.length || requiredSkills.some((skill) => exactSkillMatch(skills, skill)));
  }
  if (category === "data") {
    return hasAnySkill(skills, DATA_SKILLS)
      && (!requiredSkills.length || requiredSkills.some((skill) => exactSkillMatch(skills, skill)));
  }
  if (category === "research") {
    return hasAnySkill(skills, RESEARCH_SKILLS)
      && (!requiredSkills.length || requiredSkills.some((skill) => exactSkillMatch(skills, skill)));
  }

  return requiredSkills.length
    ? requiredSkills.some((skill) => exactSkillMatch(skills, skill))
    : exactSkillMatch(skills, role?.role_title);
}

function skillCoversRequirement(personSkills, requirement) {
  const { skill, role } = requirement;
  const category = role ? roleCategory(role) : "other";
  const target = normalizeSkill(skill);
  const hasExact = exactSkillMatch(personSkills, skill);

  if (category === "machine-learning") {
    const hasMlEvidence = hasAnySkill(personSkills, MACHINE_LEARNING_SKILLS);
    if (target === "python") return hasExact && hasMlEvidence;
    if (MACHINE_LEARNING_SKILLS.has(target)) return hasMlEvidence;
    return hasExact && hasMlEvidence;
  }

  if (category === "frontend") {
    return hasExact && hasAnySkill(personSkills, FRONTEND_SKILLS);
  }
  if (category === "backend") {
    return hasExact && hasAnySkill(personSkills, BACKEND_SKILLS);
  }
  if (category === "design") {
    return hasExact && hasAnySkill(personSkills, DESIGN_SKILLS);
  }
  if (category === "data") {
    return hasExact && hasAnySkill(personSkills, DATA_SKILLS);
  }
  if (category === "research") {
    return hasExact && hasAnySkill(personSkills, RESEARCH_SKILLS);
  }
  return hasExact;
}

function matchReason(student, role) {
  const skills = normalizeSkills(student?.skills);
  const matched = normalizeSkills(role?.required_skills).find((skill) => exactSkillMatch(skills, skill));
  if (matched && matchesRole(skills, role)) return `Matches ${role.role_title} through ${matched}.`;
  const category = roleCategory(role);
  const categorySkill = skills.find((skill) => {
    const token = normalizeSkill(skill);
    if (category === "machine-learning") return MACHINE_LEARNING_SKILLS.has(token);
    if (category === "frontend") return FRONTEND_SKILLS.has(token);
    if (category === "backend") return BACKEND_SKILLS.has(token);
    if (category === "design") return DESIGN_SKILLS.has(token);
    if (category === "data") return DATA_SKILLS.has(token);
    if (category === "research") return RESEARCH_SKILLS.has(token);
    return false;
  });
  if (categorySkill && matchesRole(skills, role)) return `Relevant ${role.role_title} experience through ${categorySkill}.`;
  return "Review their profile to see whether their experience fits this role.";
}

function noProjectReason(student, profileSkills) {
  const studentSkills = normalizeSkills(student?.skills);
  const ownNormalized = new Set(profileSkills.map(normalizeSkill));
  const complementary = studentSkills.filter((skill) => !ownNormalized.has(normalizeSkill(skill)));
  if (complementary.length) {
    const shown = complementary.slice(0, 2).join(" and ");
    return { reason: `Brings ${shown} — ${complementary.length === 1 ? "a skill" : "skills"} you haven't listed.`, score: 2 };
  }
  const shared = studentSkills.filter((skill) => ownNormalized.has(normalizeSkill(skill)));
  if (shared.length) return { reason: `You both list ${shared.slice(0, 2).join(" and ")}.`, score: 1 };
  if (profileSkills.length && !studentSkills.length) {
    return { reason: `Your ${profileSkills.slice(0, 2).join(" and ")} skills give you a starting point; this student has not listed skills yet.`, score: 0 };
  }
  if (!profileSkills.length) return { reason: "Add skills to your profile to get recommendations based on your strengths.", score: 0 };
  return { reason: "A verified student in the Eluntra network.", score: 0 };
}

const GHOST_ROLES = [
  { role: "Frontend developer", skill: "React" },
  { role: "Backend developer", skill: "Node.js" },
  { role: "UI/UX designer", skill: "Figma" },
  { role: "ML engineer", skill: "Python" },
];

export default function Dashboard({
  profile,
  session,
  students = [],
  studentsLoading,
  studentsError,
  canAccessNetwork,
  onSearch,
  onViewStudent,
  onBrowseStudents,
  onEditProfile,
  onOpenProjects,
}) {
  const [query, setQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState(null);
  const [projectOptions, setProjectOptions] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [roles, setRoles] = useState([]);
  const [applications, setApplications] = useState([]);
  const [memberProfiles, setMemberProfiles] = useState([]);
  const [teamLoading, setTeamLoading] = useState(true);
  const [teamError, setTeamError] = useState("");
  const [inviteStates, setInviteStates] = useState({});
  const [recentlyFilledSeats, setRecentlyFilledSeats] = useState([]);
  const previousFilledRef = useRef({ projectId: "", keys: null });

  const userId = session?.user?.id;
  const profileSkills = normalizeSkills(profile?.skills);
  const selectedProject = useMemo(
    () => projectOptions.find((item) => item.id === selectedProjectId) || null,
    [projectOptions, selectedProjectId],
  );
  const isProjectOwner = Boolean(selectedProject && selectedProject.owner_id === userId);
  const projectDeadlinePassed = Boolean(
    selectedProject?.application_deadline
    && selectedProject.application_deadline < TODAY
  );
  const canInviteToProject = isProjectOwner
    && selectedProject?.status === "recruiting"
    && !projectDeadlinePassed;

  const loadProjectOptions = useCallback(async () => {
    if (!userId) {
      setProjectOptions([]);
      setSelectedProjectId("");
      setTeamLoading(false);
      return;
    }

    setTeamLoading(true);
    setTeamError("");

    const [ownedResult, acceptedResult] = await Promise.all([
      supabase.from("projects").select("*").eq("owner_id", userId).order("created_at", { ascending: false }),
      supabase.from("project_applications").select("project_id,created_at").eq("applicant_id", userId).eq("status", "accepted").order("created_at", { ascending: false }),
    ]);

    if (ownedResult.error || acceptedResult.error) {
      setTeamError((ownedResult.error || acceptedResult.error).message);
      setProjectOptions([]);
      setSelectedProjectId("");
      setTeamLoading(false);
      return;
    }

    const ownedProjects = ownedResult.data || [];
    const acceptedProjectIds = [...new Set((acceptedResult.data || []).map((row) => row.project_id))];
    let acceptedProjects = [];

    if (acceptedProjectIds.length) {
      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .in("id", acceptedProjectIds);
      if (error) {
        setTeamError(error.message);
        setTeamLoading(false);
        return;
      }
      const orderByAcceptedAt = new Map((acceptedResult.data || []).map((row) => [row.project_id, row.created_at]));
      acceptedProjects = (data || []).sort((a, b) => (
        new Date(orderByAcceptedAt.get(b.id) || b.created_at) - new Date(orderByAcceptedAt.get(a.id) || a.created_at)
      ));
    }

    const ownedIds = new Set(ownedProjects.map((item) => item.id));
    const options = [
      ...ownedProjects,
      ...acceptedProjects.filter((item) => !ownedIds.has(item.id)),
    ];

    setProjectOptions(options);
    setSelectedProjectId((current) => (
      current && options.some((item) => item.id === current)
        ? current
        : ownedProjects[0]?.id || acceptedProjects[0]?.id || ""
    ));
    if (!options.length) {
      setRoles([]);
      setApplications([]);
      setMemberProfiles([]);
      setTeamLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadProjectOptions();
  }, [loadProjectOptions]);

  const loadSelectedProject = useCallback(async () => {
    if (!selectedProjectId || !selectedProject) {
      setRoles([]);
      setApplications([]);
      setMemberProfiles([]);
      setSelectedRole(null);
      if (!teamError) setTeamLoading(false);
      return;
    }

    setTeamLoading(true);
    setTeamError("");
    setSelectedRole(null);
    setInviteStates({});

    const [roleResult, applicationResult] = await Promise.all([
      supabase.from("project_roles").select("*").eq("project_id", selectedProjectId).order("created_at", { ascending: true }),
      supabase.from("project_applications").select("id,project_id,role_id,applicant_id,invited_by,pitch,status,created_at").eq("project_id", selectedProjectId).order("created_at", { ascending: true }),
    ]);

    const queryError = roleResult.error || applicationResult.error;
    if (queryError) {
      setTeamError(queryError.message);
      setRoles([]);
      setApplications([]);
      setMemberProfiles([]);
      setTeamLoading(false);
      return;
    }

    const projectApplications = applicationResult.data || [];
    const acceptedIds = projectApplications
      .filter((item) => item.status === "accepted")
      .map((item) => item.applicant_id);
    const profileIds = [...new Set([selectedProject.owner_id, ...acceptedIds])];

    let profiles = [];
    if (profileIds.length) {
      const { data, error } = await supabase
        .from("profiles")
        .select("id,name,college,course,branch,year,skills")
        .in("id", profileIds);
      if (error) {
        setTeamError(`Project loaded, but member profiles could not be loaded: ${error.message}`);
        setTeamLoading(false);
        setRoles(roleResult.data || []);
        setApplications(projectApplications);
        setMemberProfiles([]);
        return;
      }
      profiles = data || [];
    }

    setRoles(roleResult.data || []);
    setApplications(projectApplications);
    setMemberProfiles(profiles);
    setTeamLoading(false);
  }, [selectedProjectId, selectedProject]);

  useEffect(() => {
    loadSelectedProject();
  }, [loadSelectedProject]);

  useEffect(() => {
    if (!selectedProjectId) return undefined;
    const channel = supabase
      .channel(`dashboard-team-${selectedProjectId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "project_applications", filter: `project_id=eq.${selectedProjectId}` },
        () => loadSelectedProject(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedProjectId, loadSelectedProject]);

  const acceptedApplications = useMemo(
    () => applications.filter((application) => application.status === "accepted"),
    [applications],
  );

  const profilesById = useMemo(
    () => Object.fromEntries(memberProfiles.map((person) => [person.id, person])),
    [memberProfiles],
  );

  useEffect(() => {
    const currentKeys = acceptedApplications.map((application) => `${application.role_id}:${application.applicant_id}`);
    const previous = previousFilledRef.current;

    if (previous.projectId !== selectedProjectId) {
      previousFilledRef.current = { projectId: selectedProjectId, keys: null, initialized: false };
      setRecentlyFilledSeats([]);
      return undefined;
    }

    if (teamLoading) {
      if (previous.initialized) {
        previousFilledRef.current = { projectId: selectedProjectId, keys: currentKeys, initialized: true };
      }
      return undefined;
    }

    if (!previous.initialized || previous.keys === null) {
      previousFilledRef.current = { projectId: selectedProjectId, keys: currentKeys, initialized: true };
      setRecentlyFilledSeats([]);
      return undefined;
    }

    const newKeys = currentKeys.filter((key) => !previous.keys.includes(key));
    previousFilledRef.current = { projectId: selectedProjectId, keys: currentKeys, initialized: true };
    if (!newKeys.length) return undefined;

    setRecentlyFilledSeats(newKeys);
    const timeout = window.setTimeout(() => setRecentlyFilledSeats([]), 850);
    return () => window.clearTimeout(timeout);
  }, [acceptedApplications, selectedProjectId, teamLoading]);

  const membersByRole = useMemo(() => {
    const grouped = {};
    acceptedApplications.forEach((application) => {
      (grouped[application.role_id] ||= []).push(application);
    });
    return grouped;
  }, [acceptedApplications]);

  const teamPeople = useMemo(() => {
    const ownerProfile = profilesById[selectedProject?.owner_id] || (
      selectedProject?.owner_id === userId ? profile : null
    );
    const members = acceptedApplications
      .map((application) => profilesById[application.applicant_id])
      .filter(Boolean);
    return [ownerProfile, ...members].filter(Boolean);
  }, [profilesById, selectedProject, userId, profile, acceptedApplications]);

  const coverageRequirements = useMemo(() => {
    const projectRequirements = normalizeSkills(selectedProject?.required_skills).map((skill) => ({
      key: `project:${normalizeSkill(skill)}`,
      skill,
      role: null,
    }));
    const roleRequirements = roles.flatMap((role) => normalizeSkills(role.required_skills).map((skill) => ({
      key: `${role.id}:${normalizeSkill(skill)}`,
      skill,
      role,
    })));
    const seen = new Set();
    return [...projectRequirements, ...roleRequirements].filter((item) => {
      if (seen.has(item.key)) return false;
      seen.add(item.key);
      return true;
    });
  }, [selectedProject, roles]);

  const coveredRequirements = useMemo(
    () => coverageRequirements.filter((requirement) => teamPeople.some(
      (person) => skillCoversRequirement(person.skills, requirement),
    )),
    [coverageRequirements, teamPeople],
  );
  const coveragePercent = coverageRequirements.length
    ? Math.round((coveredRequirements.length / coverageRequirements.length) * 100)
    : 0;

  const roleCandidates = useMemo(() => {
    if (!selectedRole) return [];
    return students
      .filter((student) => student.id !== userId)
      .filter((student) => !applications.some((application) => (
        application.role_id === selectedRole.id && application.applicant_id === student.id
      )))
      .filter((student) => matchesRole(student.skills, selectedRole))
      .slice(0, 8);
  }, [selectedRole, students, userId, applications]);

  const suggestions = useMemo(() => {
    const openRoles = roles.filter((role) => role.is_open && Number(role.spots_filled) < Number(role.spots_total));
    return students
      .filter((student) => student.id !== userId)
      .map((student) => {
        if (selectedProject) {
          const matchedRole = openRoles.find((role) => matchesRole(student.skills, role));
          if (matchedRole) {
            return {
              student,
              reason: matchReason(student, matchedRole),
              score: 3,
            };
          }
        }
        const personalMatch = noProjectReason(student, profileSkills);
        return {
          student,
          reason: selectedProject
            ? (personalMatch.score ? personalMatch.reason : "Could bring a complementary perspective to the project.")
            : personalMatch.reason,
          score: selectedProject ? personalMatch.score : personalMatch.score + (profileSkills.length ? 0 : -1),
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [students, userId, roles, selectedProject, profileSkills]);

  const boardSlots = useMemo(() => roles.flatMap((role) => {
    const accepted = membersByRole[role.id] || [];
    const filledCount = Math.max(accepted.length, Number(role.spots_filled) || 0);
    const totalSeats = Math.max(Number(role.spots_total) || 1, filledCount);
    return Array.from({ length: totalSeats }, (_, index) => ({
      role,
      index,
      application: accepted[index] || null,
      filled: index < filledCount,
      open: Boolean(role.is_open) && index >= filledCount && index < Number(role.spots_total),
    }));
  }), [roles, membersByRole]);

  async function inviteStudent(role, student) {
    if (!selectedProject || !canInviteToProject || !userId || !role.is_open) return;
    const key = `${role.id}:${student.id}`;
    setInviteStates((current) => ({ ...current, [key]: { status: "sending", message: "" } }));

    const invitationPitch = `The project owner invited you to join "${selectedProject.title}" as ${role.role_title}. Open Projects Hub to accept or decline this invitation.`;
    const { data, error } = await supabase
      .from("project_applications")
      .insert({
        project_id: selectedProject.id,
        role_id: role.id,
        applicant_id: student.id,
        invited_by: userId,
        pitch: invitationPitch,
        status: "invited",
      })
      .select("id,project_id,role_id,applicant_id,invited_by,pitch,status,created_at")
      .single();

    if (error) {
      const message = error.code === "23505"
        ? "This student already has an application or invitation for this role."
        : error.message;
      setInviteStates((current) => ({ ...current, [key]: { status: "error", message } }));
      return;
    }

    setApplications((current) => [...current, data]);
    setInviteStates((current) => ({ ...current, [key]: { status: "sent", message: "Invitation sent." } }));
  }

  function submitSearch(event) {
    event.preventDefault();
    onSearch?.({ queryText: query.trim() });
  }

  const ownerProfile = selectedProject
    ? profilesById[selectedProject.owner_id] || (selectedProject.owner_id === userId ? profile : null)
    : null;
  const ownerName = ownerProfile ? getName(ownerProfile) : (
    selectedProject?.owner_id === userId ? getName(profile) : "Project owner"
  );
  const profileNudgeNeeded = profileSkills.length === 0;
  const ownedSkillSet = new Set(profileSkills.map((skill) => String(skill).toLowerCase()));
  const ghostMissing = GHOST_ROLES.filter((item) => !ownedSkillSet.has(item.skill.toLowerCase()));
  const ghostOpenSeats = ghostMissing.slice(0, 3);
  const ghostCovered = GHOST_ROLES.length - ghostMissing.length;

  return (
    <div className="el-dashboard">
      <section className="team-board" aria-labelledby="team-board-title">
        {teamLoading ? (
          <div className="team-board-state" role="status">
            <span className="state-spinner" />Loading your project team…
          </div>
        ) : teamError ? (
          <div className="team-board-state team-board-error" role="alert">
            <strong>We couldn't load your team.</strong>
            <span>{teamError}</span>
            <button className="text-action" type="button" onClick={loadProjectOptions}>
              Try again <ArrowRightIcon size={15} />
            </button>
          </div>
        ) : !selectedProject ? (
          <div className="ghost-board">
            <div className="ghost-board-copy">
              <span className="board-title-row">Your team board</span>
              <h2 id="team-board-title">Start with an idea. Build your team.</h2>
              <p>Name a project and list the roles it needs. Each role becomes a seat, and Eluntra shows verified students who can fill it.</p>
              <button className="team-create-button" type="button" onClick={onOpenProjects}>
                Create your first team <ArrowRightIcon size={16} />
              </button>
            </div>
            <div className="ghost-board-preview" role="group" aria-label="Preview of a team board">
              <span className="ghost-tag">Preview</span>
              <div className="ghost-seats">
                <div className="team-person-slot ghost-seat">
                  <div className="person-orb current-person">
                    <Avatar name={getName(profile)} seed={userId} avatarId={profile?.avatar_id} size={46} radius={46} />
                  </div>
                  <strong>You</strong>
                  <span>{profileSkills[0] || "Your skills"}</span>
                </div>
                {ghostOpenSeats.map((seat, index) => (
                  <div className="team-person-slot ghost-seat ghost-open" key={seat.role} style={{ animationDelay: `${0.25 + index * 0.35}s` }}>
                    <span className="open-slot-orb"><span>+</span></span>
                    <strong>Needs {seat.role}</strong>
                    <span>{seat.skill}</span>
                  </div>
                ))}
              </div>
              <div className="ghost-coverage">
                <span>Your skills cover {ghostCovered} of {GHOST_ROLES.length} common roles</span>
                <div className="coverage-track"><span style={{ width: `${(ghostCovered / GHOST_ROLES.length) * 100}%` }} /></div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="team-board-heading">
              <div>
                <div className="board-title-row"><span className="board-status-dot" />Your project team</div>
                <h2 id="team-board-title">{selectedProject.title}</h2>
                <p>{selectedProject.summary}</p>
              </div>
              <div className="team-board-heading-actions">
                <span className="board-progress">{selectedProject.status?.replaceAll("_", " ") || "Project"}</span>
                {projectOptions.length > 1 && (
                  <label className="project-switcher-label">
                    <span>Switch project</span>
                    <select
                      className="project-switcher"
                      value={selectedProjectId}
                      onChange={(event) => setSelectedProjectId(event.target.value)}
                      aria-label="Choose a project for your team board"
                    >
                      {projectOptions.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.title}{item.owner_id === userId ? " · Owner" : " · Member"}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            </div>

            <div className="team-slots" role="group" aria-label={`Team roles for ${selectedProject.title}`}>
              <div className="team-person-slot">
                <div className="person-orb current-person">
                  <Avatar name={ownerName} seed={selectedProject.owner_id} avatarId={selectedProject.owner?.avatar_id} size={54} radius={54} />
                </div>
                <strong>{ownerName}</strong>
                <span>Project owner</span>
              </div>

              {boardSlots.map(({ role, index, application, filled, open }) => {
                const student = application
                  ? profilesById[application.applicant_id] || students.find((person) => person.id === application.applicant_id)
                  : null;
                const roleKey = `${role.id}-${index}`;
                const roleTone = categoryColorVars(roleCategory(role));
                const requiredSkillText = normalizeSkills(role.required_skills).join(" · ") || "Skills to be agreed";
                const label = filled ? (student ? getName(student) : "Team member") : open ? `Needs ${role.role_title}` : "Seat closed";

                if (filled) {
                  return (
                    <div
                      className="team-person-slot filled-team-person-slot"
                      key={roleKey}
                      style={{
                        "--slot-color": roleTone.color,
                        "--slot-soft": roleTone.soft,
                        "--slot-border": roleTone.border,
                      }}
                    >
                      <span className={`filled-slot-orb ${application && recentlyFilledSeats.includes(`${role.id}:${application.applicant_id}`) ? "just-filled" : ""}`}>
                        <Avatar name={getName(student)} seed={student?.id || roleKey} avatarId={student?.avatar_id} size={54} radius={54} />
                      </span>
                      <strong>{label}</strong>
                      <span>{role.role_title}</span>
                    </div>
                  );
                }

                return (
                  <button
                    className={`team-person-slot open-team-slot ${selectedRole?.id === role.id && open ? "slot-selected" : ""} ${!open ? "closed-team-slot" : ""}`}
                    type="button"
                    key={roleKey}
                    style={{
                      "--slot-color": roleTone.color,
                      "--slot-soft": roleTone.soft,
                      "--slot-border": roleTone.border,
                    }}
                    onClick={() => open && setSelectedRole(role)}
                    aria-pressed={selectedRole?.id === role.id && open}
                    disabled={!open}
                  >
                    <span className="open-slot-orb"><span>{open ? "+" : "—"}</span></span>
                    <strong>{label}</strong>
                    <span className="slot-action">{requiredSkillText}</span>
                  </button>
                );
              })}
            </div>

            <div className="team-board-footer">
              <div className="coverage-copy">
                <strong>Required skills covered</strong>
                <span>{coveredRequirements.length} of {coverageRequirements.length} required skills covered</span>
              </div>
              <div className="coverage-track" aria-label={`${coveragePercent}% of required skills covered`}>
                <span style={{ width: `${coveragePercent}%` }} />
              </div>
              <button type="button" className="text-action" onClick={onOpenProjects}>
                Manage project <ArrowRightIcon size={15} />
              </button>
            </div>

            {selectedRole && (
              <div className="slot-match-panel" aria-live="polite">
                <div className="slot-match-heading">
                  <div>
                    <span className="dashboard-kicker">Open role</span>
                    <h3>Students for {selectedRole.role_title}</h3>
                    <p className="slot-required-skills">
                      Required skills: {normalizeSkills(selectedRole.required_skills).join(", ") || "To be agreed"}
                    </p>
                  </div>
                  <button type="button" className="close-slot" onClick={() => setSelectedRole(null)} aria-label="Close role matches">×</button>
                </div>

                {!canAccessNetwork ? (
                  <p className="panel-empty">Student discovery is available after your student verification is approved.</p>
                ) : studentsLoading ? (
                  <p className="panel-empty" role="status">Finding students with matching skills…</p>
                ) : studentsError ? (
                  <p className="panel-empty" role="alert">We couldn't load matching students. Try again later.</p>
                ) : roleCandidates.length ? (
                  roleCandidates.map((student) => {
                    const key = `${selectedRole.id}:${student.id}`;
                    const inviteState = inviteStates[key] || { status: "idle", message: "" };
                    return (
                      <div className="slot-candidate" key={student.id}>
                        <button
                          type="button"
                          className="candidate-profile-link"
                          onClick={() => onViewStudent?.(student)}
                        >
                          <Avatar name={getName(student)} seed={student.id} avatarId={student.avatar_id} size={38} radius={38} />
                          <span>
                            <strong>{getName(student)}</strong>
                            <small>{matchReason(student, selectedRole)}</small>
                          </span>
                          <span className="candidate-view-label">View profile</span>
                        </button>
                        {isProjectOwner && (
                          <div className="candidate-invite-wrap">
                            {canInviteToProject ? (
                              <button
                                type="button"
                                className="candidate-invite-button"
                                disabled={inviteState.status === "sending" || inviteState.status === "sent"}
                                onClick={() => inviteStudent(selectedRole, student)}
                              >
                                {inviteState.status === "sending" ? "Sending…" : inviteState.status === "sent" ? "Sent" : inviteState.status === "error" ? "Retry invite" : "Invite"}
                              </button>
                            ) : (
                              <span className="invite-feedback">Invites closed</span>
                            )}
                            {inviteState.status === "error" && <small className="invite-feedback invite-error" role="alert">{inviteState.message}</small>}
                            {inviteState.status === "sent" && <small className="invite-feedback" role="status">{inviteState.message}</small>}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <p className="panel-empty">No matching verified students are in the currently loaded directory.</p>
                )}

                {canAccessNetwork && (
                  <button
                    type="button"
                    className="text-action"
                    onClick={() => onSearch?.({ skill: normalizeSkills(selectedRole.required_skills)[0] || selectedRole.role_title })}
                  >
                    Search all students <ArrowRightIcon size={14} />
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </section>

      <section className="suggested-section">
        <div className="suggested-heading">
          <div>
            <h3>Suggested collaborators</h3>
            <p>
              {selectedProject
                ? "Verified students who could help fill the roles on this project."
                : "People whose skills connect with the strengths on your profile."}
            </p>
          </div>
          {canAccessNetwork && (
            <button className="text-action" type="button" onClick={onBrowseStudents}>
              Browse students <ArrowRightIcon size={15} />
            </button>
          )}
        </div>

        {!canAccessNetwork ? (
          <div className="dashboard-empty">
            <div className="empty-symbol"><UsersIcon size={22} /></div>
            <div>
              <strong>Collaborator discovery is locked</strong>
              <p>Once your student verification is approved, you can find people for your projects.</p>
            </div>
          </div>
        ) : studentsLoading ? (
          <div className="suggestion-loading" role="status">Loading verified collaborators…</div>
        ) : studentsError ? (
          <div className="dashboard-empty" role="alert">
            <strong>Suggestions aren't available</strong><p>{studentsError}</p>
          </div>
        ) : suggestions.length ? (
          <div className="suggestion-list">
            {suggestions.map(({ student, reason }) => (
              <article className="suggestion-row" key={student.id}>
                <Avatar name={getName(student)} seed={student.id} avatarId={student.avatar_id} size={48} radius={48} />
                <div className="suggestion-person">
                  <strong>{getName(student)}</strong>
                  <span>{student.branch || student.course || "Student"}{student.college ? ` · ${student.college}` : ""}</span>
                  <div className="suggestion-skills">
                    {normalizeSkills(student.skills).slice(0, 3).map((skill) => {
                      const tone = skillTone(skill);
                      return (
                        <span
                          key={skill}
                          style={{
                            color: tone.color,
                            background: tone.soft,
                            borderColor: tone.border,
                          }}
                        >
                          {skill}
                        </span>
                      );
                    })}
                  </div>
                </div>
                <div className="suggestion-reason"><UsersIcon size={15} /><span>{reason}</span></div>
                <button
                  className="suggestion-open"
                  type="button"
                  onClick={() => onViewStudent?.(student)}
                  aria-label={`View ${getName(student)}'s profile`}
                >
                  <ArrowRightIcon size={17} />
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="dashboard-empty">
            <div className="empty-symbol"><UsersIcon size={22} /></div>
            <div>
              <strong>No collaborator suggestions yet</strong>
              <p>Explore verified students or add skills to your profile to get more relevant matches.</p>
              <button className="text-action" type="button" onClick={onBrowseStudents}>Explore students <ArrowRightIcon size={14} /></button>
            </div>
          </div>
        )}
      </section>

      <section className="dashboard-search-section">
        <div>
          <h3>Find the skill your team needs</h3>
          <p>Search verified students by a skill, tool or area of interest.</p>
        </div>
        <form className="dashboard-search" onSubmit={submitSearch}>
          <SearchIcon size={19} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try ‘React’, ‘research’ or ‘product design’"
            aria-label="Search students by skill or interest"
          />
          <button type="submit">Find people <ArrowRightIcon size={15} /></button>
        </form>
        <div className="popular-skills">
          <span>Popular skills</span>
          {POPULAR_SKILLS.map((skill) => (
            <button key={skill} type="button" onClick={() => onSearch?.({ skill })}>{skill}</button>
          ))}
        </div>
      </section>

      {profileNudgeNeeded && (
        <section className="profile-nudge">
          <div>
            <span className="nudge-mark">+</span>
            <div>
              <strong>Add skills to your profile</strong>
              <p>Students can find you more easily when your skills are up to date.</p>
            </div>
          </div>
          <button type="button" onClick={onEditProfile}>Add your skills <ArrowRightIcon size={15} /></button>
        </section>
      )}
    </div>
  );
}