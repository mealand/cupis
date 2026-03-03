import {
  AreaChart, Area,
  BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";

import { useAuth }      from "../context/AuthContext";
import { useAnalytics } from "../hooks/useAnalytics";
import theme            from "../theme";
import {
  tooltipStyle,
  axisProps,
  gridProps,
} from "../components/charts/ChartDefaults";

function StatCard({ label, value, color, prefix = "", suffix = "" }) {
  return (
    <div className="stat-card" style={{ borderTop: `2px solid ${color}` }}>
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={{ color, fontSize: 24 }}>
        {prefix}{value}{suffix}
      </div>
    </div>
  );
}

function SectionLabel({ label, color }) {
  return (
    <div style={{
      fontSize:      10,
      fontFamily:    "'Share Tech Mono', monospace",
      color:         color ?? theme.accent,
      letterSpacing: 2,
      marginBottom:  12,
      paddingBottom: 6,
      borderBottom:  `1px solid ${theme.border}`,
    }}>
      {label}
    </div>
  );
}

export default function Analytics() {
  const { hasNationalVisibility, zone } = useAuth();
  const {
    stats,
    monthlyData,
    caseTypes,
    zoneData,
    entryData,
    seizureData,
    loading,
    error,
  } = useAnalytics();

  // ── Loading state ──────────────────────────────────────────
  if (loading) {
    return (
      <div style={{
        height:        "60vh",
        display:       "flex",
        alignItems:    "center",
        justifyContent: "center",
        fontFamily:    "'Share Tech Mono', monospace",
        fontSize:      12,
        color:         theme.textMuted,
        letterSpacing: 2,
      }}>
        LOADING ANALYTICS...
      </div>
    );
  }

  // ── Error state ────────────────────────────────────────────
  if (error) {
    return (
      <div style={{
        background:   `${theme.danger}15`,
        border:       `1px solid ${theme.danger}40`,
        borderRadius: 8,
        padding:      "14px 16px",
        fontSize:     12,
        color:        theme.danger,
        fontFamily:   "'Share Tech Mono', monospace",
      }}>
        ⚠ Error loading analytics: {error}
      </div>
    );
  }

  // ── Render ─────────────────────────────────────────────────
  return (
    <div>

      {/* ── Header ── */}
      <div className="section-header">
        <div>
          <div className="section-title" style={{ color: theme.accent }}>
            VISUAL ANALYTICS
          </div>
          <div className="stat-label" style={{ marginTop: 2 }}>
            {hasNationalVisibility
              ? "NATIONAL — ALL ZONES"
              : `${zone?.name?.toUpperCase() ?? "ZONE"} — ZONE ANALYSIS`}
          </div>
        </div>
      </div>

      {/* ── Top Stats ── */}
      <div className="stats-row" style={{
        gridTemplateColumns: "repeat(4, 1fr)",
        marginBottom:        16,
      }}>
        <StatCard
          label="Total Cases"
          value={stats?.totalCases ?? 0}
          color={theme.accent}
        />
        <StatCard
          label="Active Cases"
          value={stats?.totalActive ?? 0}
          color={theme.success}
        />
        <StatCard
          label="Wanted Suspects"
          value={stats?.totalWanted ?? 0}
          color={theme.danger}
        />
        <StatCard
          label="Total Seizure Value"
          value={`₦${((stats?.totalSeizure ?? 0) / 1_000_000).toFixed(1)}M`}
          color={theme.gold}
        />
      </div>

      {/* ── Monthly Case Activity + Seizure Value ── */}
      <div className="grid-2" style={{ marginBottom: 16 }}>

        {/* Monthly case activity */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span className="card-title-dot" />
              Monthly Case Activity
            </span>
          </div>
          <div className="card-body" style={{ height: 240 }}>
            {monthlyData.length === 0 ? (
              <div style={{
                height:         "100%",
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                fontFamily:     "'Share Tech Mono', monospace",
                fontSize:       11,
                color:          theme.textMuted,
              }}>
                No data available yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient
                      id="casesGrad"
                      x1="0" y1="0" x2="0" y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={theme.accent}
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor={theme.accent}
                        stopOpacity={0}
                      />
                    </linearGradient>
                    <linearGradient
                      id="closedGrad"
                      x1="0" y1="0" x2="0" y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor={theme.success}
                        stopOpacity={0.3}
                      />
                      <stop
                        offset="95%"
                        stopColor={theme.success}
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid {...gridProps} />
                  <XAxis dataKey="month" {...axisProps} />
                  <YAxis {...axisProps} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend
                    wrapperStyle={{
                      fontSize:   10,
                      fontFamily: "'Share Tech Mono', monospace",
                      color:      theme.textMuted,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="cases"
                    name="New Cases"
                    stroke={theme.accent}
                    fill="url(#casesGrad)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="closed"
                    name="Closed"
                    stroke={theme.success}
                    fill="url(#closedGrad)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Seizure value by month */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span
                className="card-title-dot"
                style={{ background: theme.gold }}
              />
              Monthly Seizure Value (₦M)
            </span>
          </div>
          <div className="card-body" style={{ height: 240 }}>
            {seizureData.every(d => d.value === 0) ? (
              <div style={{
                height:         "100%",
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                fontFamily:     "'Share Tech Mono', monospace",
                fontSize:       11,
                color:          theme.textMuted,
              }}>
                No seizure values recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={seizureData}>
                  <CartesianGrid {...gridProps} vertical={false} />
                  <XAxis dataKey="month" {...axisProps} />
                  <YAxis {...axisProps} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={v => [`₦${v}M`, "Seizure Value"]}
                  />
                  <Bar
                    dataKey="value"
                    fill={theme.gold}
                    radius={[3, 3, 0, 0]}
                    name="Seizure Value"
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* ── Case Type Distribution + Entry Points ── */}
      <div className="grid-2" style={{ marginBottom: 16 }}>

        {/* Case type pie chart */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span
                className="card-title-dot"
                style={{ background: theme.warning }}
              />
              Case Type Distribution
            </span>
          </div>
          <div className="card-body" style={{ height: 260 }}>
            {caseTypes.length === 0 ? (
              <div style={{
                height:         "100%",
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                fontFamily:     "'Share Tech Mono', monospace",
                fontSize:       11,
                color:          theme.textMuted,
              }}>
                No cases recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={caseTypes}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {caseTypes.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v, n) => [v, n]}
                  />
                  <Legend
                    wrapperStyle={{
                      fontSize:      10,
                      fontFamily:    "'Share Tech Mono', monospace",
                      color:         theme.textMuted,
                      textTransform: "capitalize",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Top entry points */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span
                className="card-title-dot"
                style={{ background: theme.danger }}
              />
              Top Entry Points by Cases
            </span>
          </div>
          <div className="card-body" style={{ height: 260 }}>
            {entryData.length === 0 ? (
              <div style={{
                height:         "100%",
                display:        "flex",
                alignItems:     "center",
                justifyContent: "center",
                fontFamily:     "'Share Tech Mono', monospace",
                fontSize:       11,
                color:          theme.textMuted,
              }}>
                No entry point data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={entryData}
                  layout="vertical"
                  margin={{ left: 8 }}
                >
                  <CartesianGrid {...gridProps} horizontal={false} />
                  <XAxis type="number" {...axisProps} />
                  <YAxis
                    type="category"
                    dataKey="port"
                    {...axisProps}
                    width={100}
                    tick={{ ...axisProps.tick, fontSize: 9 }}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar
                    dataKey="cases"
                    fill={theme.danger}
                    radius={[0, 3, 3, 0]}
                    name="Cases"
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* ── Zone Breakdown (National only) ── */}
      {hasNationalVisibility && zoneData.length > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-header">
            <span className="card-title">
              <span
                className="card-title-dot"
                style={{ background: "#FF6B35" }}
              />
              Zone-by-Zone Breakdown
            </span>
            <span style={{
              fontSize:   10,
              fontFamily: "'Share Tech Mono', monospace",
              color:      "#FF6B35",
            }}>
              NATIONAL VIEW
            </span>
          </div>
          <div className="card-body" style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneData}>
                <CartesianGrid {...gridProps} vertical={false} />
                <XAxis dataKey="zone" {...axisProps} />
                <YAxis {...axisProps} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v, n) => [v, n]}
                />
                <Legend
                  wrapperStyle={{
                    fontSize:   10,
                    fontFamily: "'Share Tech Mono', monospace",
                    color:      theme.textMuted,
                  }}
                />
                <Bar
                  dataKey="cases"
                  name="Total Cases"
                  fill={theme.accent}
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  dataKey="active"
                  name="Active Cases"
                  fill={theme.success}
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Zone summary table */}
          <div style={{ padding: "0 0 8px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr>
                  {["Zone", "HQ", "Total Cases", "Active", "Seizure Value"].map(h => (
                    <th
                      key={h}
                      style={{
                        padding:    "8px 12px",
                        textAlign:  "left",
                        fontSize:   10,
                        fontFamily: "'Share Tech Mono', monospace",
                        color:      theme.textMuted,
                        borderBottom: `1px solid ${theme.border}`,
                        letterSpacing: 1,
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {zoneData.map((z, i) => (
                  <tr
                    key={i}
                    style={{
                      borderBottom: `1px solid ${theme.border}20`,
                    }}
                  >
                    <td style={{
                      padding:    "10px 12px",
                      fontSize:   12,
                      fontWeight: 600,
                      color:      theme.accent,
                    }}>
                      {z.zone}
                    </td>
                    <td style={{
                      padding:  "10px 12px",
                      fontSize: 11,
                      color:    theme.textDim,
                    }}>
                      —
                    </td>
                    <td style={{
                      padding:    "10px 12px",
                      fontFamily: "'Share Tech Mono', monospace",
                      fontSize:   12,
                    }}>
                      {z.cases}
                    </td>
                    <td style={{
                      padding:    "10px 12px",
                      fontFamily: "'Share Tech Mono', monospace",
                      fontSize:   12,
                      color:      theme.success,
                    }}>
                      {z.active}
                    </td>
                    <td style={{
                      padding:    "10px 12px",
                      fontFamily: "'Share Tech Mono', monospace",
                      fontSize:   12,
                      color:      theme.gold,
                    }}>
                      {z.seizure > 0
                        ? `₦${(z.seizure / 1_000_000).toFixed(1)}M`
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Additional stats ── */}
      <div className="stats-row" style={{
        gridTemplateColumns: "repeat(4, 1fr)",
      }}>
        <StatCard
          label="Pending Cases"
          value={stats?.totalPending ?? 0}
          color={theme.warning}
        />
        <StatCard
          label="Closed Cases"
          value={stats?.totalClosed ?? 0}
          color={theme.textMuted}
        />
        <StatCard
          label="High Priority"
          value={stats?.totalHighPrio ?? 0}
          color={theme.danger}
        />
        <StatCard
          label="Total Suspects"
          value={stats?.totalSuspects ?? 0}
          color={theme.gold}
        />
      </div>
    </div>
  );
}