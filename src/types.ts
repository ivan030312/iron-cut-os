export type TabId = "today" | "train" | "fuel" | "bench" | "sync";
export type ThemeMode = "light" | "dark";
export type WorkoutDayId = "push-a" | "pull-a" | "push-b" | "pull-b" | "bonus";

export interface SetPrescription {
  id: string;
  label: string;
  weightKg: number;
  reps: string;
  rir: string;
  isBodyweight?: boolean;
}

export interface ExerciseItem {
  id: string;
  name: string;
  xunjiName: string;
  restSeconds: number;
  breathCue?: "吸氣開肋" | "吐氣收肋" | "背部焚決" | "核心穩壓";
  cue: string;
  swap247: string;
  progression: string;
  isBarbell?: boolean;
  sets: SetPrescription[];
  examSets?: number;
}

export interface WorkoutTemplate {
  id: WorkoutDayId;
  code: string;
  title: string;
  weekday: string;
  weekdayIndex: number; // 0=Sun..6=Sat
  focus: string;
  durationMin: string;
  totalSets: number;
  accentColor: string;
  warmup: string[];
  exercises: ExerciseItem[];
}

export interface WeighInEntry {
  date: string; // YYYY-MM-DD
  weightKg: number;
  steps?: number;
  sleepHrs?: number;
  proteinHit?: boolean;
  note?: string;
}

export interface BenchPoint {
  date: string;
  shortDate: string;
  phase: "10月平組" | "11月8×8容量" | "12月停滯" | "W1破關";
  topWeight: number;
  topReps: number;
  e1rm: number;
  setsDetail: string;
  restSec: number;
  note: string;
}

export interface LiftRadarRow {
  exercise: string;
  peak90d: string;
  latest: string;
  e1rm: number;
  relBw: string;
  status: "pr" | "steady" | "watch";
  note: string;
}

export interface MealFoodItem {
  id: string;
  name: string;
  category: "green" | "yellow" | "red" | "hold2h" | "711";
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  orderScript: string;
  note: string;
}

export interface QuickProteinAnchor {
  id: string;
  label: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  slot: "早" | "午" | "練" | "晚" | "補";
}

export interface DailyLogState {
  checkedHabits: string[];
  foodEntryIds: string[];
  customKcal: number;
  customProtein: number;
}

export interface CompletedSetMap {
  [key: string]: {
    done: boolean;
    weightKg?: number;
    reps?: string;
  };
}

export interface AppState {
  theme: ThemeMode;
  weighIns: WeighInEntry[];
  dailyLogs: Record<string, DailyLogState>;
  completedSets: Record<string, CompletedSetMap>; // date -> { exerciseId:setIdx -> status }
  examMode: boolean;
}
