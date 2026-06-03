import type { Entry } from "../types";

export function calcFlareRisk(entries: Entry[]) {
  const recent = entries.slice(-5);
  if (recent.length < 2) return null;
  let score = 0;
  recent.forEach(e => {
    if (e.sleep < 5) score += 25;
    else if (e.sleep < 6) score += 12;
    if (e.energy < 4) score += 20;
    else if (e.energy < 6) score += 8;
    if (e.pain > 6) score += 20;
    else if (e.pain > 4) score += 10;
    if (e.stress > 6) score += 15;
    score += (e.symptoms?.length || 0) * 3;
  });
  return Math.min(Math.round(score / recent.length), 100);
}

export function wellbeingScore(entry: Entry | null): number | null {
  if (!entry) return null;
  const s = Math.round(
    (entry.energy / 10) * 30 +
    (entry.sleep / 10) * 25 +
    ((10 - entry.pain) / 10) * 25 +
    ((10 - entry.stress) / 10) * 20
  );
  return Math.min(s, 100);
}