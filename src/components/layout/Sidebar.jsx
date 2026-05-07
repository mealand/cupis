import { useAuth } from "../../context/AuthContext";
import ncsCrest    from "../../assets/ncs-crest.png";
import theme       from "../../theme";

const NAV_ITEMS = [
  {
    id:    "dashboard",
    label: "Dashboard",
    icon:  "⬡",
    roles: ["field_officer", "area_controller", "zonal_commander",
            "national_commander", "administrator"],
  },
  {
    id:    "cases",
    label: "Case Management",
    icon:  "📁",
    roles: ["field_officer", "area_controller", "zonal_commander",
            "national_commander", "administrator"],
  },
  {
    id:    "suspects",
    label: "Suspects & Offenders",
    icon:  "👤",
    roles: ["field_officer", "area_controller", "zonal_commander",
            "national_commander", "administrator"],
  },
  {
    id:    "evidence",
    label: "Evidence & Seizures",
    icon:  "🔐",
    roles: ["field_officer", "area_controller", "zonal_commander",
            "national_commander", "administrator"],
  },
  {
    id:    "officers",
    label: "Officers & Units",
    icon:  "🪪",
    roles: ["area_controller", "zonal_commander",
            "national_commander", "administrator"],
  },
  {
    id:    "analytics",
    label: "Visual Analytics",
    icon:  "📈",
    roles: ["area_controller", "zonal_commander",
            "national_commander", "administrator"],
  },
  {
    id:    "reports",
    label: "Reports",
    icon:  "📄",
    roles: ["area_controller", "zonal_commander",
            "national_commander", "administrator"],
  },
  {
    id:    "user_management",
    label: "User Management",
    icon:  "👥",
    roles: ["administrator"],
  },
];

const ROLE_CONFIG = {
  field_officer:      { label: "Field Officer",      color: theme.accent       },
  area_controller:    { label: "Area Controller",    color: theme.success      },
  zonal_commander:    { label: "Zonal Commander",    color: theme.gold         },
  national_commander: { label: "National Commander", color: "#D4700A"          },
  administrator:      { label: "Administrator",      color: theme.danger       },
};

export default function Sidebar({ page, setPage }) {
  const { officer, role, zone, currentZone, areaCommand, signOut } = useAuth();

  const avatarInitials = officer?.avatar_initials ?? "??";
  const fullName       = officer?.full_name       ?? "Unknown Officer";
  const rankDisplay    = officer?.rank            ?? "";
  const roleConfig     = ROLE_CONFIG[role]        ?? { label: "Unknown", color: theme.textMuted };
  const displayZone    = zone?.name ?? currentZone?.name ?? null;
  const visibleItems   = NAV_ITEMS.filter(n => n.roles.includes(role));

  return (
    <div className="sidebar">

      {/* ── Logo / Crest Area ── */}
      <div className="logo-area">
        {/* NCS Flag stripe — Green | White | Grey */}
        <div style={{
          display:       "flex",
          height:        4,
          borderRadius:  2,
          overflow:      "hidden",
          marginBottom:  12,
        }}>
          <div style={{ flex: 1, background: "#1A5C2A" }} />
          <div style={{ flex: 1, background: "#FFFFFF" }} />
          <div style={{ flex: 1, background: "#808080" }} />
        </div>

        <div className="logo-badge">
          {/* NCS Crest */}
          <div className="logo-icon">
            <img
              src={ncsCrest}
              alt="NCS Crest"
              style={{
                width:     "100%",
                height:    "100%",
                objectFit: "contain",
              }}
            />
          </div>

          <div>
            <div className="logo-title">CUPIS</div>
            <div className="logo-sub">NCS Police Intelligence</div>
          </div>
        </div>

        {/* System online pill */}
        <div className="status-pill">
          <div className="status-dot" /> SYSTEM ONLINE
        </div>
      </div>

      {/* ── Zone / Visibility indicator ── */}
      {(displayZone || role === "national_commander" || role === "administrator") && (
        <div style={{
          padding:      "8px 16px",
          borderBottom: `1px solid ${theme.border}`,
          display:      "flex",
          alignItems:   "center",
          gap:          8,
        }}>
          <div style={{
            width:     6,
            height:    6,
            borderRadius: "50%",
            background:   roleConfig.color,
            boxShadow:    `0 0 6px ${roleConfig.color}`,
            flexShrink:   0,
          }} />
          <div>
            <div style={{
              fontSize:   11,
              fontWeight: 600,
              color:      roleConfig.color,
              fontFamily: "'Rajdhani', sans-serif",
              letterSpacing: 1,
            }}>
              {role === "national_commander" || role === "administrator"
                ? "NATIONAL VISIBILITY"
                : displayZone}
            </div>
            {areaCommand && (
              <div style={{
                fontSize:      9,
                color:         theme.textMuted,
                fontFamily:    "'Share Tech Mono', monospace",
                letterSpacing: 0.5,
              }}>
                {areaCommand}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Navigation ── */}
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

      {/* ── Footer — Officer card ── */}
      <div className="sidebar-footer">
        {/* NCS motto */}
        <div style={{
          textAlign:     "center",
          fontSize:      9,
          fontFamily:    "'Share Tech Mono', monospace",
          color:         theme.textMuted,
          letterSpacing: 1.5,
          marginBottom:  8,
          textTransform: "uppercase",
        }}>
          Justice and Honesty
        </div>

        <div className="officer-card">
          <div
            className="officer-avatar"
            style={{
              background: `linear-gradient(135deg, ${roleConfig.color}60, ${roleConfig.color}30)`,
              color:      roleConfig.color,
            }}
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