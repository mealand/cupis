import {
  BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from "recharts";

import { useAuth }     from "../context/AuthContext";
import { useOfficers } from "../hooks/useOfficers";
import Tag             from "../components/ui/Tag";
import DataTable       from "../components/ui/DataTable";
import theme           from "../theme";
import { tooltipStyle, axisProps, gridProps } from "../components/charts/ChartDefaults";

const ROLE_CONFIG = {
  field_officer:      { label: "Field Officer",      color: theme.accent   },
  area_controller:    { label: "Area Controller",    color: theme.success  },
  zonal_commander:    { label: "Zonal Commander",    color: theme.gold     },
  national_commander: { label: "National Commander", color: "#FF6B35"      },
  administrator:      { label: "Administrator",      color: theme.danger   },
};

export default function Officers() {
  const { hasNationalVisibility, zone } = useAuth();
  const { officers, loading, error }    = useOfficers();

  // ── Derived stats ─────────────────────────────────────────
  const totalActive    = officers.filter(o => o.status === "active").length;
  const totalLeave     = officers.filter(o => o.status === "leave").length;
  const totalSuspended = officers.filter(o => o.status === "suspended").length;

  // ── Chart data ────────────────────────────────────────────
  const chartData = officers.slice(0, 8).map(o => ({
    name:   o.avatar_initials ?? "??",
    rank:   o.rank,
  }));

  // ── Render ────────────────────────────────────────────────
  return (
    <div>

      {/* ── Header ── */}
      <div className="section-header">
        <div>
          <div className="section-title" style={{ color: theme.success }}>
            OFFICERS & UNIT MANAGEMENT
          </div>
          <div className="stat-label" style={{ marginTop: 2 }}>
            {loading
              ? "LOADING..."
              : `${officers.length} OFFICERS — ${
                  hasNationalVisibility
                    ? "NATIONAL VIEW"
                    : zone?.name?.toUpperCase() ?? "ALL ZONES"
                }`}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <div className="search-input-wrap">
            <span className="search-icon">🔍</span>
            <input placeholder="Search officers..." />
          </div>
          <button className="btn btn-ghost">Unit Report</button>
        </div>
      </div>

      {/* ── Mini stats ── */}
      <div
        className="stats-row"
        style={{ gridTemplateColumns: "repeat(4, 1fr)" }}
      >
        {[
          { l: "Total Officers", v: officers.length, c: theme.accent   },
          { l: "Active Duty",    v: totalActive,     c: theme.success  },
          { l: "On Leave",       v: totalLeave,      c: theme.warning  },
          { l: "Suspended",      v: totalSuspended,  c: theme.danger   },
        ].map(s => (
          <div
            key={s.l}
            className="stat-card"
            style={{ borderTop: `2px solid ${s.c}` }}
          >
            <div className="stat-label">{s.l}</div>
            <div
              className="stat-value"
              style={{ color: s.c, fontSize: 24 }}
            >
              {loading ? "—" : s.v}
            </div>
          </div>
        ))}
      </div>

      {/* ── Error state ── */}
      {error && (
        <div style={{
          background:   `${theme.danger}15`,
          border:       `1px solid ${theme.danger}40`,
          borderRadius: 8,
          padding:      "14px 16px",
          marginBottom: 16,
          fontSize:     12,
          color:        theme.danger,
          fontFamily:   "'Share Tech Mono', monospace",
        }}>
          ⚠ Error loading officers: {error}
        </div>
      )}

      {/* ── Officer profile cards ── */}
      {loading ? (
        <div style={{
          padding:       40,
          textAlign:     "center",
          fontFamily:    "'Share Tech Mono', monospace",
          fontSize:      12,
          color:         theme.textMuted,
          letterSpacing: 2,
          marginBottom:  16,
        }}>
          LOADING OFFICERS...
        </div>
      ) : officers.length === 0 ? (
        <div style={{
          padding:       40,
          textAlign:     "center",
          fontFamily:    "'Share Tech Mono', monospace",
          fontSize:      12,
          color:         theme.textMuted,
          marginBottom:  16,
        }}>
          No officers found in this zone.
        </div>
      ) : (
        <div className="officer-grid" style={{ marginBottom: 16 }}>
          {officers.map(o => (
            <div key={o.id} className="officer-profile-card">
              {/* Avatar */}
              <div
                className="officer-large-avatar"
                style={{
                  background: `linear-gradient(135deg, ${theme.accentDim}60, ${theme.accent}30)`,
                  color:       theme.accent,
                }}
              >
                {o.avatar_initials ?? "??"}
              </div>

              {/* Name & rank */}
              <div style={{ textAlign: "center" }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>
                  {o.full_name}
                </div>
                <div style={{
                  fontSize:   11,
                  color:      theme.textMuted,
                  fontFamily: "'Share Tech Mono', monospace",
                  marginTop:  2,
                }}>
                  {o.rank}
                </div>
                <div style={{
                  fontSize:  10,
                  color:     theme.textMuted,
                  marginTop: 2,
                }}>
                  {o.unit}
                </div>
              </div>

              {/* Badge */}
              <div style={{
                fontSize:   10,
                color:      theme.textMuted,
                fontFamily: "'Share Tech Mono', monospace",
              }}>
                {o.badge_number}
              </div>

              {/* Zone & deployment */}
              {(o.zones?.name || o.current_deployment_location) && (
                <div style={{
                  fontSize:   10,
                  color:      theme.accent,
                  fontFamily: "'Share Tech Mono', monospace",
                  textAlign:  "center",
                }}>
                  {o.zones?.name}
                  {o.current_deployment_location &&
                    ` · ${o.current_deployment_location}`}
                </div>
              )}

              {/* Status tag */}
              <Tag status={
                o.status === "active"    ? "active"  :
                o.status === "leave"     ? "leave"   : "closed"
              }>
                {o.status.toUpperCase()}
              </Tag>
            </div>
          ))}
        </div>
      )}

      {/* ── Officers table ── */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <span className="card-title">
            <span className="card-title-dot" />
            Officer Registry
          </span>
        </div>
        {loading ? (
          <div style={{
            padding:       40,
            textAlign:     "center",
            fontFamily:    "'Share Tech Mono', monospace",
            fontSize:      12,
            color:         theme.textMuted,
            letterSpacing: 2,
          }}>
            LOADING...
          </div>
        ) : (
          <DataTable columns={[
            "Officer", "Rank", "Unit", "Badge No.",
            "Zone", "Deployment", "Status", "Actions",
          ]}>
            {officers.map(o => (
              <tr key={o.id}>
                {/* Avatar + Name */}
                <td>
                  <div style={{
                    display:    "flex",
                    alignItems: "center",
                    gap:        10,
                  }}>
                    <div style={{
                      width:          30,
                      height:         30,
                      borderRadius:   "50%",
                      background:     `${theme.accent}20`,
                      display:        "flex",
                      alignItems:     "center",
                      justifyContent: "center",
                      fontFamily:     "'Rajdhani', sans-serif",
                      fontWeight:     700,
                      fontSize:       11,
                      color:          theme.accent,
                      flexShrink:     0,
                    }}>
                      {o.avatar_initials ?? "??"}
                    </div>
                    <span style={{ fontWeight: 600, fontSize: 12 }}>
                      {o.full_name}
                    </span>
                  </div>
                </td>

                <td style={{ fontSize: 12 }}>{o.rank}</td>

                <td style={{ fontSize: 11, color: theme.textDim }}>
                  {o.unit}
                </td>

                <td>
                  <span className="mono">{o.badge_number}</span>
                </td>

                <td style={{ fontSize: 11, color: theme.accent }}>
                  {o.zones?.name ?? "—"}
                </td>

                <td style={{ fontSize: 11, color: theme.textDim }}>
                  {o.current_deployment_location ?? "—"}
                </td>

                <td>
                  <Tag status={
                    o.status === "active"    ? "active" :
                    o.status === "leave"     ? "leave"  : "closed"
                  }>
                    {o.status.toUpperCase()}
                  </Tag>
                </td>

                <td>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: "3px 8px", fontSize: 11 }}
                    >
                      Profile
                    </button>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: "3px 8px", fontSize: 11 }}
                    >
                      Deploy
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </div>

      {/* ── Performance chart ── */}
      {officers.length > 0 && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span
                className="card-title-dot"
                style={{ background: theme.success }}
              />
              Officer Overview
            </span>
          </div>
          <div className="card-body" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid {...gridProps} vertical={false} />
                <XAxis dataKey="name" {...axisProps} />
                <YAxis {...axisProps} hide />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v, n, p) => [p.payload.rank, "Rank"]}
                />
                <Bar
                  dataKey={() => 1}
                  fill={theme.success}
                  radius={[3, 3, 0, 0]}
                  name="Officer"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}