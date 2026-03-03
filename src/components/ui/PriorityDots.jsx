import theme from "../../theme";

export default function PriorityDots({ level }) {
  const max    = 3;
  const filled = level === "high" ? 3 : level === "medium" ? 2 : 1;
  const color  = level === "high" ? theme.danger : level === "medium" ? theme.gold : theme.accent;

  return (
    <div className="priority-dots">
      {Array(max).fill(0).map((_, i) => (
        <div
          key={i}
          className="priority-dot"
          style={{ background: i < filled ? color : theme.border }}
        />
      ))}
    </div>
  );
}
