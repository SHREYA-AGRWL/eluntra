import { NavLink } from "react-router-dom";
import { Avatar, BrandLogo } from "./BrandLogo";
import { CloseIcon, EditIcon, LogOutIcon } from "./Icons";
import { pathFromSection } from "../data/appConfig";

const NAV_GROUPS = ["Overview", "Find", "Build", "Talk", "Administration"];

export function AppSidebar({
  visibleNavItems,
  mobileMenuOpen,
  onCloseMobileMenu,
  profile,
  session,
  incomingRequestsCount,
  unreadMessagesCount = 0,
  onOpenProfileEditor,
  onSignOut,
  onNavigate,
}) {
  return (
    <>
      {mobileMenuOpen && (
        <button
          type="button"
          className="sidebar-scrim"
          aria-label="Close navigation menu"
          onClick={onCloseMobileMenu}
        />
      )}

      <aside className={`app-sidebar ${mobileMenuOpen ? "is-open" : ""}`}>
        <div className="sidebar-top">
          <BrandLogo dark showTagline={false} />
          <button
            type="button"
            className="sidebar-close-btn"
            aria-label="Close navigation menu"
            onClick={onCloseMobileMenu}
          >
            <CloseIcon size={17} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_GROUPS.map((group) => {
            const items = visibleNavItems.filter(
              (item) => (item.group || "Workspace") === group
            );
            if (!items.length) return null;

            return (
              <div className="sidebar-nav-group" key={group}>
                {group !== "Overview" && (
                  <p className="sidebar-group-label">{group}</p>
                )}
                {items.map((item) => {
                  const Icon = item.icon;
                  const targetPath = item.path || pathFromSection(item.id);
                  const badgeCount =
                    item.id === "connections"
                      ? incomingRequestsCount
                      : item.id === "messages"
                        ? unreadMessagesCount
                        : 0;

                  return (
                    <NavLink
                      key={item.id}
                      to={targetPath}
                      className={({ isActive }) =>
                        `sidebar-nav-btn ${isActive ? "is-active" : ""}`
                      }
                      onClick={() => onNavigate?.(item.id)}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                      {badgeCount > 0 && (
                        <span className="sidebar-badge">{badgeCount}</span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-user-box">
          <div className="sidebar-user-row">
            <Avatar
              name={profile.name || session.user.email || "Student"}
              seed={session.user.id}
              avatarId={profile.avatar_id}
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
              onClick={onOpenProfileEditor}
            >
              <EditIcon size={14} />
              Profile
            </button>
            <button
              type="button"
              className="btn btn-ghost-dark btn-sm"
              onClick={onSignOut}
            >
              <LogOutIcon size={14} />
              Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export function AppBottomNav({
  visibleNavItems,
  incomingRequestsCount,
  unreadMessagesCount = 0,
  onNavigate,
}) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
      {visibleNavItems.map((item) => {
        const Icon = item.icon;
        const targetPath = item.path || pathFromSection(item.id);
        const badgeCount =
          item.id === "connections"
            ? incomingRequestsCount
            : item.id === "messages"
              ? unreadMessagesCount
              : 0;

        return (
          <NavLink
            key={item.id}
            to={targetPath}
            className={({ isActive }) =>
              `mobile-tab-btn ${isActive ? "is-active" : ""}`
            }
            onClick={() => onNavigate?.(item.id)}
          >
            <span className="mobile-tab-pill">
              <Icon size={18} />
            </span>
            <span>{item.shortLabel}</span>
            {badgeCount > 0 && (
              <span className="mobile-tab-badge">{badgeCount}</span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
