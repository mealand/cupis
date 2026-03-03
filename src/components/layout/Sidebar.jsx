import { useAuth } from "../../context/AuthContext";
import theme from "../../theme";

const NAV_ITEMS = [
  {
    id:        "dashboard",
    label:     "Dashboard",
    icon:      "⬡",
    roles:     ["field_officer", "area_controller", "zonal_commander",
                "national_commander", "administrator"],
  },
  {
    id:        "cases",
    label:     "Case Management",
    icon:      "📁",
    roles:     ["field_officer", "area_controller", "zonal_commander",
                "national_commander", "administrator"],
  },
  {
    id:        "suspects",
    label:     "Suspects & Offenders",
    icon:      "👤",
    roles:     ["field_officer", "area_controller", "zonal_commander",
                "national_commander", "administrator"],
  },
  {
    id:        "evidence",
    label:     "Evidence & Seizures",
    icon:      "🔐",
    roles:     ["field_officer", "area_controller", "zonal_commander",
                "national_commander", "administrator"],
  },
  {
    id:        "officers",
    label:     "Officers & Units",
    icon:      "🪪",
    roles:     ["area_controller", "zonal_commander",
                "national_commander", "administrator"],
  },
  {
    id:        "analytics",
    label:     "Visual Analytics",
    icon:      "📈",
    roles:     ["area_controller", "zonal_commander",
                "national_commander", "administrator"],
  },
  {
    id:        "reports",
    label:     "Reports",
    icon:      "📄",
    roles:     ["area_controller", "zonal_commander",
                "national_commander", "administrator"],
  },
  {
    id:    "user_management",
    label: "User Management",
    icon:  "👥",
    roles: ["administrator"],
},
];

// Role display config
const ROLE_CONFIG = {
  field_officer:      { label: "Field Officer",      color: theme.accent   },
  area_controller:    { label: "Area Controller",    color: theme.success  },
  zonal_commander:    { label: "Zonal Commander",    color: theme.gold     },
  national_commander: { label: "National Commander", color: "#FF6B35"      },
  administrator:      { label: "Administrator",      color: theme.danger   },
};

export default function Sidebar({ page, setPage }) {
  const { officer, role, zone, currentZone, areaCommand } = useAuth();

  const avatarInitials = officer?.avatar_initials ?? "??";
  const fullName       = officer?.full_name       ?? "Unknown Officer";
  const rankDisplay    = officer?.rank            ?? "";
  const roleConfig     = ROLE_CONFIG[role]        ?? { label: "Unknown", color: theme.textMuted };

  // Zone display — user_profiles zone for commanders,
  // current deployment zone for field officers
  const displayZone = zone?.name ?? currentZone?.name ?? null;

  const visibleItems = NAV_ITEMS.filter(n => n.roles.includes(role));

  return (
    <div className="sidebar">
      {/* Logo */}
      <div className="logo-area">
        <div className="logo-badge">
          <div className="logo-icon">CU</div>
          <div>
            <div className="logo-title">CUPIS</div>
            <div className="logo-sub">Nigeria Customs Police</div>
          </div>
        </div>
        <div className="status-pill">
          <div className="status-dot" /> SYSTEM ONLINE
        </div>
      </div>

      {/* Zone indicator */}
      {displayZone && (
        <div style={{
          padding: "8px 16px",
          borderBottom: `1px solid ${theme.border}`,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}>
          <div style={{
            width: 6, height: 6,
            borderRadius: "50%",
            background: roleConfig.color,
            boxShadow: `0 0 6px ${roleConfig.color}`,
            flexShrink: 0,
          }} />
          <div>
            <div style={{
              fontSize: 11,
              fontWeight: 600,
              color: roleConfig.color,
              fontFamily: "'Rajdhani', sans-serif",
              letterSpacing: 1,
            }}>
              {displayZone}
            </div>
            {areaCommand && (
              <div style={{
                fontSize: 9,
                color: theme.textMuted,
                fontFamily: "'Share Tech Mono', monospace",
                letterSpacing: 0.5,
              }}>
                {areaCommand}
              </div>
            )}
          </div>
        </div>
      )}

      {/* National visibility badge */}
      {(role === "national_commander" || role === "administrator") && (
        <div style={{
          padding: "8px 16px",
          borderBottom: `1px solid ${theme.border}`,
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}>
          <div style={{
            width: 6, height: 6,
            borderRadius: "50%",
            background: roleConfig.color,
            boxShadow: `0 0 6px ${roleConfig.color}`,
            flexShrink: 0,
          }} />
          <div style={{
            fontSize: 11,
            fontWeight: 600,
            color: roleConfig.color,
            fontFamily: "'Rajdhani', sans-serif",
            letterSpacing: 1,
          }}>
            NATIONAL VISIBILITY
          </div>
        </div>
      )}

      {/* Nav */}
      <div className="nav-section">
        <div className="nav-label">Navigation</div>
        {visibleItems.map(n => (
          <div
            key={n.id}
            className={`nav-item${page === n.id ? " active" : ""}`}
            onClick={() => setPage(n.id)}
          >
            <span className="nav-icon">{n.icon}</span>
            {n.label}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="officer-card">
          <div
            className="officer-avatar"
            style={{ background: `linear-gradient(135deg, ${roleConfig.color}60, ${roleConfig.color}30)`, color: roleConfig.color }}
          >
            {avatarInitials}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="officer-name">
              {rankDisplay} {fullName}
            </div>
            <div className="officer-rank" style={{ color: roleConfig.color }}>
              {roleConfig.label}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}