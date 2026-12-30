import { useEffect, useState } from "react";
import {
  Activity,
  Dumbbell,
  FolderSync,
  LayoutDashboard,
  Moon,
  Sun,
  Utensils,
} from "lucide-react";
import { BenchView } from "./components/BenchView";
import { FuelView } from "./components/FuelView";
import { RestTimerBar } from "./components/RestTimerBar";
import { SyncView } from "./components/SyncView";
import { TodayView } from "./components/TodayView";
import { TrainView } from "./components/TrainView";
import { getTodayIso } from "./lib/metrics";
import { defaultDailyLog, getInitialState, saveState } from "./lib/storage";
import { AppState, TabId, ThemeMode, WeighInEntry, WorkoutDayId } from "./types";

const NAV_ITEMS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "today", label: "今日", icon: LayoutDashboard },
  { id: "train", label: "課表", icon: Dumbbell },
  { id: "fuel", label: "飲食", icon: Utensils },
  { id: "bench", label: "破關", icon: Activity },
  { id: "sync", label: "檔案", icon: FolderSync },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => getInitialState());
  const [tab, setTab] = useState<TabId>("today");
  const [selectedDay, setSelectedDay] = useState<WorkoutDayId>("push-b");

  // Floating Rest Timer state
  const [timerRemaining, setTimerRemaining] = useState(0);
  const [timerTotal, setTimerTotal] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerLabel, setTimerLabel] = useState("");

  const todayKey = getTodayIso();
  const todayLog = state.dailyLogs[todayKey] ?? defaultDailyLog();
  const todayCompletedSets = state.completedSets[todayKey] ?? {};

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (!timerRunning || timerRemaining <= 0) return;
    const id = window.setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerRemaining]);

  function startTimer(sec: number, label: string) {
    setTimerTotal(sec);
    setTimerRemaining(sec);
    setTimerLabel(label);
    setTimerRunning(true);
  }

  function handleAddWeighIn(entry: WeighInEntry) {
    setState((prev) => {
      const filtered = prev.weighIns.filter((w) => w.date !== entry.date);
      return {
        ...prev,
        weighIns: [...filtered, entry].sort((a, b) => a.date.localeCompare(b.date)),
      };
    });
  }

  function handleToggleHabit(habitId: string) {
    setState((prev) => {
      const cur = prev.dailyLogs[todayKey] ?? defaultDailyLog();
      const exists = cur.checkedHabits.includes(habitId);
      const nextHabits = exists
        ? cur.checkedHabits.filter((id) => id !== habitId)
        : [...cur.checkedHabits, habitId];
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [todayKey]: { ...cur, checkedHabits: nextHabits },
        },
      };
    });
  }

  function handleAddAnchor(anchorId: string) {
    setState((prev) => {
      const cur = prev.dailyLogs[todayKey] ?? defaultDailyLog();
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [todayKey]: { ...cur, foodEntryIds: [...cur.foodEntryIds, anchorId] },
        },
      };
    });
  }

  function handleResetFood() {
    setState((prev) => {
      const cur = prev.dailyLogs[todayKey] ?? defaultDailyLog();
      return {
        ...prev,
        dailyLogs: {
          ...prev.dailyLogs,
          [todayKey]: { ...cur, foodEntryIds: [], customKcal: 0, customProtein: 0 },
        },
      };
    });
  }

  function handleToggleSet(
    setKey: string,
    defaultWeight: number,
    defaultReps: string,
    restSec: number,
    exerciseName: string
  ) {
    const wasDone = Boolean(todayCompletedSets[setKey]?.done);
    setState((prev) => {
      const curMap = prev.completedSets[todayKey] ?? {};
      return {
        ...prev,
        completedSets: {
          ...prev.completedSets,
          [todayKey]: {
            ...curMap,
            [setKey]: {
              done: !wasDone,
              weightKg: defaultWeight,
              reps: defaultReps,
            },
          },
        },
      };
    });
    if (!wasDone) {
      startTimer(restSec, `${exerciseName} 組間休息`);
    }
  }

  function handleStartWorkout(dayId: WorkoutDayId) {
    setSelectedDay(dayId);
    setTab("train");
  }

  function handleSetTheme(mode: ThemeMode) {
    setState((prev) => ({ ...prev, theme: mode }));
  }

  return (
    <div className="min-h-screen pb-24 sm:pb-12">
      {/* Sticky Translucent Header */}
      <header className="chrome-glass sticky top-0 z-30 border-b border-[var(--border-hairline)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--ink-primary)] text-[var(--bg-canvas)]">
              <Dumbbell className="h-4.5 w-4.5" strokeWidth={2.2} />
            </div>
            <div>
              <h1 className="font-display text-base font-bold leading-tight text-[var(--ink-primary)]">
                鐵館 · Cut &amp; Bench OS
              </h1>
              <div className="mono-num text-[11px] text-[var(--ink-muted)]">
                75 → 69.5 kg · 臥推 PR 73×6
              </div>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 sm:flex" aria-label="主導覽">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className="pressable inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: active ? "var(--accent-soft)" : "transparent",
                    color: active ? "var(--accent-ink)" : "var(--ink-secondary)",
                  }}
                >
                  <Icon className="h-4 w-4" strokeWidth={active ? 2.2 : 1.75} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => handleSetTheme(state.theme === "dark" ? "light" : "dark")}
            aria-label="切換深淺色主題"
            className="pressable flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
          >
            {state.theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 pt-5">
        {tab === "today" && (
          <TodayView
            weighIns={state.weighIns}
            todayLog={todayLog}
            onAddWeighIn={handleAddWeighIn}
            onToggleHabit={handleToggleHabit}
            onStartWorkout={handleStartWorkout}
          />
        )}
        {tab === "train" && (
          <TrainView
            selectedDay={selectedDay}
            onSelectDay={setSelectedDay}
            examMode={state.examMode}
            onToggleExamMode={() => setState((p) => ({ ...p, examMode: !p.examMode }))}
            completedSets={todayCompletedSets}
            onToggleSet={handleToggleSet}
            onStartTimer={startTimer}
          />
        )}
        {tab === "fuel" && (
          <FuelView
            todayLog={todayLog}
            onAddAnchor={handleAddAnchor}
            onResetFood={handleResetFood}
          />
        )}
        {tab === "bench" && <BenchView />}
        {tab === "sync" && (
          <SyncView
            state={state}
            onSetTheme={handleSetTheme}
            onImportState={(next) => setState(next)}
          />
        )}
      </main>

      {/* Floating Rest Timer Bar */}
      <RestTimerBar
        remainingSec={timerRemaining}
        totalSec={timerTotal}
        running={timerRunning}
        label={timerLabel}
        onToggle={() => setTimerRunning((r) => !r)}
        onAdjust={(delta) => {
          setTimerRemaining((r) => Math.max(0, r + delta));
          setTimerTotal((t) => Math.max(t, timerRemaining + delta));
        }}
        onReset={() => {
          setTimerRemaining(timerTotal);
          setTimerRunning(true);
        }}
        onClose={() => {
          setTimerRunning(false);
          setTimerTotal(0);
          setTimerRemaining(0);
        }}
      />

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="chrome-glass safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-hairline)] sm:hidden"
        aria-label="手機主導覽"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 px-2 pt-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className="pressable flex flex-col items-center justify-center gap-0.5 rounded-xl py-1"
                style={{
                  color: active ? "var(--accent)" : "var(--ink-muted)",
                }}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
                <span className="text-[11px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
