import { useEffect, useState } from "react";

/* ─── Color palette for charts ─── */
const CHART_COLORS = [
  "#144a57", "#b9832f", "#2b6c4b", "#8B5CF6",
  "#0d697b", "#b2452f", "#d4a853", "#4A9B8E",
];

const RISK_COLORS = { High: "#b2452f", Medium: "#b9832f", Low: "#2b6c4b" };

/* ─── Animated number counter ─── */
function AnimatedNumber({ value, duration = 800 }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!value) { setDisplay(0); return; }
    let start = 0;
    const step = Math.ceil(value / (duration / 16));
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); clearInterval(timer); }
      else setDisplay(start);
    }, 16);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <>{display}</>;
}

/* ─── SVG Progress Ring ─── */
function ProgressRing({ value, size = 72, stroke = 6, color = "#144a57", label }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="analytics-ring-wrap">
      <svg width={size} height={size} className="analytics-ring-svg">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.2s ease-out", transform: "rotate(-90deg)", transformOrigin: "50% 50%" }}
        />
        <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="analytics-ring-text">
          {value}%
        </text>
      </svg>
      {label && <span className="analytics-ring-label">{label}</span>}
    </div>
  );
}

/* ─── Horizontal Bar Chart ─── */
function HorizontalBarChart({ data, maxValue }) {
  const max = maxValue || Math.max(...data.map((d) => d.count), 1);
  return (
    <div className="analytics-hbar-chart">
      {data.map((item, i) => (
        <div key={item.department} className="analytics-hbar-row" style={{ animationDelay: `${i * 80}ms` }}>
          <span className="analytics-hbar-label">{item.department}</span>
          <div className="analytics-hbar-track">
            <div
              className="analytics-hbar-fill"
              style={{
                width: `${Math.max((item.count / max) * 100, 4)}%`,
                background: `linear-gradient(90deg, ${CHART_COLORS[i % CHART_COLORS.length]}, ${CHART_COLORS[(i + 1) % CHART_COLORS.length]})`,
                animationDelay: `${i * 100 + 200}ms`,
              }}
            />
            <div className="analytics-hbar-risk-dots">
              {item.high > 0 && <span className="analytics-risk-dot high" title={`${item.high} high risk`}>{item.high}H</span>}
              {item.medium > 0 && <span className="analytics-risk-dot medium" title={`${item.medium} medium risk`}>{item.medium}M</span>}
              {item.low > 0 && <span className="analytics-risk-dot low" title={`${item.low} low risk`}>{item.low}L</span>}
            </div>
          </div>
          <span className="analytics-hbar-value">{item.count}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── Donut Chart ─── */
function DonutChart({ data, size = 180 }) {
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 20;
  const innerRadius = radius * 0.58;
  let cumAngle = -90;

  const slices = data.map((item, i) => {
    const angle = (item.count / total) * 360;
    const startAngle = cumAngle;
    cumAngle += angle;
    const endAngle = cumAngle;

    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;

    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);
    const ix1 = cx + innerRadius * Math.cos(endRad);
    const iy1 = cy + innerRadius * Math.sin(endRad);
    const ix2 = cx + innerRadius * Math.cos(startRad);
    const iy2 = cy + innerRadius * Math.sin(startRad);

    const largeArc = angle > 180 ? 1 : 0;
    const path = [
      `M ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
      `L ${ix1} ${iy1}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix2} ${iy2}`,
      "Z",
    ].join(" ");

    return (
      <path
        key={item.label}
        d={path}
        fill={CHART_COLORS[i % CHART_COLORS.length]}
        className="analytics-donut-slice"
        style={{ animationDelay: `${i * 120}ms` }}
      >
        <title>{item.label}: {item.count} ({Math.round((item.count / total) * 100)}%)</title>
      </path>
    );
  });

  return (
    <div className="analytics-donut-wrap">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices}
        <text x="50%" y="48%" dominantBaseline="central" textAnchor="middle" className="analytics-donut-total">{total}</text>
        <text x="50%" y="60%" dominantBaseline="central" textAnchor="middle" className="analytics-donut-label">total</text>
      </svg>
      <div className="analytics-donut-legend">
        {data.map((item, i) => (
          <div key={item.label} className="analytics-legend-item">
            <span className="analytics-legend-dot" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
            <span>{item.label}</span>
            <strong>{item.count}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Mini bar chart for categories ─── */
function MiniBarChart({ data, color = "#144a57" }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <div className="analytics-mini-bars">
      {data.map((item, i) => (
        <div key={item.label} className="analytics-mini-bar-row" style={{ animationDelay: `${i * 60}ms` }}>
          <span className="analytics-mini-label">{item.label}</span>
          <div className="analytics-mini-track">
            <div
              className="analytics-mini-fill"
              style={{
                width: `${Math.max((item.count / max) * 100, 6)}%`,
                background: RISK_COLORS[item.label] || color,
                animationDelay: `${i * 80 + 100}ms`,
              }}
            />
          </div>
          <span className="analytics-mini-value">{item.count}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── Trend area chart ─── */
function TrendChart({ data }) {
  if (!data || data.length === 0) {
    return <p style={{ color: "var(--muted)" }}>No trend data available yet. Upload more cases to see trends.</p>;
  }

  const W = 520;
  const H = 200;
  const padding = { top: 20, right: 20, bottom: 40, left: 40 };
  const chartW = W - padding.left - padding.right;
  const chartH = H - padding.top - padding.bottom;

  const maxVal = Math.max(...data.map((d) => d.total), 1);
  const stepX = data.length > 1 ? chartW / (data.length - 1) : chartW;

  const buildPath = (key) => {
    return data.map((d, i) => {
      const x = padding.left + (data.length > 1 ? i * stepX : chartW / 2);
      const y = padding.top + chartH - (d[key] / maxVal) * chartH;
      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
    }).join(" ");
  };

  const buildAreaPath = (key) => {
    const linePath = buildPath(key);
    const lastX = padding.left + (data.length > 1 ? (data.length - 1) * stepX : chartW / 2);
    const firstX = padding.left;
    const baseline = padding.top + chartH;
    return `${linePath} L ${lastX} ${baseline} L ${firstX} ${baseline} Z`;
  };

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} className="analytics-trend-svg">
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
        const y = padding.top + chartH * (1 - frac);
        return (
          <g key={frac}>
            <line x1={padding.left} y1={y} x2={W - padding.right} y2={y} stroke="rgba(0,0,0,0.06)" strokeDasharray="4" />
            <text x={padding.left - 6} y={y + 4} textAnchor="end" className="analytics-trend-tick">{Math.round(maxVal * frac)}</text>
          </g>
        );
      })}

      {/* Areas */}
      <path d={buildAreaPath("pending")} fill="rgba(185,131,47,0.15)" className="analytics-trend-area" />
      <path d={buildAreaPath("approved")} fill="rgba(43,108,75,0.15)" className="analytics-trend-area" />

      {/* Lines */}
      <path d={buildPath("total")} fill="none" stroke="#144a57" strokeWidth="2.5" className="analytics-trend-line" />
      <path d={buildPath("approved")} fill="none" stroke="#2b6c4b" strokeWidth="2" strokeDasharray="6 3" className="analytics-trend-line" />
      <path d={buildPath("pending")} fill="none" stroke="#b9832f" strokeWidth="2" strokeDasharray="6 3" className="analytics-trend-line" />

      {/* Dots and labels */}
      {data.map((d, i) => {
        const x = padding.left + (data.length > 1 ? i * stepX : chartW / 2);
        const y = padding.top + chartH - (d.total / maxVal) * chartH;
        const label = d.month.length >= 7 ? d.month.slice(5) : d.month;
        return (
          <g key={d.month}>
            <circle cx={x} cy={y} r="4" fill="#144a57" className="analytics-trend-dot" style={{ animationDelay: `${i * 150}ms` }}>
              <title>{d.month}: {d.total} total, {d.approved} approved, {d.pending} pending</title>
            </circle>
            <text x={x} y={H - 8} textAnchor="middle" className="analytics-trend-tick">{label}</text>
          </g>
        );
      })}

      {/* Legend */}
      <circle cx={W - 150} cy={12} r="4" fill="#144a57" />
      <text x={W - 142} y={16} className="analytics-trend-legend-text">Total</text>
      <circle cx={W - 100} cy={12} r="4" fill="#2b6c4b" />
      <text x={W - 92} y={16} className="analytics-trend-legend-text">Approved</text>
      <circle cx={W - 40} cy={12} r="4" fill="#b9832f" />
      <text x={W - 32} y={16} className="analytics-trend-legend-text">Pending</text>
    </svg>
  );
}

/* ─── Main Analytics View ─── */
export default function AnalyticsView({ analytics }) {
  const { language } = useLanguage();
  const t = useTranslations(language);

  if (!analytics) {
    return <section className="dashboard-view empty-card"><p>Loading analytics...</p></section>;
  }

  const { pendingByDepartment, departmentPerformance, complianceTrends, categories, totals } = analytics;

  return (
    <section className="dashboard-view analytics-view">
      <div className="dashboard-hero">
        <div>
          <p className="micro-label">{t.advancedAnalytics}</p>
          <h2>{t.intelligenceDashboard}</h2>
          <p>Deep-dive into case distribution, department performance, compliance timelines, and judgment categorization.</p>
        </div>
      </div>

      {/* ── Summary Stats ── */}
      <div className="analytics-stat-strip">
        <article className="analytics-stat-pill">
          <span className="analytics-stat-icon" style={{ background: "rgba(20,74,87,0.1)", color: "#144a57" }}>📊</span>
          <div>
            <strong><AnimatedNumber value={totals.totalCases} /></strong>
            <span>{t.totalCases}</span>
          </div>
        </article>
        <article className="analytics-stat-pill">
          <span className="analytics-stat-icon" style={{ background: "rgba(43,108,75,0.1)", color: "#2b6c4b" }}>✓</span>
          <div>
            <strong><AnimatedNumber value={totals.totalApproved} /></strong>
            <span>{t.approved}</span>
          </div>
        </article>
        <article className="analytics-stat-pill">
          <span className="analytics-stat-icon" style={{ background: "rgba(185,131,47,0.1)", color: "#b9832f" }}>⏳</span>
          <div>
            <strong><AnimatedNumber value={totals.totalPending} /></strong>
            <span>{t.pending}</span>
          </div>
        </article>
        <article className="analytics-stat-pill">
          <span className="analytics-stat-icon" style={{ background: "rgba(178,69,47,0.1)", color: "#b2452f" }}>⚠</span>
          <div>
            <strong><AnimatedNumber value={totals.highRiskCount} /></strong>
            <span>{t.highRisk}</span>
          </div>
        </article>
        <article className="analytics-stat-pill">
          <span className="analytics-stat-icon" style={{ background: "rgba(139,92,246,0.1)", color: "#8B5CF6" }}>%</span>
          <div>
            <strong><AnimatedNumber value={totals.avgConfidence} />%</strong>
            <span>{t.avgConfidence}</span>
          </div>
        </article>
      </div>

      {/* ── Row 1: Pending Cases + Department Performance ── */}
      <div className="dashboard-grid">
        <article className="glass-card analytics-card">
          <div className="card-head">
            <div>
              <p className="micro-label">{t.caseLoad}</p>
              <h3>{t.pendingByDepartment}</h3>
            </div>
          </div>
          {pendingByDepartment.length > 0 ? (
            <HorizontalBarChart data={pendingByDepartment} />
          ) : (
            <p className="analytics-empty">No pending cases — all caught up! 🎉</p>
          )}
        </article>

        <article className="glass-card analytics-card">
          <div className="card-head">
            <div>
              <p className="micro-label">{t.performance}</p>
              <h3>{t.departmentScorecard}</h3>
            </div>
          </div>
          <div className="analytics-perf-grid">
            {departmentPerformance.map((dept) => (
              <div key={dept.department} className="analytics-perf-card">
                <h4>{dept.department}</h4>
                <div className="analytics-perf-metrics">
                  <ProgressRing value={dept.approvalRate} color="#2b6c4b" label={t.approved} size={64} stroke={5} />
                  <ProgressRing value={dept.avgConfidence} color="#144a57" label={t.confidence} size={64} stroke={5} />
                </div>
                <div className="analytics-perf-stats">
                  <span>{dept.total} {t.total}</span>
                  <span>{dept.highRisk} {t.highRisk}</span>
                  {dept.avgComplianceDays && <span>{dept.avgComplianceDays}d avg compliance</span>}
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>

      {/* ── Row 2: Compliance Trends ── */}
      <article className="glass-card analytics-card analytics-full-width">
        <div className="card-head">
          <div>
            <p className="micro-label">{t.timeline}</p>
            <h3>{t.complianceTrends}</h3>
          </div>
        </div>
        <TrendChart data={complianceTrends} />
      </article>

      {/* ── Row 3: Judgment Categories ── */}
      <div className="dashboard-grid">
        <article className="glass-card analytics-card">
          <div className="card-head">
            <div>
              <p className="micro-label">{t.classification}</p>
              <h3>{t.legalAreaBreakdown}</h3>
            </div>
          </div>
          <DonutChart data={categories.legalAreas} />
        </article>

        <article className="glass-card analytics-card">
          <div className="card-head">
            <div>
              <p className="micro-label">{t.outcomeAnalysis}</p>
              <h3>{t.dispositionRisk}</h3>
            </div>
          </div>
          <div className="analytics-dual-mini">
            <div>
              <p className="analytics-mini-title">{t.disposition}</p>
              <MiniBarChart data={categories.dispositions} color="#144a57" />
            </div>
            <div>
              <p className="analytics-mini-title">{t.riskLevel}</p>
              <MiniBarChart data={categories.riskLevels} />
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
