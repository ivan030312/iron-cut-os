import { WeighInEntry } from "../types";
import { ATHLETE_PROFILE } from "../data/program";

export function epleyE1RM(weightKg: number, reps: number): number {
  if (!weightKg || !reps || reps <= 0) return 0;
  if (reps <= 1) return Math.round(weightKg * 10) / 10;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

export function roundToPlate(weightKg: number, step = 2.5): number {
  return Math.round(weightKg / step) * step;
}

export interface PlateBreakdown {
  barKg: number;
  targetKg: number;
  perSideKg: number;
  platesPerSide: { kg: number; color: string }[];
  remainderKg: number;
}

const STANDARD_PLATES = [
  { kg: 20, color: "#2563EB" },
  { kg: 15, color: "#D97706" },
  { kg: 10, color: "#157A56" },
  { kg: 5, color: "#4B5563" },
  { kg: 2.5, color: "#C6322A" },
  { kg: 1.25, color: "#6B7280" },
  { kg: 0.5, color: "#9CA3AF" },
];

export function computeBarbellPlates(targetKg: number, barKg = 20): PlateBreakdown {
  const usable = Math.max(0, targetKg - barKg);
  let rem = Math.round((usable / 2) * 100) / 100;
  const platesPerSide: { kg: number; color: string }[] = [];

  for (const plate of STANDARD_PLATES) {
    while (rem >= plate.kg - 0.001) {
      platesPerSide.push(plate);
      rem = Math.round((rem - plate.kg) * 100) / 100;
    }
  }
  return {
    barKg,
    targetKg,
    perSideKg: Math.round((usable / 2) * 100) / 100,
    platesPerSide,
    remainderKg: rem,
  };
}

export interface CutAnalysis {
  latestWeight: number;
  latestDate: string;
  recent7Avg: number;
  recent7Count: number;
  prev7Avg: number | null;
  weeklyLossKg: number | null;
  weeklyLossPct: number | null;
  remainingTo72: number;
  remainingToStage1: number;
  remainingToStage2: number;
  progressPctStage1: number;
  etaWeeksStage1: number | null;
  verdictTone: "jade" | "amber" | "crimson" | "neutral";
  verdictTitle: string;
  verdictAction: string;
}

function daysDiff(isoA: string, isoB: string): number {
  const a = new Date(isoA + "T00:00:00Z").getTime();
  const b = new Date(isoB + "T00:00:00Z").getTime();
  return Math.round((a - b) / 86400000);
}

export function analyzeWeighIns(entries: WeighInEntry[]): CutAnalysis {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length === 0) {
    return {
      latestWeight: ATHLETE_PROFILE.startWeightKg,
      latestDate: "2026-12-27",
      recent7Avg: ATHLETE_PROFILE.startWeightKg,
      recent7Count: 0,
      prev7Avg: null,
      weeklyLossKg: null,
      weeklyLossPct: null,
      remainingTo72: 3.0,
      remainingToStage1: 5.5,
      remainingToStage2: 7.5,
      progressPctStage1: 0,
      etaWeeksStage1: 12,
      verdictTone: "neutral",
      verdictTitle: "建立第 1 週體重基線中",
      verdictAction: "每日朝早空腹記錄，儲滿 2 週自動啟動熱量決策引擎。",
    };
  }

  const latest = sorted[sorted.length - 1];
  const recent7 = sorted.filter((e) => daysDiff(latest.date, e.date) < 7);
  const prev7 = sorted.filter((e) => {
    const d = daysDiff(latest.date, e.date);
    return d >= 7 && d < 14;
  });

  const avg = (arr: WeighInEntry[]) => arr.reduce((s, x) => s + x.weightKg, 0) / arr.length;
  const recent7Avg = Math.round(avg(recent7) * 100) / 100;
  const prev7Avg = prev7.length > 0 ? Math.round(avg(prev7) * 100) / 100 : null;
  const weeklyLossKg = prev7Avg !== null ? Math.round((prev7Avg - recent7Avg) * 100) / 100 : null;
  const weeklyLossPct =
    weeklyLossKg !== null && prev7Avg ? Math.round((weeklyLossKg / prev7Avg) * 10000) / 100 : null;

  const totalToLose = ATHLETE_PROFILE.startWeightKg - ATHLETE_PROFILE.stage1TargetKg;
  const lostSoFar = Math.max(0, ATHLETE_PROFILE.startWeightKg - recent7Avg);
  const progressPctStage1 = Math.min(100, Math.round((lostSoFar / totalToLose) * 100));

  const remainingTo72 = Math.max(0, Math.round((recent7Avg - ATHLETE_PROFILE.midMilestoneKg) * 100) / 100);
  const remainingToStage1 = Math.max(0, Math.round((recent7Avg - ATHLETE_PROFILE.stage1TargetKg) * 100) / 100);
  const remainingToStage2 = Math.max(0, Math.round((recent7Avg - ATHLETE_PROFILE.stage2TargetKg) * 100) / 100);

  const etaWeeksStage1 =
    weeklyLossKg !== null && weeklyLossKg > 0.08 && remainingToStage1 > 0
      ? Math.ceil(remainingToStage1 / weeklyLossKg)
      : remainingToStage1 === 0
      ? 0
      : 12;

  let verdictTone: CutAnalysis["verdictTone"] = "neutral";
  let verdictTitle = "第 1 週基線校準期";
  let verdictAction = "維持 1,950–2,000 kcal ＋ 160 g 蛋白 ＋ 9,500–11,000 步；滿 2 週即自動校準。";

  if (weeklyLossKg !== null) {
    if (weeklyLossKg >= 0.35 && weeklyLossKg <= 0.65) {
      verdictTone = "jade";
      verdictTitle = "黃金減脂速度（保肌最佳區間）";
      verdictAction = "維持現有 1,950–2,000 kcal 與步數，咩都唔使改！";
    } else if (weeklyLossKg < 0.25) {
      verdictTone = "amber";
      verdictTitle = "減速偏慢（< 0.25 kg/週）";
      verdictAction = "若連續 2 週如此，二選一：① 每日 -150 kcal（少半碗飯／收油）或 ② 每日 +2,000 步。";
    } else if (weeklyLossKg > 0.75) {
      verdictTone = "crimson";
      verdictTitle = "減速偏快（> 0.75 kg/週）";
      verdictAction = "若已過首週去水期且感覺疲勞，每日加返 +150–200 kcal 練前碳水保力量！";
    } else {
      verdictTone = "jade";
      verdictTitle = "進度穩健（安全帶內）";
      verdictAction = "繼續保持蛋白與睡眠，下週日再檢視 7 日均值。";
    }
  }

  return {
    latestWeight: latest.weightKg,
    latestDate: latest.date,
    recent7Avg,
    recent7Count: recent7.length,
    prev7Avg,
    weeklyLossKg,
    weeklyLossPct,
    remainingTo72,
    remainingToStage1,
    remainingToStage2,
    progressPctStage1,
    etaWeeksStage1,
    verdictTone,
    verdictTitle,
    verdictAction,
  };
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatSeconds(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}
