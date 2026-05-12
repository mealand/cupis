import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import theme       from "../../theme";

const PAGE_TITLES = {
  dashboard:       "Dashboard",
  cases:           "Case Management",
  suspects:        "Suspects & Offenders",
  evidence:        "Evidence & Seizures",
  officers:        "Officers & Units",
  analytics:       "Visual Analytics",
  reports:         "Reports",
  user_management: "User Management",
};

const ROLE_LABELS = {
  field_officer:      "Field Officer",
  area_controller:    "Area Controller",
  zonal_commander:    "Zonal Commander",
  national_commander: "National Commander",
  administrator:      "Administrator",
};

const ROLE_COLORS = {
  field_officer:      theme.accent,
  area_controller:    theme.success,
  zonal_commander:    theme.gold,
  national_commander: "#D4700A",
  administrator:      theme.danger,
};

export default function Topbar({ page, onMenuToggle }) {
  const { officer, role, zone, hasNationalVisibility, signOut } = useAuth();
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const title     = PAGE_TITLES[page] ?? page;
  const roleLabel = ROLE_LABELS[role] ?? role;
  const roleColor = ROLE_COLORS[role] ?? theme.textMuted;

  return (
    <div className="topbar">

      {/* ── Hamburger — mobile only ── */}
      <button className="hamburger-btn" onClick={onMenuToggle}>
        ☰
      </button>

      {/* ── Page title + breadcrumb ── */}
      <div style={{ minWidth: 0 }}>
        <div className="page-title">{title}</div>
        <div className="page-crumb">
          NCS · CUPIS
          {zone && ` / ${zone.name.toUpperCase()}`}
          {hasNationalVisibility && !zone && " / NATIONAL"}
          {` / ${title.toUpperCase()}`}
        </div>
      </div>

      <div className="topbar-actions">

        {/* ── NCS motto — hidden on mobile ── */}
        <div className="topbar-motto" style={{
          display:      "flex",
          alignItems:   "center",
          gap:          6,
          padding:      "3px 10px",
          borderRadius: 4,
          border:       `1px solid ${theme.border}`,
          background:   `${theme.ncsGreen}10`,
          marginRight:  4,
        }}>
          <div style={{
            width: 5, height: 5, borderRadius: "50%",
            background: theme.ncsGold,
          }} />
          <span style={{
            fontSize: 9, fontFamily: "'Share Tech Mono', monospace",
            color: theme.ncsGold, letterSpacing: 1.5, textTransform: "uppercase",
          }}>
            Justice & Honesty
          </span>
        </div>

        {/* ── Officer info — hidden on mobile ── */}
        {officer && (
          <div className="topbar-officer-info" style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 11, color: theme.textDim,
            marginRight: 8, textAlign: "right",
          }}>
            <div style={{
              color: theme.text, fontWeight: 600,
              fontSize: 12, fontFamily: "'Rajdhani', sans-serif",
            }}>
              {officer.rank} {officer.full_name}
            </div>
            <div style={{ fontSize: 10, color: roleColor, letterSpacing: 1 }}>
              {roleLabel} · {zone?.name ?? (hasNationalVisibility ? "National" : "Unassigned")}
            </div>
          </div>
        )}

        {/* ── Live clock — hidden on mobile ── */}
        <div className="topbar-clock" style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: 11, color: theme.textDim,
          marginRight: 8, textAlign: "right", lineHeight: 1.6,
        }}>
          <div>
            {clock.toLocaleDateString("en-GB", {
              weekday: "short", day: "numeric",
              month: "short", year: "numeric",
            })}
          </div>
          <div style={{ color: theme.accentBright, fontWeight: 600 }}>
            {clock.toLocaleTimeString("en-GB")}
          </div>
        </div>

        {/* ── Notification bell ── */}
        <button className="icon-btn" style={{ position: "relative" }}>
          🔔
          <div className="notification-dot" />
        </button>

        {/* ── Settings — hidden on very small screens via CSS ── */}
        <button className="icon-btn">⚙️</button>

        {/* ── Logout ── */}
        <button
          className="btn btn-danger"
          style={{ fontSize: 11 }}
          onClick={signOut}
        >
          Logout
        </button>
      </div>
    </div>
  );
}