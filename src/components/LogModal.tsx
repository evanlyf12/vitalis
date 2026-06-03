import { useState } from "react";
import { todayKey } from "../utils/dates";
import { TRIGGER_OPTIONS, SYMPTOM_OPTIONS } from "../utils/constants";  
import type { Entry } from "../types";
import type { CustomCSSProperties } from "../types";
import "./LogModal.css";

interface LogModalProps {
  onClose: () => void;
  onSave: (entry: Entry) => void;
  existing?: Entry;
}

export function LogModal({ onClose, onSave, existing }: LogModalProps) {
  const [energy, setEnergy]   = useState(existing?.energy  ?? 5);
  const [sleep,  setSleep]    = useState(existing?.sleep   ?? 7);
  const [pain,   setPain]     = useState(existing?.pain    ?? 3);
  const [stress, setStress]   = useState(existing?.stress  ?? 4);
  const [triggers, setTriggers] = useState(existing?.triggers ?? []);
  const [symptoms, setSymptoms] = useState(existing?.symptoms ?? []);

  function toggleArr(arr: string[], setArr: React.Dispatch<React.SetStateAction<string[]>>, val: string) {
    setArr(arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val]);
  }

  function handleSave() {
    onSave({ energy, sleep, pain, stress, triggers, symptoms, date: todayKey(), ts: Date.now() });
    onClose();
  }

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Log today's check-in">
      <div className="modal">
        <div className="modal-title">Today's Check-In</div>
        <div className="form-wrap">
          {[
            { label:"Energy",     val: energy,  set: setEnergy,  color:"var(--accent)" },
            { label:"Sleep (hrs)",val: sleep,   set: setSleep,   color:"var(--info)" },
            { label:"Pain level", val: pain,    set: setPain,    color:"var(--warn)" },
            { label:"Stress",     val: stress,  set: setStress,  color:"var(--yellow)" },
          ].map(({ label, val, set, color }) => (
            <div className="form-row" key={label}>
              <label className="form-label">{label}<span style={{ color }}>{val}</span></label>
              <div className="slider-wrap">
                <span style={{ fontSize:"0.72rem", color:"var(--text-3)" }}>0</span>
                <input type="range" className="slider" min="0" max="10" step="0.5"
                  value={val} onChange={e => set(parseFloat(e.target.value))}
                  style={{ "--c": color } as CustomCSSProperties}
                  aria-label={label} />
                <span style={{ fontSize:"0.72rem", color:"var(--text-3)" }}>10</span>
              </div>
            </div>
          ))}

          <div className="form-row">
            <label className="form-label">Triggers today</label>
            <div className="tag-wrap">
              {TRIGGER_OPTIONS.map(t => (
                <button key={t} className={`tag-opt ${triggers.includes(t)?"on":""}`}
                  onClick={() => toggleArr(triggers, setTriggers, t)}
                  type="button" aria-pressed={triggers.includes(t)}>{t}</button>
              ))}
            </div>
          </div>

          <div className="form-row">
            <label className="form-label">Symptoms today</label>
            <div className="tag-wrap">
              {SYMPTOM_OPTIONS.map(s => (
                <button key={s} className={`tag-opt ${symptoms.includes(s)?"on":""}`}
                  onClick={() => toggleArr(symptoms, setSymptoms, s)}
                  type="button" aria-pressed={symptoms.includes(s)}>{s}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave}>Save entry</button>
        </div>
      </div>
    </div>
  );
}