import type { Entry } from "../types";
import "./StatCards.css";

interface WbRingProps {
  score: number;
}

function WbRing({ score }: WbRingProps) {
  const r = 20;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;

  return (
    <svg width="50" height="50" viewBox="0 0 50 50" aria-label={`Wellbeing score ${score}`}>
      <circle
        cx="25" cy="25" r={r}
        fill="none"
        stroke="var(--border)"
        strokeWidth="4"
      />
      <circle
        cx="25" cy="25" r={r}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="4"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 25 25)"
      />
    </svg>
  );
}

interface StatCardsProps {
  today: Entry | null;
  last14: Entry[];
  wb: number | null;
}

export function StatCards({ today, last14, wb }: StatCardsProps) {
  return (
    <div className="stat-row">

      <div className="stat-card wb-card">
        <div className="stat-label">Wellbeing Score</div>
        {wb !== null ? (
          <div className="wb-inner">
            <WbRing score={wb} />
            <div>
              <div className="wb-num">{wb}</div>
              <div className="wb-lbl">out of 100</div>
            </div>
          </div>
        ) : (
          <div style={{ fontSize: "0.8rem", color: "var(--text-3)", marginTop: "0.3rem" }}>
            Log today to see
          </div>
        )}
      </div>

      <div className="stat-card">
        <div className="stat-label">Energy Level</div>
        {today ? (
          <>
            <div className="stat-val">{today.energy} <span className="stat-unit">/ 10</span></div>
            <div className={`stat-delta ${today.energy >= 6 ? "delta-up" : today.energy <= 4 ? "delta-down" : "delta-neutral"}`}>
              {today.energy >= 6 ? "↑ Good" : today.energy <= 4 ? "↓ Low" : "→ Moderate"}
            </div>
          </>
        ) : <div className="empty-sub" style={{ marginTop: "0.5rem" }}>Not logged</div>}
      </div>

      <div className="stat-card">
        <div className="stat-label">Sleep Last Night</div>
        {today ? (
          <>
            <div className="stat-val">{today.sleep} <span className="stat-unit">hrs</span></div>
            <div className={`stat-delta ${today.sleep >= 7 ? "delta-up" : today.sleep < 5 ? "delta-down" : "delta-neutral"}`}>
              {today.sleep >= 7 ? "↑ On target" : today.sleep < 5 ? "↓ Below target" : "→ Below 7hr goal"}
            </div>
          </>
        ) : <div className="empty-sub" style={{ marginTop: "0.5rem" }}>Not logged</div>}
      </div>

      <div className="stat-card">
        <div className="stat-label">Pain-Free Days</div>
        {last14.length > 0 ? (
          <>
            <div className="stat-val">
              {last14.filter(e => e.pain <= 2).length}{" "}
              <span className="stat-unit">/ {last14.length}</span>
            </div>
            <div className="stat-delta delta-neutral">last {last14.length} days</div>
          </>
        ) : <div className="empty-sub" style={{ marginTop: "0.5rem" }}>No data yet</div>}
      </div>

    </div>
  );
}