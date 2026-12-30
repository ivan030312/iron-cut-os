import { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Disc,
  GraduationCap,
  RefreshCw,
  Wind,
} from "lucide-react";
import { WORKOUT_TEMPLATES } from "../data/program";
import { computeBarbellPlates, formatSeconds } from "../lib/metrics";
import { CompletedSetMap, WorkoutDayId } from "../types";

interface TrainViewProps {
  selectedDay: WorkoutDayId;
  onSelectDay: (id: WorkoutDayId) => void;
  examMode: boolean;
  onToggleExamMode: () => void;
  completedSets: CompletedSetMap;
  onToggleSet: (
    setKey: string,
    defaultWeight: number,
    defaultReps: string,
    restSec: number,
    exerciseName: string
  ) => void;
  onStartTimer: (sec: number, label: string) => void;
}

export function TrainView({
  selectedDay,
  onSelectDay,
  examMode,
  onToggleExamMode,
  completedSets,
  onToggleSet,
  onStartTimer,
}: TrainViewProps) {
  const [warmupOpen, setWarmupOpen] = useState(false);
  const [swapOpenIds, setSwapOpenIds] = useState<Record<string, boolean>>({});
  const [plateWeight, setPlateWeight] = useState<number | null>(75);

  const template =
    WORKOUT_TEMPLATES.find((t) => t.id === selectedDay) ?? WORKOUT_TEMPLATES[0];

  const totalVisibleSets = template.exercises.reduce((sum, ex) => {
    const cnt = examMode && ex.examSets ? Math.min(ex.examSets, ex.sets.length) : ex.sets.length;
    return sum + cnt;
  }, 0);

  const doneCount = template.exercises.reduce((sum, ex) => {
    const sets = examMode && ex.examSets ? ex.sets.slice(0, ex.examSets) : ex.sets;
    return sum + sets.filter((s) => completedSets[`${ex.id}:${s.id}`]?.done).length;
  }, 0);

  const plateBreakdown = plateWeight !== null ? computeBarbellPlates(plateWeight, 20) : null;

  return (
    <div className="space-y-4">
      {/* Day Switcher + Exam Mode */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="訓練日課表">
          {WORKOUT_TEMPLATES.map((t) => {
            const active = t.id === template.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectDay(t.id)}
                className="pressable rounded-xl border px-3 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: active ? "var(--ink-primary)" : "var(--bg-surface)",
                  color: active ? "var(--bg-canvas)" : "var(--ink-secondary)",
                  borderColor: active ? "var(--ink-primary)" : "var(--border-hairline)",
                }}
              >
                {t.code}
                <span className="ml-1 opacity-75">{t.weekday.replace("（可選）", "")}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onToggleExamMode}
          className="pressable inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold"
          style={{
            backgroundColor: examMode ? "var(--amber-soft)" : "var(--bg-surface)",
            borderColor: examMode ? "var(--amber)" : "var(--border-hairline)",
            color: examMode ? "var(--amber)" : "var(--ink-secondary)",
          }}
        >
          <GraduationCap className="h-3.5 w-3.5" />
          <span>{examMode ? "考試壓縮模式 ON（減量保強度）" : "考試週 45 分壓縮"}</span>
        </button>
      </div>

      {/* Session Header */}
      <div className="surface-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
              {template.title}
            </h2>
            <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">{template.focus}</p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="mono-num rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 font-semibold text-[var(--ink-primary)]">
              完成 {doneCount}/{totalVisibleSets} 組
            </span>
            <span className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 text-[var(--ink-secondary)]">
              {examMode ? "45 分" : template.durationMin}
            </span>
          </div>
        </div>

        {/* Collapsible Tan Warmup */}
        <button
          type="button"
          onClick={() => setWarmupOpen((v) => !v)}
          className="pressable mt-4 flex w-full items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-left text-xs font-semibold text-[var(--ink-primary)]"
        >
          <span className="inline-flex items-center gap-2">
            <Wind className="h-4 w-4 text-[var(--accent)]" />
            練前 5 分鐘譚氏動態熱身＋階梯激活（{template.warmup.length} 步）
          </span>
          {warmupOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        {warmupOpen && (
          <ul className="mt-2 space-y-1.5 rounded-xl bg-[var(--bg-subtle)] px-4 py-3 text-xs text-[var(--ink-secondary)]">
            {template.warmup.map((w, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="mono-num font-semibold text-[var(--accent)]">{idx + 1}.</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Interactive Barbell Plate Loader (Visible on Barbell Days) */}
      {(template.id === "push-a" || template.id === "push-b" || template.id === "pull-b") && (
        <div className="surface-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-primary)]">
              <Disc className="h-4 w-4 text-[var(--accent)]" />
              <span>20 kg 奧槓配片速查（點重量即睇每邊餅）</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[60, 62.5, 65, 67.5, 70, 72.5, 75, 77.5, 80].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setPlateWeight(w)}
                  className="pressable mono-num rounded-lg border px-2 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: plateWeight === w ? "var(--accent)" : "var(--bg-subtle)",
                    borderColor: plateWeight === w ? "var(--accent)" : "var(--border-hairline)",
                    color: plateWeight === w ? "#FFFFFF" : "var(--ink-secondary)",
                  }}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          {plateBreakdown && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--bg-subtle)] px-3.5 py-2.5">
              <div className="text-xs text-[var(--ink-secondary)]">
                總重 <span className="mono-num font-bold text-[var(--ink-primary)]">{plateBreakdown.targetKg} kg</span>{" "}
                ＝ 20 kg 槓 ＋ 每邊{" "}
                <span className="mono-num font-bold text-[var(--accent)]">{plateBreakdown.perSideKg} kg</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {plateBreakdown.platesPerSide.map((p, idx) => (
                  <span
                    key={idx}
                    className="mono-num rounded-md px-2 py-0.5 text-xs font-bold text-white"
                    style={{ backgroundColor: p.color }}
                  >
                    {p.kg}
                  </span>
                ))}
                {plateBreakdown.remainderKg > 0 && (
                  <span className="mono-num text-[11px] text-[var(--ink-muted)]">
                    (+{plateBreakdown.remainderKg} kg)
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Exercises List */}
      <div className="space-y-3">
        {template.exercises.map((ex, idx) => {
          const visibleSets =
            examMode && ex.examSets ? ex.sets.slice(0, ex.examSets) : ex.sets;
          const showSwap = Boolean(swapOpenIds[ex.id]);

          return (
            <article key={ex.id} className="surface-card p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="mono-num inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--bg-subtle)] text-xs font-bold text-[var(--ink-primary)]">
                      {idx + 1}
                    </span>
                    <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                      {ex.name}
                    </h3>
                    {ex.breathCue && (
                      <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-ink)]">
                        {ex.breathCue}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {ex.cue}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onStartTimer(ex.restSeconds, `${ex.name} 組間休息`)}
                    className="pressable mono-num inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ink-primary)]"
                    title="啟動組間休息倒數"
                  >
                    <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
                    {formatSeconds(ex.restSeconds)}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSwapOpenIds((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                    }
                    className="pressable inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>24/7 換機</span>
                  </button>
                </div>
              </div>

              {showSwap && (
                <div className="mt-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--ink-secondary)]">
                  <span className="font-semibold text-[var(--ink-primary)]">排隊即時替代：</span>
                  {ex.swap247} · <span className="text-[var(--ink-muted)]">漸進：{ex.progression}</span>
                </div>
              )}

              {/* Set Pills */}
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {visibleSets.map((s) => {
                  const key = `${ex.id}:${s.id}`;
                  const isDone = Boolean(completedSets[key]?.done);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        onToggleSet(key, s.weightKg, s.reps, ex.restSeconds, ex.name)
                      }
                      className="pressable flex items-center justify-between rounded-xl border px-3 py-2.5 text-left"
                      style={{
                        backgroundColor: isDone ? "var(--jade-soft)" : "var(--bg-subtle)",
                        borderColor: isDone ? "var(--jade)" : "var(--border-hairline)",
                      }}
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                            {s.label}
                          </span>
                          <span className="mono-num text-[11px] text-[var(--ink-muted)]">
                            RIR {s.rir}
                          </span>
                        </div>
                        <div className="mono-num mt-0.5 text-sm font-bold text-[var(--ink-primary)]">
                          {s.isBodyweight ? "自重" : `${s.weightKg} kg`} × {s.reps}
                        </div>
                      </div>
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full border"
                        style={{
                          backgroundColor: isDone ? "var(--jade)" : "var(--bg-surface)",
                          borderColor: isDone ? "var(--jade)" : "var(--border-strong)",
                          color: "#FFFFFF",
                        }}
                      >
                        {isDone && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
