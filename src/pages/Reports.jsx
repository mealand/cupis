import {
  AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";

import Tag   from "../components/ui/Tag";
import DataTable from "../components/ui/DataTable";
import theme from "../theme";
import { tooltipStyle, axisProps, gridProps } from "../components/charts/ChartDefaults";
import { monthlyData, recentReports, reportTemplates } from "../data/mockData";

export default function Reports() {
  return (
    <div>
      {/* Header */}
      <div className="section-header">
        <div>
          <div className="section-title" style={{ color: theme.warning }}>REPORTS & POLICY INTELLIGENCE</div>
          <div className="stat-label" style={{ marginTop: 2 }}>GENERATE & MANAGE OFFICIAL REPORTS</div>
        </div>
        <button className="btn btn-primary">+ Generate Report</button>
      </div>

      <div className="grid-2">
        {/* Templates */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              <span className="card-title-dot" style={{ background: theme.warning }} />
              Report Templates
            </span>
          </div>
          <div className="card-body">
            {reportTemplates.map(r => (
              <div
                key={r.title}
                style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "10px 0",
                  borderBottom: `1px solid ${theme.border}40`,
                }}
              >
                <div style={{ fontSize: 22 }}>{r.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: theme.text }}>{r.title}</div>
                  <div style={{ fontSize: 11, color: theme.textMuted }}>{r.desc}</div>
                </div>
                <Tag status="low">{r.tag}</Tag>
                <button className="btn btn-ghost" style={{ padding: "3px 10px", fontSize: 11 }}>
                  Generate
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          {/* Recent reports table */}
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="card-header">
              <span className="card-title">
                <span className="card-title-dot" style={{ background: theme.gold }} />
                Recent Reports
              </span>
            </div>
            <DataTable columns={["Report", "Generated", "By", "Status"]}>
              {recentReports.map(r => (
                <tr key={r.title}>
                  <td style={{ fontSize: 12, fontWeight: 600 }}>{r.title}</td>
                  <td><span className="mono">{r.date}</span></td>
                  <td style={{ fontSize: 11, color: theme.textDim }}>{r.by}</td>
                  <td>
                    <Tag status={
                      r.status === "published" ? "active"  :
                      r.status === "review"    ? "pending" : "closed"
                    }>
                      {r.status.toUpperCase()}
                    </Tag>
                  </td>
                </tr>
              ))}
            </DataTable>
          </div>

          {/* Quick snapshot chart */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">
                <span className="card-title-dot" style={{ background: theme.accent }} />
                Quick Stats Snapshot
              </span>
            </div>
            <div className="card-body" style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="rg1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={theme.warning} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={theme.warning} stopOpacity={0}   />
                    </linearGradient>
                  </defs>
                  <CartesianGrid {...gridProps} />
                  <XAxis dataKey="month" {...axisProps} />
                  <YAxis {...axisProps} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area type="monotone" dataKey="cases" stroke={theme.warning} fill="url(#rg1)" strokeWidth={2} name="Cases" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
