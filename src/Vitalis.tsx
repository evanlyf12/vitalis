import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { LogModal } from "./components/LogModal";
import { Sidebar } from "./components/Sidebar";
import { StatCards } from "./components/StatCards";
import { todayKey, formatDate } from "./utils/dates";
import { initEntries, initMeds, saveEntries, saveMeds } from "./utils/storage";
import type { Entry, Medication } from "./types";
import { calcFlareRisk, wellbeingScore } from "./utils/scoring";
import { DAYS, MONTHS } from "./utils/constants";
import { MedTracker } from "./components/MedTracker";

// ─── Styles ───────────────────────────────────────────────────────────────────
const css = `
  /* Risk banner */
  .risk-banner { background: var(--warn-l); border: 1px solid #f5c6b8; border-radius: var(--radius); padding: 0.9rem 1.1rem; display: flex; align-items: center; gap: 0.9rem; margin-bottom: 0.85rem; }
  .risk-icon { width: 32px; height: 32px; border-radius: 50%; background: var(--warn); display: flex; align-items: center; justify-content: center; color: white; font-size: 0.9rem; flex-shrink: 0; }
  .risk-text { font-size: 0.82rem; color: #7a2e1a; line-height: 1.5; flex: 1; }
  .risk-dismiss { font-size: 0.72rem; color: var(--text-3); cursor: pointer; border: none; background: none; font-family: 'DM Sans',sans-serif; flex-shrink: 0; }

  /* Insight chips */
  .chip-row { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-bottom: 0.85rem; }
  .chip { font-size: 0.75rem; padding: 0.3rem 0.75rem; border-radius: 20px; border: 1px solid; line-height: 1.35; }
  .chip-red    { background: var(--warn-l);   border-color: #f5c6b8; color: #7a2e1a; }
  .chip-amber  { background: var(--yellow-l); border-color: #e9d8a6; color: #6b4a00; }
  .chip-green  { background: var(--accent-l); border-color: #b7e4c7; color: var(--accent); }
  .chip-blue   { background: var(--info-l);   border-color: #b6d4f0; color: #1a4a85; }

  /* Symptoms list */
  .sym-list { display: flex; flex-direction: column; gap: 0.45rem; }
  .sym-row  { display: flex; align-items: center; justify-content: space-between; padding: 0.6rem 0.8rem; background: var(--surface-2); border-radius: 7px; font-size: 0.82rem; }
  .sym-name { font-weight: 500; }
  .sym-time { font-size: 0.7rem; color: var(--text-3); }
  .sev-dots { display: flex; gap: 3px; }
  .sev-dot  { width: 8px; height: 8px; border-radius: 50%; }
  .sev-1 { background: var(--accent-mid); }
  .sev-2 { background: var(--yellow); }
  .sev-3 { background: var(--warn); }
  .sev-0 { background: var(--border); }

  /* Empty state */
  .empty { text-align: center; padding: 2.5rem 1rem; color: var(--text-3); }
  .empty-title { font-size: 0.9rem; font-weight: 500; color: var(--text-2); margin-bottom: 0.35rem; }
  .empty-sub { font-size: 0.8rem; }

  /* Toast */
  .toast {
    position: fixed; bottom: 1.5rem; right: 1.5rem;
    background: var(--text); color: white;
    padding: 0.7rem 1.1rem; border-radius: 8px;
    font-size: 0.82rem; font-weight: 500;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    animation: slideIn 0.2s ease-out;
    z-index: 100;
  }
  @keyframes slideIn { from { transform: translateY(8px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

  /* Export button */
  .export-row { display: flex; justify-content: flex-end; margin-bottom: 0.85rem; }

  /* Chart tooltip */
  .custom-tip { background: var(--surface); border: 1px solid var(--border); border-radius: 8px; padding: 0.6rem 0.85rem; font-size: 0.78rem; box-shadow: var(--shadow); }
  .tip-date  { font-weight: 600; color: var(--text); margin-bottom: 0.3rem; }
  .tip-row   { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.15rem; color: var(--text-2); }
  .tip-dot   { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
`;

// ─── Custom chart tooltip ──────────────────────────────────────────────────────
interface ChartPayloadItem {
  dataKey: string;
  value: number;
}

interface ChartTipProps {
  active?: boolean;
  payload?: ChartPayloadItem[];
  label?: string;
}

