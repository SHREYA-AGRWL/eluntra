import { useEffect, useMemo, useState } from "react";
import { CloseIcon, SearchIcon } from "../components/Icons";
import StudentCard, { formatAcademicStatus } from "../components/StudentCard";
import { EmptyState, StudentSkeletonGrid } from "../components/UiStates";
import { QUICK_DISCOVER_SKILLS } from "../data/appConfig";

export default function StudentsPage({
  students,
  studentsLoading,
  studentsError,
  currentUserId,
  currentUserSkills = [],
  connectionRequests,
  connectionActionLoading,
  onConnect,
  onViewProfile,
  onMessage,
  onOpenConnections,
  initialFilter = null,
}) {
  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("All branches");
  const [yearFilter, setYearFilter] = useState("All years");
  const [availabilityFilter, setAvailabilityFilter] = useState("All availability");
  const [skillFilter, setSkillFilter] = useState("All skills");

  useEffect(() => {
    if (!initialFilter) return;
    setSearch(initialFilter.queryText || "");
    setSkillFilter(initialFilter.skill || "All skills");
    setBranchFilter("All branches");
    setYearFilter("All years");
    setAvailabilityFilter("All availability");
  }, [initialFilter]);

  const branches = useMemo(
    () =>
      [...new Set(students.map((student) => student.branch).filter(Boolean))].sort(),
    [students]
  );

  const years = useMemo(
    () =>
      [
        ...new Set(
          students
            .map((student) => student.year)
            .filter((year) => year !== null && year !== undefined && year !== "")
            .map(String)
        ),
      ].sort(),
    [students]
  );

  const otherStudents = useMemo(
    () => students.filter((student) => student.id !== currentUserId),
    [students, currentUserId]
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
        (Array.isArray(student.skills) && student.skills.includes(skillFilter));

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

  function resetFilters() {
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

  return (
    <div className="animate-in page-stack">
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
              onClick={resetFilters}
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
                  {formatAcademicStatus(year)}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span className="field-label">Availability</span>
            <select
              className="select"
              value={availabilityFilter}
              onChange={(event) => setAvailabilityFilter(event.target.value)}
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
            className={`filter-pill ${skillFilter === "All skills" ? "is-active" : ""}`}
            onClick={() => setSkillFilter("All skills")}
          >
            All skills
          </button>
          {QUICK_DISCOVER_SKILLS.map((skill) => (
            <button
              key={skill}
              type="button"
              className={`filter-pill ${skillFilter === skill ? "is-active" : ""}`}
              onClick={() =>
                setSkillFilter((cur) => (cur === skill ? "All skills" : skill))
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
          {currentUserSkills.length > 0 && (
            <span className="discovery-hint">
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
                onClick={resetFilters}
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
    </div>
  );
}
