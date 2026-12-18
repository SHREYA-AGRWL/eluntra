import Dashboard from "../components/Dashboard";

export default function OverviewPage({
  profile,
  session,
  students,
  studentsLoading,
  studentsError,
  canAccessNetwork = true,
  onSearch,
  onViewStudent,
  onBrowseStudents,
  onEditProfile,
  onOpenProjects,
}) {
  return (
    <Dashboard
      profile={profile}
      session={session}
      students={students}
      studentsLoading={studentsLoading}
      studentsError={studentsError}
      canAccessNetwork={canAccessNetwork}
      onSearch={onSearch}
      onViewStudent={onViewStudent}
      onBrowseStudents={onBrowseStudents}
      onEditProfile={onEditProfile}
      onOpenProjects={onOpenProjects}
    />
  );
}
