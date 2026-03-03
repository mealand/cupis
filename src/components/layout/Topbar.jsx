import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import theme from "../../theme";

const PAGE_TITLES = {
  dashboard: "Dashboard",
  cases:     "Case Management",
  suspects:  "Suspects & Offenders",
  evidence:  "Evidence & Seizures",
  officers:  "Officers & Units",
  analytics: "Visual Analytics",
  reports:   "Reports",
  user_management: "User Management",
};

const ROLE_LABELS = {
  field_officer:      "Field Officer",
  area_controller:    "Area Controller",
  zonal_commander:    "Zonal Commander",
  national_commander: "National Commander",
  administrator:      "Administrator",
};

export default function Topbar({ page }) {
  const { officer, role, zone, hasNationalVisibility, signOut } = useAuth();
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const title     = PAGE_TITLES[page] ?? page;
  const roleLabel = ROLE_LABELS[role] ?? role;

  return (
    <div className="topbar">
      <div>
        <div className="page-title">{title}</div>
        <div className="page-crumb">
          CUPIS
          {zone && ` / ${zone.name.toUpperCase()}`}
          {hasNationalVisibility && !zone && " / NATIONAL"}
          {` / ${title.toUpperCase()}`}
        </div>
      </div>

      <div className="topbar-actions">
        {/* Officer info */}
        {officer && (
          <div style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 11,
            color: theme.textDim,
            marginRight: 8,
            textAlign: "right",
          }}>
            <div style={{ color: theme.text, fontWeight: 600, fontSize: 12 }}>
              {officer.rank} {officer.full_name}
            </div>
            <div style={{ fontSize: 10, color: theme.textMuted, letterSpacing: 1 }}>
              {roleLabel} · {zone?.name ?? (hasNationalVisibility ? "National" : "Unassigned")}
            </div>
          </div>
        )}

        {/* Clock */}
        <div style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: 11,
          color: theme.textDim,
          marginRight: 8,
        }}>
          {clock.toLocaleDateString("en-GB", {
            weekday: "short", day: "numeric",
            month: "short",  year: "numeric",
          })}
          &nbsp;&nbsp;
          {clock.toLocaleTimeString("en-GB")}
        </div>

        <button className="icon-btn" style={{ position: "relative" }}>
          🔔
          <div className="notification-dot" />
        </button>

        <button className="icon-btn">⚙️</button>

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