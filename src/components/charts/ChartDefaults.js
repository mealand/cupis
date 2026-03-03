import theme from "../../theme";

export const tooltipStyle = {
  backgroundColor: theme.surface,
  border: `1px solid ${theme.border}`,
  borderRadius: "6px",
  fontSize: "11px",
  color: theme.text,
  fontFamily: "'Exo 2', sans-serif",
};

export const axisProps = {
  tick: { fill: theme.textMuted, fontSize: 11 },
  axisLine: false,
  tickLine: false,
};

export const gridProps = {
  strokeDasharray: "3 3",
  stroke: theme.border,
};
