// Simple SVG column chart of the last 6 months (no chart library needed)
export default function MonthlyChart({ data }) {
  const W = 300, H = 110, bw = 34;
  const gap = (W - bw * data.length) / (data.length + 1);
  const max = Math.max(...data.map((d) => d.total), 1);

  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H + 22}`} role="img" aria-label="Spending in the last 6 months">
      {data.map((d, i) => {
        const h = (d.total / max) * H;
        const x = gap + i * (bw + gap);
        return (
          <g key={d.key}>
            <rect x={x} y={H - h} width={bw} height={Math.max(h, 1)} rx="3" className={i === data.length - 1 ? "cur" : ""}>
              <title>{`${d.label}: ₹${d.total}`}</title>
            </rect>
            <text x={x + bw / 2} y={H + 15} textAnchor="middle">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}
