import "./Sidebar.css";

interface SidebarProps {
  view: string;
  entryCount: number;
  onNavigate: (view: string) => void;
  onLogToday: () => void;
  onExport: () => void;
}

export function Sidebar({ view, entryCount, onNavigate, onLogToday, onExport }: SidebarProps) {
  return (
    <nav className="sidebar" aria-label="Main navigation">
      <div className="logo">
        <div className="logo-name serif">Vitalis</div>
        <div className="logo-sub">Condition Tracker</div>
      </div>

      <div className="nav-group">
        <div className="nav-group-label">Overview</div>
        {(["dashboard", "trends", "log"] as const).map(v => (
          <button
            key={v}
            className={`nav-item ${view === v ? "active" : ""}`}
            onClick={() => onNavigate(v)}
          >
            <div className="nav-dot" />
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>

      <div className="nav-group">
        <div className="nav-group-label">Quick actions</div>
        <button className="nav-item" onClick={onLogToday}>
          <div className="nav-dot" />Log today
        </button>
        <button className="nav-item" onClick={onExport}>
          <div className="nav-dot" />Export data
        </button>
      </div>

      <div className="sidebar-footer">
        <div className="user-row">
          <div className="avatar" aria-hidden="true">EL</div>
          <div>
            <div className="user-name">Evan Li</div>
            <div className="user-cond">{entryCount} entries logged</div>
          </div>
        </div>
      </div>
    </nav>
  );
}