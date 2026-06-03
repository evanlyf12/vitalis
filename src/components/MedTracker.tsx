import type { Medication } from "../types";
import "./MedTracker.css";

interface MedTrackerProps {
  meds: Medication[];
  onToggle: (id: number) => void;
}

export function MedTracker({ meds, onToggle }: MedTrackerProps) {
  return (
    <div className="card">
      <div className="card-title">Medications — Today</div>
      <div className="med-grid">
        {meds.map(m => (
          <div className="med-item" key={m.id}>
            <div className={`med-icon ${m.status}`} aria-hidden="true">💊</div>
            <div>
              <div className="med-name">{m.name}</div>
              <div className="med-time">{m.time}</div>
            </div>
            <button
              className={`med-badge ${m.status}`}
              onClick={() => onToggle(m.id)}
              aria-label={`Mark ${m.name} as ${m.status === "taken" ? "not taken" : "taken"}`}
            >
              {m.status}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}