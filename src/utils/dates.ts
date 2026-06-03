import { MONTHS } from "./constants";

export function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

export function formatDate(key: string) {
  const [y,m,d] = key.split("-");
  return `${d} ${MONTHS[parseInt(m)-1]}`;
}