export default function StatCard({ label, value, change, trend, color }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-label">{label}</div>
      <div className={`stat-value ${color}`}>{value}</div>
      {change && (
        <div className={`stat-change ${trend}`}>
          {trend === "up" ? "▲" : "▼"} {change}
        </div>
      )}
    </div>
  );
}
