import { useState } from "react";
import {
  ArrowRight,
  Calendar,
  Check,
  Flame,
  Minus,
  Plus,
  Scale,
  TrendingDown,
} from "lucide-react";
import { ATHLETE_PROFILE, DAILY_HABITS, WEEKLY_SCHEDULE } from "../data/program";
import { AUDIT_90D_STATS } from "../data/history";
import { analyzeWeighIns, getTodayIso } from "../lib/metrics";
import { DailyLogState, WeighInEntry, WorkoutDayId } from "../types";
import { BenchChart } from "./BenchChart";

interface TodayViewProps {
  weighIns: WeighInEntry[];
  todayLog: DailyLogState;
  onAddWeighIn: (entry: WeighInEntry) => void;
  onToggleHabit: (habitId: string) => void;
  onStartWorkout: (dayId: WorkoutDayId) => void;
}

export function TodayView({
  weighIns,
  todayLog,
  onAddWeighIn,
  onToggleHabit,
  onStartWorkout,
}: TodayViewProps) {
  const analysis = analyzeWeighIns(weighIns);
  const [inputDate, setInputDate] = useState(getTodayIso());
  const [inputWeight, setInputWeight] = useState(analysis.latestWeight);
  const [inputSteps, setInputSteps] = useState("9500");
  const [savedNotice, setSavedNotice] = useState(false);

  const todayDow = new Date().getDay();
  const todaySched =
    WEEKLY_SCHEDULE.find((s) => s.weekdayIndex === todayDow) ?? WEEKLY_SCHEDULE[0];

  const habitsDone = todayLog.checkedHabits.length;
  const habitsTotal = DAILY_HABITS.length;

  function handleSaveWeighIn() {
    if (!Number.isFinite(inputWeight) || inputWeight < 40 || inputWeight > 150) return;
    onAddWeighIn({
      date: inputDate,
      weightKg: Math.round(inputWeight * 10) / 10,
      steps: inputSteps ? Number(inputSteps) : undefined,
      proteinHit: todayLog.checkedHabits.includes("protein"),
    });
    if (!todayLog.checkedHabits.includes("weigh")) {
      onToggleHabit("weigh");
    }
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  }

  const verdictStyle =
    analysis.verdictTone === "jade"
      ? { bg: "var(--jade-soft)", color: "var(--jade)" }
      : analysis.verdictTone === "amber"
      ? { bg: "var(--amber-soft)", color: "var(--amber)" }
      : analysis.verdictTone === "crimson"
      ? { bg: "var(--crimson-soft)", color: "var(--crimson)" }
      : { bg: "var(--bg-subtle)", color: "var(--ink-secondary)" };

  return (
    <div className="space-y-5">
      {/* Top Asymmetric Command Panel */}
      <section className="grid gap-4 lg:grid-cols-12">
        {/* Cut Progress & Milestone Runway */}
        <div className="surface-card flex flex-col justify-between gap-4 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[var(--ink-primary)] sm:text-2xl">
                12 週減脂保肌進度
              </h2>
              <p className="mt-0.5 text-sm text-[var(--ink-secondary)]">
                {ATHLETE_PROFILE.splitSummary}
              </p>
            </div>
            <span className="mono-num rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent-ink)]">
              Week {ATHLETE_PROFILE.currentWeek} / {ATHLETE_PROFILE.totalWeeks}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="surface-subtle p-3">
              <div className="text-xs text-[var(--ink-muted)]">近 7 日均值</div>
              <div className="mono-num mt-1 text-2xl font-bold text-[var(--ink-primary)]">
                {analysis.recent7Avg.toFixed(1)}
                <span className="ml-0.5 text-xs font-medium text-[var(--ink-secondary)]">kg</span>
              </div>
              <div className="mono-num mt-0.5 text-[11px] text-[var(--ink-muted)]">
                樣本 {analysis.recent7Count} 日
              </div>
            </div>

            <div className="surface-subtle p-3">
              <div className="text-xs text-[var(--ink-muted)]">距 72kg 影相</div>
              <div className="mono-num mt-1 text-2xl font-bold text-[var(--accent)]">
                {analysis.remainingTo72.toFixed(1)}
                <span className="ml-0.5 text-xs font-medium text-[var(--ink-secondary)]">kg</span>
              </div>
              <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">中期驗收 (~17.5%)</div>
            </div>

            <div className="surface-subtle p-3">
              <div className="text-xs text-[var(--ink-muted)]">距 69.5kg 目標</div>
              <div className="mono-num mt-1 text-2xl font-bold text-[var(--jade)]">
                {analysis.remainingToStage1.toFixed(1)}
                <span className="ml-0.5 text-xs font-medium text-[var(--ink-secondary)]">kg</span>
              </div>
              <div className="mt-0.5 text-[11px] text-[var(--ink-muted)]">
                {ATHLETE_PROFILE.stage1BfLabel}
              </div>
            </div>
          </div>

          {/* Runway Bar: 75 -> 72 -> 69.5 -> 67.5 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--ink-secondary)]">
              <span className="mono-num">75.0 kg（起點）</span>
              <span className="mono-num font-medium text-[var(--accent)]">72.0 kg（中期相）</span>
              <span className="mono-num font-semibold text-[var(--jade)]">69.5 kg（15% BF）</span>
            </div>
            <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)]"
                style={{
                  width: `${Math.max(4, analysis.progressPctStage1)}%`,
                  transition: "width 400ms var(--ease-out)",
                }}
              />
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-[var(--ink-primary)] opacity-35"
                style={{ left: "54.5%" }}
                title="72 kg 中期影相點"
              />
            </div>
          </div>

          <div
            className="flex items-start gap-2.5 rounded-xl px-3.5 py-2.5 text-xs"
            style={{ backgroundColor: verdictStyle.bg, color: verdictStyle.color }}
          >
            <TrendingDown className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <span className="font-semibold">{analysis.verdictTitle}：</span>
              <span className="text-[var(--ink-primary)]">{analysis.verdictAction}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Today's Schedule + Quick Morning Weigh-In */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Today's Session Card */}
          <div className="surface-card p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                <Calendar className="h-4 w-4 text-[var(--accent)]" />
                <span>今日排程（{todaySched.label}）</span>
              </div>
              <span className="mono-num text-xs text-[var(--ink-muted)]">{getTodayIso()}</span>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <div>
                <div className="font-display text-lg font-bold text-[var(--ink-primary)]">
                  {todaySched.title}
                </div>
                <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                  {todaySched.dayId
                    ? "已同步至手機訓記「12週上肢減脂課表」，即點進入實戰計時模式"
                    : "休息日保步數 9,500–11,000 步或補 25 分鐘 12% 斜坡快走；聽日 Push B 停頓臥推已升至 62.5 kg"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onStartWorkout(todaySched.dayId ?? "push-b")}
                className="pressable inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2.5 text-xs font-semibold text-white"
              >
                <span>{todaySched.dayId ? "開練" : "預覽下堂"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* 7-day mini strip */}
            <div className="mt-4 grid grid-cols-7 gap-1.5">
              {WEEKLY_SCHEDULE.map((d) => {
                const isToday = d.weekdayIndex === todayDow;
                return (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() => d.dayId && onStartWorkout(d.dayId)}
                    className="pressable flex flex-col items-center rounded-lg border px-1 py-1.5 text-center"
                    style={{
                      backgroundColor: isToday ? "var(--accent-soft)" : "var(--bg-subtle)",
                      borderColor: isToday ? "var(--accent-border)" : "var(--border-hairline)",
                      cursor: d.dayId ? "pointer" : "default",
                    }}
                  >
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: isToday ? "var(--accent-ink)" : "var(--ink-secondary)" }}
                    >
                      {d.short}
                    </span>
                    <span className="mt-0.5 text-[10px] text-[var(--ink-muted)]">
                      {d.dayId === "push-a"
                        ? "推A"
                        : d.dayId === "pull-a"
                        ? "拉A"
                        : d.dayId === "push-b"
                        ? "推B"
                        : d.dayId === "pull-b"
                        ? "拉B"
                        : d.dayId === "bonus"
                        ? "雕線"
                        : "休"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Morning Weigh-In */}
          <div className="surface-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                <Scale className="h-4 w-4 text-[var(--jade)]" />
                <span>朝早空腹體重快記</span>
              </div>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--jade)]">
                  <Check className="h-3.5 w-3.5" /> 已存入本機
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="flex items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1">
                <button
                  type="button"
                  aria-label="減 0.1 公斤"
                  onClick={() => setInputWeight((w) => Math.max(40, Math.round((w - 0.1) * 10) / 10))}
                  className="pressable flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <input
                  type="number"
                  step="0.1"
                  value={inputWeight}
                  onChange={(e) => setInputWeight(Number(e.target.value))}
                  aria-label="體重公斤"
                  className="mono-num w-16 bg-transparent text-center text-base font-bold text-[var(--ink-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="加 0.1 公斤"
                  onClick={() => setInputWeight((w) => Math.min(140, Math.round((w + 0.1) * 10) / 10))}
                  className="pressable flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <input
                type="date"
                value={inputDate}
                onChange={(e) => setInputDate(e.target.value)}
                aria-label="日期"
                className="mono-num h-10 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 text-xs text-[var(--ink-primary)]"
              />

              <input
                type="number"
                value={inputSteps}
                onChange={(e) => setInputSteps(e.target.value)}
                placeholder="步數"
                aria-label="今日步數"
                className="mono-num h-10 w-20 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 text-xs text-[var(--ink-primary)]"
              />

              <button
                type="button"
                onClick={handleSaveWeighIn}
                className="pressable h-10 flex-1 rounded-xl bg-[var(--ink-primary)] px-3 text-xs font-semibold text-[var(--bg-canvas)]"
              >
                記錄
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bench Breakthrough Chart + Recent Coaching Scores */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="surface-card p-5 lg:col-span-7">
          <BenchChart />
        </div>

        {/* Daily Non-Negotiables Checklist */}
        <div className="surface-card flex flex-col justify-between p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                今日減脂必做清單
              </h3>
              <span className="mono-num rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-semibold text-[var(--ink-secondary)]">
                {habitsDone} / {habitsTotal}
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {DAILY_HABITS.map((h) => {
                const checked = todayLog.checkedHabits.includes(h.id);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => onToggleHabit(h.id)}
                    className="pressable flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left"
                    style={{
                      backgroundColor: checked ? "var(--jade-soft)" : "var(--bg-subtle)",
                      borderColor: checked ? "var(--jade)" : "var(--border-hairline)",
                    }}
                  >
                    <span
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border"
                      style={{
                        backgroundColor: checked ? "var(--jade)" : "var(--bg-surface)",
                        borderColor: checked ? "var(--jade)" : "var(--border-strong)",
                        color: "#FFFFFF",
                      }}
                    >
                      {checked && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div
                        className="text-sm font-medium"
                        style={{
                          color: checked ? "var(--jade)" : "var(--ink-primary)",
                          textDecoration: checked ? "line-through" : "none",
                        }}
                      >
                        {h.label}
                      </div>
                      <div className="text-xs text-[var(--ink-secondary)]">{h.detail}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Two Sessions Audit Digest */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="surface-card p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[var(--accent)]" />
              <span className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                最近 Push A 實測（{AUDIT_90D_STATS.lastPushSession.date}）
              </span>
            </div>
            <span className="mono-num rounded-full bg-[var(--jade-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--jade)]">
              {AUDIT_90D_STATS.lastPushSession.score}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
            {AUDIT_90D_STATS.lastPushSession.summary}
          </p>
        </div>

        <div className="surface-card p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[var(--steel)]" />
              <span className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                最近 Pull A 實測（{AUDIT_90D_STATS.lastPullSession.date}）
              </span>
            </div>
            <span className="mono-num rounded-full bg-[var(--amber-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--amber)]">
              {AUDIT_90D_STATS.lastPullSession.score}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
            {AUDIT_90D_STATS.lastPullSession.summary}
          </p>
        </div>
      </section>
    </div>
  );
}
