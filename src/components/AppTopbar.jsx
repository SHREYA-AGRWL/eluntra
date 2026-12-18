import { EditIcon, MenuIcon } from "./Icons";
import { PAGE_SUBTITLES } from "../data/appConfig";

export default function AppTopbar({
  activeSection,
  pageTitle,
  college,
  onOpenMobileMenu,
  onEditProfile,
}) {
  return (
    <header className="app-topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-menu-btn"
          aria-label="Open navigation menu"
          onClick={onOpenMobileMenu}
        >
          <MenuIcon size={20} />
        </button>

        <div className="topbar-title-group">
          <h1>{pageTitle}</h1>
          <p className="topbar-subtitle">
            {PAGE_SUBTITLES[activeSection] || PAGE_SUBTITLES.overview}
          </p>
        </div>
      </div>

      <div className="topbar-right">
        {activeSection === "overview" && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onEditProfile}
          >
            <EditIcon size={14} />
            Edit profile
          </button>
        )}
      </div>
    </header>
  );
}
