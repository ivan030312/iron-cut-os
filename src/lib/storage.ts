import { AppState, DailyLogState } from "../types";
import { INITIAL_WEIGH_INS } from "../data/history";

const STORAGE_KEY = "iron-cut-os-state-v1";

export function defaultDailyLog(): DailyLogState {
  return {
    checkedHabits: [],
    foodEntryIds: [],
    customKcal: 0,
    customProtein: 0,
  };
}

export function getInitialState(): AppState {
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  const fallback: AppState = {
    theme: prefersDark ? "dark" : "light",
    weighIns: INITIAL_WEIGH_INS,
    dailyLogs: {},
    completedSets: {},
    examMode: false,
  };

  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      theme: parsed.theme === "dark" || parsed.theme === "light" ? parsed.theme : fallback.theme,
      weighIns:
        Array.isArray(parsed.weighIns) && parsed.weighIns.length > 0
          ? parsed.weighIns
          : INITIAL_WEIGH_INS,
      dailyLogs: parsed.dailyLogs && typeof parsed.dailyLogs === "object" ? parsed.dailyLogs : {},
      completedSets:
        parsed.completedSets && typeof parsed.completedSets === "object"
          ? parsed.completedSets
          : {},
      examMode: Boolean(parsed.examMode),
    };
  } catch {
    return fallback;
  }
}

export function saveState(state: AppState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function exportBodyweightCsv(state: AppState): string {
  const header = "date,weight_kg,steps,est_kcal,est_protein_g,sleep_hrs,notes";
  const rows = [...state.weighIns]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((w) => {
      const noteEsc = (w.note || "").replace(/"/g, '""');
      return `${w.date},${w.weightKg.toFixed(1)},${w.steps ?? ""},,,${w.sleepHrs ?? ""},"${noteEsc}"`;
    });
  return [header, ...rows].join("\n");
}
