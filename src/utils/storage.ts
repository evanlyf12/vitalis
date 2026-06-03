import { STORAGE_KEY, MEDS_KEY, DEFAULT_MEDS } from "./constants";
import { todayKey } from "./dates";
import type { Entry, Medication } from "../types";

export function initEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function initMeds() {
  try {
    const raw = localStorage.getItem(MEDS_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved.date === todayKey()) return saved.meds;
    }
  } catch {}
  return DEFAULT_MEDS.map(m => ({ ...m, status: "upcoming" }));
}

export function saveEntries(entries: Entry[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); } catch {}
}

export function saveMeds(meds: Medication[]) {
  try {
    localStorage.setItem(MEDS_KEY, JSON.stringify({ date: todayKey(), meds }));
  } catch {}
}