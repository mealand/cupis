import {
  AreaChart, Area,
  XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";

import { useAuth }      from "../context/AuthContext";
import { useDashboard } from "../hooks/useDashboard";
import Tag              from "../components/ui/Tag";
import theme            from "../theme";
import {
  tooltipStyle,
  axisProps,
  gridProps,
} from "../components/charts/ChartDefaults";

// ── Action icon map ──────────────────────────────────────────
const ACTION_ICONS = {
  case_created:       "📁",
  case_assigned:      "👤",
  suspect_registered: "🔍",
  evidence_logged:    "🔐",
  user_created:       "🪪",
  default:            "📋",
};

// ── Priority color map ───────────────────────────────────────
const PRIORITY_COLORS = {
  high:   theme.danger,
  medium: theme.warning,
  low:    theme.success,
};

export default function Dashboard() {
  const { officer, role, zone, hasNationalVisibility, isFieldOfficer } = useAuth();
  const {
    stats,
    recentCases,
    recentActivity,
    alertItems,
    loading,
    error,
  } = useDashboard();

  // ── Greeting ─────────────────────────────────────────────
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning"
                 : hour < 17 ? "Good afternoon"
                 : "Good evening";

  // ── Render ────────────────────────────────────────────────
  return (
    <div>

      {/* ── Welcome banner ── */}
      <div style={{
        background:   `linear-gradient(135deg, ${theme.surface}, ${theme.surfaceAlt})`,
        border:       `1px solid ${theme.border}`,
        borderLeft:   `4px solid ${theme.accent}`,
        borderRadius: 10,
        padding:      "16px 20px",
        marginBottom: 16,
        display:      "flex",
        alignItems:   "center",
        justifyContent: "space-between",
      }}>
        <div>
          <div style={{
            fontSize:   18,
            fontWeight: 700,
            fontFamily: "'Rajdhani', sans-serif",
            color:      theme.text,
            letterSpacing: 0.5,
          }}>
            {greeting}, {officer?.rank} {officer?.full_name?.split(" ")[0]}
          </div>
          <div style={{
            fontSize:   11,
            color:      theme.textMuted,
            fontFamily: "'Share Tech Mono', monospace",
            marginTop:  4,
            letterSpacing: 1,
          }}>
            {hasNationalVisibility
              ? "NATIONAL COMMAND — ALL ZONES VISIBLE"
              : zone
              ? `${zone.name.toUpperCase()} — ${zone.headquarters.toUpperCase()}`
              : "CUPIS OPERATIONAL COMMAND"}
          </div>
        </div>

        {/* Live threat level indicator */}
        <div style={{
          display:    "flex",
          alignItems: "center",
          gap:        10,
        }}>
          <div style={{
            fontSize:      10,
            fontFamily:    "'Share Tech Mono', monospace",
            color:         theme.textMuted,
            letterSpacing: 1,
          }}>
            THREAT LEVEL
          </div>
          <div style={{
            padding:      "4px 14px",
            borderRadius: 20,
            background:   (stats?.totalHighPrio ?? 0) > 3
              ? `${theme.danger}20`
              : (stats?.totalHighPrio ?? 0) > 0
              ? `${theme.warning}20`
              : `${theme.success}20`,
            border: `1px solid ${
              (stats?.totalHighPrio ?? 0) > 3
                ? theme.danger
                : (stats?.totalHighPrio ?? 0) > 0
                ? theme.warning
                : theme.success
            }50`,
            fontSize:      11,
            fontFamily:    "'Rajdhani', sans-serif",
            fontWeight:    700,
            color: (stats?.totalHighPrio ?? 0) > 3
              ? theme.danger
              : (stats?.totalHighPrio ?? 0) > 0
              ? theme.warning
              : theme.success,
            letterSpacing: 1,
          }}>
            {(stats?.totalHighPrio ?? 0) > 3 ? "HIGH"
           : (stats?.totalHighPrio ?? 0) > 0 ? "ELEVATED"
           : "NORMAL"}
          </div>
        </div>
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
          ⚠ Error loading dashboard: {error}
        </div>
      )}

      {/* ── Stats row ── */}
      <div className="stats-row" style={{
        gridTemplateColumns: "repeat(4, 1fr)",
        marginBottom:        16,
      }}>
        {[
          {
            l: "Active Cases",
            v: stats?.totalActive   ?? 0,
            c: theme.success,
            sub: `${stats?.totalPending ?? 0} pending`,
          },
          {
            l: "High Priority",
            v: stats?.totalHighPrio ?? 0,
            c: theme.danger,
            sub: `${stats?.totalClosed ?? 0} closed`,
          },
          {
            l: "Suspects",
            v: stats?.totalSuspects ?? 0,
            c: theme.gold,
            sub: `${stats?.totalWanted ?? 0} wanted`,
          },
          {
            l: "Evidence Items",
            v: stats?.totalEvidence ?? 0,
            c: theme.accent,
            sub: `₦${((stats?.totalSeizure ?? 0) / 1_000_000).toFixed(1)}M seized`,
          },
        ].map(s => (
          <div
            key={s.l}
            className="stat-card"
            style={{ borderTop: `2px solid ${s.c}` }}
          >
            <div className="stat-label">{s.l}</div>
            <div
              className="stat-value"
              style={{ color: s.c, fontSize: 28 }}
            >
              {loading ? "—" : s.v}
            </div>
            <div style={{
              fontSize:   10,
              color:      theme.textMuted,
              fontFamily: "'Share Tech Mono', monospace",
              marginTop:  4,
            }}>
              {loading ? "..." : s.sub}
            </div>
          </div>
        ))}
      </div>

      {/* ── High priority alerts ── */}
      {!loading && alertItems.length > 0 && (
        <div style={{
          background:   `${theme.danger}08`,
          border:       `1px solid ${theme.danger}30`,
          borderRadius: 8,
          padding:      "12px 16px",
          marginBottom: 16,
        }}>
          <div style={{
            fontSize:      10,
            fontFamily:    "'Share Tech Mono', monospace",
            color:         theme.danger,
            letterSpacing: 2,
            marginBottom:  10,
            display:       "flex",
            alignItems:    "center",
            gap:           6,
          }}>
            <div style={{
              width:        6,
              height:       6,
              borderRadius: "50%",
              background:   theme.danger,
              animation:    "pulse 1.5s ease-in-out infinite",
            }} />
            HIGH PRIORITY — UNASSIGNED CASES REQUIRING ATTENTION
          </div>
          <div style={{
            display:             "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap:                 8,
          }}>
            {alertItems.map(c => (
              <div
                key={c.id}
                style={{
                  background:   theme.surface,
                  border:       `1px solid ${theme.danger}20`,
                  borderLeft:   `3px solid ${theme.danger}`,
                  borderRadius: 6,
                  padding:      "10px 12px",
                  display:      "flex",
                  alignItems:   "center",
                  justifyContent: "space-between",
                  gap:          8,
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize:     12,
                    fontWeight:   600,
                    color:        theme.text,
                    overflow:     "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace:   "nowrap",
                  }}>
                    {c.title}
                  </div>
                  <div style={{
                    fontSize:   10,
                    color:      theme.textMuted,
                    fontFamily: "'Share Tech Mono', monospace",
                    marginTop:  2,
                  }}>
                    {c.case_number}
                    {c.zones?.name && ` · ${c.zones.name}`}
                  </div>
                </div>
                <Tag status="pending">PENDING</Tag>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Recent cases + Activity feed ── */}
      <div className="grid-2" style={{ marginBottom: 16 }}>

        {/* Recent cases */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span className="card-title-dot" />
              {isFieldOfficer ? "My Cases" : "Recent Cases"}
            </span>
            <span style={{
              fontSize:   10,
              fontFamily: "'Share Tech Mono', monospace",
              color:      theme.textMuted,
            }}>
              LAST 5
            </span>
          </div>
          <div className="card-body">
            {loading ? (
              <div style={{
                padding:       24,
                textAlign:     "center",
                fontFamily:    "'Share Tech Mono', monospace",
                fontSize:      11,
                color:         theme.textMuted,
                letterSpacing: 2,
              }}>
                LOADING...
              </div>
            ) : recentCases.length === 0 ? (
              <div style={{
                padding:    24,
                textAlign:  "center",
                fontFamily: "'Share Tech Mono', monospace",
                fontSize:   11,
                color:      theme.textMuted,
              }}>
                No cases found.
              </div>
            ) : (
              recentCases.map(c => (
                <div key={c.id} className="case-item">
                  <div style={{
                    display:    "flex",
                    alignItems: "flex-start",
                    gap:        10,
                    flex:       1,
                  }}>
                    {/* Priority indicator */}
                    <div style={{
                      width:        3,
                      height:       36,
                      borderRadius: 2,
                      background:   PRIORITY_COLORS[c.priority] ?? theme.textMuted,
                      flexShrink:   0,
                      marginTop:    2,
                    }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontWeight:   600,
                        fontSize:     12,
                        overflow:     "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace:   "nowrap",
                      }}>
                        {c.title}
                      </div>
                      <div style={{
                        fontSize:   10,
                        color:      theme.textMuted,
                        fontFamily: "'Share Tech Mono', monospace",
                        marginTop:  3,
                      }}>
                        {c.case_number}
                        {c.zones?.name && ` · ${c.zones.name}`}
                        {c.officers &&
                          ` · ${c.officers.rank} ${c.officers.full_name}`}
                      </div>
                    </div>
                  </div>
                  <Tag status={c.status}>
                    {c.status.toUpperCase()}
                  </Tag>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Activity feed */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span
                className="card-title-dot"
                style={{ background: theme.success }}
              />
              Activity Feed
            </span>
            <span style={{
              fontSize:   10,
              fontFamily: "'Share Tech Mono', monospace",
              color:      theme.textMuted,
            }}>
              LIVE
            </span>
          </div>
          <div className="card-body">
            {loading ? (
              <div style={{
                padding:       24,
                textAlign:     "center",
                fontFamily:    "'Share Tech Mono', monospace",
                fontSize:      11,
                color:         theme.textMuted,
                letterSpacing: 2,
              }}>
                LOADING...
              </div>
            ) : recentActivity.length === 0 ? (
              <div style={{
                padding:    24,
                textAlign:  "center",
                fontFamily: "'Share Tech Mono', monospace",
                fontSize:   11,
                color:      theme.textMuted,
              }}>
                No activity recorded yet.
              </div>
            ) : (
              recentActivity.map(a => (
                <div key={a.id} className="timeline-item">
                  <div className="timeline-dot">
                    {ACTION_ICONS[a.action] ?? ACTION_ICONS.default}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize:     12,
                      color:        theme.text,
                      overflow:     "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace:   "nowrap",
                    }}>
                      {a.description}
                    </div>
                    <div style={{
                      fontSize:   10,
                      color:      theme.textMuted,
                      fontFamily: "'Share Tech Mono', monospace",
                      marginTop:  3,
                    }}>
                      {a.officers
                        ? `${a.officers.rank} ${a.officers.full_name} · `
                        : ""}
                      {new Date(a.created_at).toLocaleString("en-GB", {
                        day:    "numeric",
                        month:  "short",
                        hour:   "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* ── Case trend mini chart ── */}
      {!loading && stats?.totalCases > 0 && (
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span
                className="card-title-dot"
                style={{ background: theme.accent }}
              />
              Case Volume Overview
            </span>
          </div>
          <div style={{ padding: "0 16px 16px" }}>
            <div style={{
              display:             "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap:                 12,
              marginBottom:        16,
            }}>
              {[
                {
                  l: "Total Cases",
                  v: stats?.totalCases ?? 0,
                  c: theme.accent,
                },
                {
                  l: "Resolution Rate",
                  v: stats?.totalCases > 0
                    ? `${Math.round(
                        (stats.totalClosed / stats.totalCases) * 100
                      )}%`
                    : "0%",
                  c: theme.success,
                },
                {
                  l: "Total Seizure",
                  v: `₦${((stats?.totalSeizure ?? 0) / 1_000_000).toFixed(1)}M`,
                  c: theme.gold,
                },
              ].map(s => (
                <div
                  key={s.l}
                  style={{
                    background:   theme.surfaceAlt,
                    border:       `1px solid ${theme.border}`,
                    borderRadius: 8,
                    padding:      "12px 16px",
                    textAlign:    "center",
                  }}
                >
                  <div style={{
                    fontSize:   10,
                    color:      theme.textMuted,
                    fontFamily: "'Share Tech Mono', monospace",
                    letterSpacing: 1,
                    marginBottom: 6,
                  }}>
                    {s.l}
                  </div>
                  <div style={{
                    fontSize:   22,
                    fontWeight: 700,
                    fontFamily: "'Rajdhani', sans-serif",
                    color:      s.c,
                  }}>
                    {s.v}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}