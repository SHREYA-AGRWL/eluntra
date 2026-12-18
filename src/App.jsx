import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  ADMIN_NAV_ITEM,
  INTEREST_OPTIONS,
  NAV_ITEMS,
  SKILL_OPTIONS,
  pathFromSection,
  sectionFromPath,
} from "./data/appConfig";
import { useDirectMessages } from "./hooks/useDirectMessages";
import { useWorkspaceData } from "./hooks/useWorkspaceData";
import { supabase } from "./supabase";
import Auth from "./Auth";
import { AppBottomNav, AppSidebar } from "./components/AppSidebar";
import AppTopbar from "./components/AppTopbar";
import { BrandLogo } from "./components/BrandLogo";
import ProfileWizardModal from "./components/ProfileWizardModal";
import StudentProfileModal from "./components/StudentProfileModal";
import "./App.css";

const OverviewPage = lazy(() => import("./pages/OverviewPage"));
const StudentsPage = lazy(() => import("./pages/StudentsPage"));
const ConnectionsPage = lazy(() => import("./pages/ConnectionsPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const ProjectsHub = lazy(() => import("./components/ProjectsHub"));
const ProjectArchitect = lazy(() => import("./components/ProjectArchitect"));
const ShowcaseHub = lazy(() => import("./components/ShowcaseHub"));
const EventsHub = lazy(() => import("./components/EventsHub"));
const MessagesView = lazy(() => import("./components/MessagesView"));

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const activeSection = sectionFromPath(location.pathname);

  const [session, setSession] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [passwordRecovery, setPasswordRecovery] = useState(
    () => new URLSearchParams(window.location.search).get("password-recovery") === "1"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [studentInitialFilter, setStudentInitialFilter] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profileStep, setProfileStep] = useState(1);
  const [toast, setToast] = useState("");

  const userId = session?.user?.id || "";
  const isAdmin = session?.user?.app_metadata?.role === "admin";

  const handleNeedProfile = useCallback(() => {
    setShowProfileForm(true);
  }, []);

  const workspace = useWorkspaceData({
    userId,
    isAdmin,
    onToast: setToast,
    onNeedProfile: handleNeedProfile,
  });

  const dm = useDirectMessages({
    userId,
    isAdmin,
    students: workspace.students,
    connectionRequests: workspace.connectionRequests,
  });

  useEffect(() => {
    let mounted = true;
    async function initializeSession() {
      const { data, error } = await supabase.auth.getSession();
      if (!mounted) return;
      if (error) console.error("Session loading failed:", error.message);
      setSession(data?.session ?? null);
      setSessionLoading(false);
    }
    initializeSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;
      if (event === "PASSWORD_RECOVERY") setPasswordRecovery(true);
      setSession(newSession);
      setSessionLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const navigateTo = useCallback(
    (section) => {
      navigate(pathFromSection(section));
      setSelectedStudent(null);
      setMobileMenuOpen(false);
    },
    [navigate]
  );

  function openChat(student) {
    dm.selectChat(student);
    navigate("/messages");
    setSelectedStudent(null);
    setMobileMenuOpen(false);
  }

  function exploreWithQuery({ queryText = "", skill = "All skills" }) {
    setStudentInitialFilter({ queryText, skill, nonce: Date.now() });
    navigateTo("discover");
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) {
      setToast(`Couldn't sign out: ${error.message}`);
    } else {
      navigate("/overview");
      dm.setActiveChat(null);
      setMobileMenuOpen(false);
      setToast("Signed out.");
    }
  }

  const openProfileEditor = () => {
    setProfileStep(1);
    setShowProfileForm(true);
    setMobileMenuOpen(false);
  };

  const closeOverlayState = () => {
    setSelectedStudent(null);
    setMobileMenuOpen(false);
  };

  const visibleNavItems = isAdmin ? [...NAV_ITEMS, ADMIN_NAV_ITEM] : NAV_ITEMS;
  const pageTitle = visibleNavItems.find((item) => item.id === activeSection)?.label || "Overview";

  if (sessionLoading) {
    return (
      <div className="app-loading-shell">
        <div className="card app-loading-card">
          <BrandLogo showTagline={false} />
          <p className="app-loading-copy">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (passwordRecovery) {
    return (
      <Auth
        passwordRecovery
        onPasswordRecoveryComplete={() => {
          setPasswordRecovery(false);
          navigate(location.pathname, { replace: true });
        }}
      />
    );
  }

  if (!session) return <Auth />;

  return (
    <div className="app-shell">
      <AppSidebar
        visibleNavItems={visibleNavItems}
        mobileMenuOpen={mobileMenuOpen}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
        profile={workspace.profile}
        session={session}
        incomingRequestsCount={workspace.incomingRequests.length}
        unreadMessagesCount={dm.totalUnreadMessages}
        onOpenProfileEditor={openProfileEditor}
        onSignOut={signOut}
        onNavigate={closeOverlayState}
      />

      <div className="app-main">
        <AppTopbar
          activeSection={activeSection}
          pageTitle={pageTitle}
          college={workspace.profile.college}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onEditProfile={openProfileEditor}
        />

        <main className="app-content">
          {workspace.profileLoading && (
            <div className="card profile-loading-banner">Loading your profile...</div>
          )}

          <Suspense fallback={<div className="page-loading" role="status">Loading…</div>}>
            <Routes>
              <Route
                path="/overview"
                element={
                  <OverviewPage
                    profile={workspace.profile}
                    session={session}
                    students={workspace.otherStudents}
                    studentsLoading={workspace.studentsLoading}
                    studentsError={workspace.studentsError}
                    onSearch={exploreWithQuery}
                    onViewStudent={setSelectedStudent}
                    onBrowseStudents={() => navigateTo("discover")}
                    onEditProfile={openProfileEditor}
                    onOpenProjects={() => navigateTo("projects")}
                  />
                }
              />
              <Route
                path="/students"
                element={
                  <StudentsPage
                    students={workspace.students}
                    studentsLoading={workspace.studentsLoading}
                    studentsError={workspace.studentsError}
                    currentUserId={userId}
                    currentUserSkills={workspace.profile.skills}
                    connectionRequests={workspace.connectionRequests}
                    connectionActionLoading={workspace.connectionActionLoading}
                    onConnect={workspace.sendConnectionRequest}
                    onViewProfile={setSelectedStudent}
                    onMessage={openChat}
                    onOpenConnections={() => navigateTo("connections")}
                    initialFilter={studentInitialFilter}
                  />
                }
              />
              <Route
                path="/projects"
                element={<ProjectsHub userId={userId} onDiscover={() => navigateTo("discover")} />}
              />
              <Route path="/architect" element={<ProjectArchitect userId={userId} />} />
              <Route path="/showcase" element={<ShowcaseHub userId={userId} />} />
              <Route path="/events" element={<EventsHub userId={userId} canPublish />} />
              <Route
                path="/connections"
                element={
                  <ConnectionsPage
                    students={workspace.students}
                    currentUserId={userId}
                    currentUserSkills={workspace.profile.skills}
                    connectionRequests={workspace.connectionRequests}
                    incomingRequests={workspace.incomingRequests}
                    sentRequests={workspace.sentRequests}
                    connectedStudents={dm.connectedStudents}
                    connectionsLoading={workspace.connectionsLoading}
                    connectionActionLoading={workspace.connectionActionLoading}
                    onRespond={workspace.respondToConnectionRequest}
                    onConnect={workspace.sendConnectionRequest}
                    onViewProfile={setSelectedStudent}
                    onMessage={openChat}
                    onBrowseStudents={() => navigateTo("discover")}
                    onOpenConnections={() => navigateTo("connections")}
                  />
                }
              />
              <Route
                path="/messages"
                element={
                  <MessagesView
                    connectedStudents={dm.connectedStudents}
                    activeChat={dm.activeChat}
                    onSelectChat={openChat}
                    onClearActiveChat={() => dm.setActiveChat(null)}
                    onViewProfile={setSelectedStudent}
                    onGoDiscover={() => navigateTo("discover")}
                    messages={dm.messages}
                    messagesLoading={dm.messagesLoading}
                    messagesError={dm.messagesError}
                    messageDraft={dm.messageDraft}
                    setMessageDraft={dm.setMessageDraft}
                    messageSending={dm.messageSending}
                    onSendMessage={dm.sendMessage}
                    currentUserId={userId}
                  />
                }
              />
              {isAdmin && (
                <Route
                  path="/admin"
                  element={
                    <AdminPage
                      session={session}
                      isAdmin={isAdmin}
                      onInstitutionsRefresh={workspace.refreshInstitutions}
                      onToast={setToast}
                    />
                  }
                />
              )}
              <Route path="/" element={<Navigate to="/overview" replace />} />
              <Route path="*" element={<Navigate to="/overview" replace />} />
            </Routes>
          </Suspense>
        </main>
      </div>

      <AppBottomNav
        visibleNavItems={visibleNavItems}
        incomingRequestsCount={workspace.incomingRequests.length}
        unreadMessagesCount={dm.totalUnreadMessages}
        onNavigate={closeOverlayState}
      />

      <ProfileWizardModal
        open={showProfileForm}
        profile={workspace.profile}
        setProfile={workspace.setProfile}
        profileExists={workspace.profileExists}
        profileStep={profileStep}
        setProfileStep={setProfileStep}
        saving={workspace.saving}
        skillOptions={SKILL_OPTIONS}
        interestOptions={INTEREST_OPTIONS}
        institutions={workspace.institutions}
        onToggleArrayValue={workspace.toggleArrayValue}
        onSave={(event) =>
          workspace.saveProfile(event, profileStep, () => {
            setShowProfileForm(false);
            setProfileStep(1);
          })
        }
        onClose={() => {
          setShowProfileForm(false);
          setProfileStep(1);
        }}
        onToast={setToast}
        onRequestInstitution={workspace.requestInstitution}
      />

      <StudentProfileModal
        student={selectedStudent}
        currentUserId={userId}
        currentUserSkills={workspace.profile.skills}
        connectionRequests={workspace.connectionRequests}
        connectionActionLoading={workspace.connectionActionLoading}
        onClose={() => setSelectedStudent(null)}
        onConnect={workspace.sendConnectionRequest}
        onRespond={workspace.respondToConnectionRequest}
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