function ChartTip({ active, payload, label }: ChartTipProps) {
  if (!active || !payload?.length) return null;
  const colors: Record<string, string> = {
    energy: "#52b788",
    pain: "#d4522a",
    sleep: "#2563a8",
    stress: "#b07d1a",
  };
  return (
    <div className="custom-tip">
      <div className="tip-date">{label}</div>
      {payload.map((p) => (
        <div className="tip-row" key={p.dataKey}>
          <div className="tip-dot" style={{ background: colors[p.dataKey] }} />
          <span style={{ textTransform: "capitalize" }}>{p.dataKey}:</span>
          <strong style={{ color: "var(--text)" }}>{p.value}</strong>
        </div>
      ))}
    </div>
  );
}

// ─── Severity dots ─────────────────────────────────────────────────────────────
function SevDots({ level }: { level: number }) {
  return (
    <div className="sev-dots">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className={`sev-dot ${i <= level ? (level >= 4 ? "sev-3" : level >= 3 ? "sev-2" : "sev-1") : "sev-0"}`}
        />
      ))}
    </div>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────────
export default function Vitalis() {
  const [view, setView] = useState("dashboard");
  const [entries, setEntries] = useState<Entry[]>(initEntries);
  const [meds, setMeds] = useState<Medication[]>(initMeds);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState<string>("");
  const [dismissRisk, setDismissRisk] = useState(false);

  // Save entries
  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  // Save meds
  useEffect(() => {
    saveMeds(meds);
  }, [meds]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  }

  function handleSaveEntry(entry: Entry) {
    setEntries((prev) => {
      const without = prev.filter((e) => e.date !== entry.date);
      return [...without, entry].sort((a, b) => a.date.localeCompare(b.date));
    });
    showToast("✓ Check-in saved");
  }

  function toggleMed(id: number) {
    setMeds((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const next = m.status === "taken" ? "upcoming" : "taken";
        showToast(
          next === "taken"
            ? `✓ ${m.name} marked as taken`
            : `${m.name} unmarked`,
        );
        return { ...m, status: next };
      }),
    );
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(entries, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vitalis-export-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("✓ Data exported");
  }

  // Derived data
  const today = entries.find((e) => e.date === todayKey()) ?? null;
  const last14 = entries.slice(-14);
  const flareRisk = calcFlareRisk(entries);
  const wb = wellbeingScore(today);

  const chartData = last14.map((e) => ({
    date: formatDate(e.date),
    energy: e.energy,
    pain: e.pain,
    sleep: e.sleep,
    stress: e.stress,
  }));

  // Insights
  interface Insight {
    cls: string;
    text: string;
  }
  const insights: Insight[] = [];
  if (last14.length >= 3) {
    const recentSleep = last14.slice(-3).map((e) => e.sleep);
    if (recentSleep.every((s) => s < 6))
      insights.push({ cls: "chip-red", text: "Poor sleep 3+ nights in a row" });
    const recentPain = last14.slice(-5).map((e) => e.pain);
    const painAvgEarly = recentPain.slice(0, 2).reduce((a, b) => a + b, 0) / 2;
    const painAvgLate = recentPain.slice(-2).reduce((a, b) => a + b, 0) / 2;
    if (painAvgLate > painAvgEarly + 1)
      insights.push({
        cls: "chip-amber",
        text: "Pain intensity trending up this week",
      });
    const takenCount = meds.filter((m) => m.status === "taken").length;
    if (takenCount === meds.length)
      insights.push({
        cls: "chip-green",
        text: "All medications taken today ✓",
      });
    const stressHighDays = last14.filter((e) => e.stress > 6);
    const fatigueDays = last14.filter((e) => e.energy < 4);
    if (stressHighDays.length >= 2 && fatigueDays.length >= 2)
      insights.push({
        cls: "chip-blue",
        text: "Fatigue often follows your high-stress days",
      });
  }

  const now = new Date();

  // ── Views ──
  const renderDashboard = () => (
    <>
      <div className="page-hdr">
        <div>
          <div className="page-title serif">
            Good{" "}
            {now.getHours() < 12
              ? "morning"
              : now.getHours() < 17
                ? "afternoon"
                : "evening"}
          </div>
          <div className="page-sub">
            {DAYS[now.getDay()]}, {now.getDate()} {MONTHS[now.getMonth()]}{" "}
            {now.getFullYear()}
            {entries.length > 0 && ` · ${entries.length}-day tracking streak`}
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button
            className="btn-ghost"
            onClick={exportData}
            aria-label="Export data as JSON"
          >
            Export data
          </button>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            + Log check-in
          </button>
        </div>
      </div>

      {/* Flare risk */}
      {!dismissRisk && flareRisk !== null && flareRisk >= 50 && (
        <div className="risk-banner" role="alert">
          <div className="risk-icon" aria-hidden="true">
            ⚡
          </div>
          <div className="risk-text">
            <strong>
              Flare-up risk: {flareRisk >= 75 ? "High" : "Elevated"} (
              {flareRisk}%)
            </strong>{" "}
            — Based on your recent sleep, stress, and symptom patterns. Consider
            rest and check your medication schedule.
          </div>
          <button
            className="risk-dismiss"
            onClick={() => setDismissRisk(true)}
            aria-label="Dismiss flare risk alert"
          >
            Dismiss ×
          </button>
        </div>
      )}

      {/* Insight chips */}
      {insights.length > 0 && (
        <div className="chip-row" role="list" aria-label="Health insights">
          {insights.map((ins, i) => (
            <span key={i} className={`chip ${ins.cls}`} role="listitem">
              {ins.text}
            </span>
          ))}
        </div>
      )}

      {/* Stat cards */}
      <StatCards today={today} last14={last14} wb={wb} />

      {/* Charts */}
      <div className="grid-2">
        <div className="card">
          <div className="card-title">
            Energy & Pain — Last {last14.length || 14} Days
            <button
              className="card-title-action"
              onClick={() => setView("trends")}
            >
              View all trends →
            </button>
          </div>
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart
                data={chartData}
                margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="gEnergy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#52b788" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#52b788" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gPain" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d4522a" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#d4522a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: "var(--text-3)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[0, 10]}
                  tick={{ fontSize: 10, fill: "var(--text-3)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTip />} />
                <Area
                  type="monotone"
                  dataKey="energy"
                  stroke="#52b788"
                  strokeWidth={2}
                  fill="url(#gEnergy)"
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="pain"
                  stroke="#d4522a"
                  strokeWidth={2}
                  fill="url(#gPain)"
                  dot={false}
                  strokeDasharray="5 3"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty">
              <div className="empty-title">No chart data yet</div>
              <div className="empty-sub">
                Log 2+ check-ins to see your trends
              </div>
            </div>
          )}
        </div>

        {/* Today's symptoms */}
        <div className="card">
          <div className="card-title">Today's Symptoms</div>
          {today !== null && today.symptoms.length > 0 ? (
            <div className="sym-list">
              {today.symptoms.map((s, i) => (
                <div className="sym-row" key={s}>
                  <div>
                    <div className="sym-name">{s}</div>
                    <div className="sym-time">Logged today</div>
                  </div>
                  <SevDots
                    level={Math.ceil((today.pain || 3) * ((5 - i * 0.5) / 5))}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="empty">
              <div className="empty-title">No symptoms logged today</div>
              <div className="empty-sub">
                Use the check-in button to log how you're feeling
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid-2-eq">
        {/* Triggers */}
        <div className="card">
          <div className="card-title">Today's Triggers</div>
          {today !== null && today.triggers.length > 0 ? (
            <div className="tag-wrap">
              {today.triggers.map((t) => (
                <span key={t} className="chip chip-amber">
                  {t}
                </span>
              ))}
            </div>
          ) : (
            <div className="empty">
              <div className="empty-title">No triggers logged</div>
              <div className="empty-sub">Log check-in to add triggers</div>
            </div>
          )}
        </div>

        {/* Medications */}
        <MedTracker meds={meds} onToggle={toggleMed} />
      </div>
    </>
  );

  const renderTrends = () => (
    <>
      <div className="page-hdr">
        <div>
          <div className="page-title serif">Trends</div>
          <div className="page-sub">
            All logged data · {entries.length} entries
          </div>
        </div>
        <button className="btn-ghost" onClick={() => setView("dashboard")}>
          ← Back
        </button>
      </div>

      {chartData.length > 1 ? (
        <>
          <div className="card" style={{ marginBottom: "0.85rem" }}>
            <div className="card-title">Energy, Sleep & Stress over time</div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart
                data={chartData}
                margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: "var(--text-3)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[0, 10]}
                  tick={{ fontSize: 10, fill: "var(--text-3)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTip />} />
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                />
                <Line
                  type="monotone"
                  dataKey="energy"
                  stroke="#52b788"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="sleep"
                  stroke="#2563a8"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="stress"
                  stroke="#b07d1a"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  strokeDasharray="4 3"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <div className="card-title">Pain Intensity over time</div>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart
                data={chartData}
                margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="gPain2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#d4522a" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#d4522a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: "var(--text-3)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[0, 10]}
                  tick={{ fontSize: 10, fill: "var(--text-3)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTip />} />
                <Area
                  type="monotone"
                  dataKey="pain"
                  stroke="#d4522a"
                  strokeWidth={2}
                  fill="url(#gPain2)"
                  dot={{ r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </>
      ) : (
        <div className="card">
          <div className="empty">
            <div className="empty-title">Not enough data yet</div>
            <div className="empty-sub">
              Log at least 2 check-ins to see your trend charts
            </div>
          </div>
        </div>
      )}
    </>
  );

  const renderLog = () => (
    <>
      <div className="page-hdr">
        <div>
          <div className="page-title serif">Entry Log</div>
          <div className="page-sub">{entries.length} total entries</div>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button className="btn-ghost" onClick={exportData}>
            Export JSON
          </button>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            + Log check-in
          </button>
        </div>
      </div>
      {entries.length > 0 ? (
        <div className="card">
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "0.83rem",
            }}
          >
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {[
                  "Date",
                  "Energy",
                  "Sleep",
                  "Pain",
                  "Stress",
                  "Symptoms",
                  "Triggers",
                ].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: "0.5rem 0.75rem",
                      textAlign: "left",
                      fontSize: "0.65rem",
                      fontWeight: 600,
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      color: "var(--text-3)",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...entries].reverse().map((e) => (
                <tr
                  key={e.date}
                  style={{ borderBottom: "0.5px solid var(--border)" }}
                >
                  <td style={{ padding: "0.6rem 0.75rem", fontWeight: 500 }}>
                    {formatDate(e.date)}
                  </td>
                  <td
                    style={{
                      padding: "0.6rem 0.75rem",
                      color:
                        e.energy >= 7
                          ? "var(--accent)"
                          : e.energy <= 4
                            ? "var(--warn)"
                            : "var(--text)",
                    }}
                  >
                    {e.energy}
                  </td>
                  <td
                    style={{
                      padding: "0.6rem 0.75rem",
                      color:
                        e.sleep >= 7
                          ? "var(--accent)"
                          : e.sleep < 5
                            ? "var(--warn)"
                            : "var(--text)",
                    }}
                  >
                    {e.sleep}
                  </td>
                  <td
                    style={{
                      padding: "0.6rem 0.75rem",
                      color:
                        e.pain >= 7
                          ? "var(--warn)"
                          : e.pain <= 2
                            ? "var(--accent)"
                            : "var(--text)",
                    }}
                  >
                    {e.pain}
                  </td>
                  <td
                    style={{
                      padding: "0.6rem 0.75rem",
                      color: e.stress >= 7 ? "var(--warn)" : "var(--text)",
                    }}
                  >
                    {e.stress}
                  </td>
                  <td
                    style={{
                      padding: "0.6rem 0.75rem",
                      color: "var(--text-2)",
                      fontSize: "0.75rem",
                    }}
                  >
                    {e.symptoms?.join(", ") || "—"}
                  </td>
                  <td
                    style={{
                      padding: "0.6rem 0.75rem",
                      color: "var(--text-2)",
                      fontSize: "0.75rem",
                    }}
                  >
                    {e.triggers?.join(", ") || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card">
          <div className="empty">
            <div className="empty-title">No entries yet</div>
            <div className="empty-sub">
              Hit "Log check-in" to record your first entry
            </div>
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
      <style>{css}</style>
      <div className="shell">
        {/* Sidebar */}
        <Sidebar
          view={view}
          entryCount={entries.length}
          onNavigate={setView}
          onLogToday={() => setShowModal(true)}
          onExport={exportData}
        />

        {/* Main */}
        <main className="main" id="main-content">
          {view === "dashboard" && renderDashboard()}
          {view === "trends" && renderTrends()}
          {view === "log" && renderLog()}
        </main>
      </div>

      {showModal && (
        <LogModal
          onClose={() => setShowModal(false)}
          onSave={handleSaveEntry}
          existing={entries.find((e) => e.date === todayKey())}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}
