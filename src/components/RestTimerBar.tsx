import { useEffect, useRef } from "react";
import { Pause, Play, RotateCcw, Timer, X } from "lucide-react";
import { formatSeconds } from "../lib/metrics";

interface RestTimerBarProps {
  remainingSec: number;
  totalSec: number;
  running: boolean;
  label: string;
  onToggle: () => void;
  onAdjust: (delta: number) => void;
  onReset: () => void;
  onClose: () => void;
}

export function RestTimerBar({
  remainingSec,
  totalSec,
  running,
  label,
  onToggle,
  onAdjust,
  onReset,
  onClose,
}: RestTimerBarProps) {
  const chimedRef = useRef(false);

  useEffect(() => {
    if (remainingSec === 0 && !chimedRef.current && totalSec > 0) {
      chimedRef.current = true;
      try {
        if (navigator.vibrate) navigator.vibrate([120, 80, 120]);
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(880, ctx.currentTime);
          gain.gain.setValueAtTime(0.08, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.35);
        }
      } catch {
        // Audio optional
      }
    } else if (remainingSec > 0) {
      chimedRef.current = false;
    }
  }, [remainingSec, totalSec]);

  if (totalSec <= 0) return null;

  const pct = Math.max(0, Math.min(100, ((totalSec - remainingSec) / totalSec) * 100));
  const done = remainingSec === 0;

  return (
    <div
      className="fixed inset-x-3 bottom-20 z-40 mx-auto max-w-xl sm:bottom-6"
      role="status"
      aria-live="polite"
    >
      <div
        className="chrome-glass overflow-hidden rounded-2xl border border-[var(--border-strong)]"
        style={{ boxShadow: "var(--shadow-float)" }}
      >
        <div className="h-1 w-full bg-[var(--bg-subtle)]">
          <div
            className="h-full"
            style={{
              width: `${pct}%`,
              backgroundColor: done ? "var(--jade)" : "var(--accent)",
              transition: "width 250ms linear",
            }}
          />
        </div>
        <div className="flex flex-col gap-2 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center justify-between gap-2 sm:justify-start">
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: done ? "var(--jade-soft)" : "var(--accent-soft)",
                  color: done ? "var(--jade)" : "var(--accent)",
                }}
              >
                <Timer className="h-4 w-4" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <div className="truncate text-xs font-medium text-[var(--ink-secondary)]">
                  {label}
                </div>
                <div
                  className="mono-num text-xl font-bold leading-tight"
                  style={{ color: done ? "var(--jade)" : "var(--ink-primary)" }}
                >
                  {done ? "開組!" : formatSeconds(remainingSec)}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉計時器"
              className="pressable flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] sm:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => onAdjust(-15)}
              className="pressable mono-num rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)]"
            >
              -15s
            </button>
            <button
              type="button"
              onClick={() => onAdjust(30)}
              className="pressable mono-num rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)]"
            >
              +30s
            </button>
            <button
              type="button"
              onClick={onToggle}
              aria-label={running ? "暫停計時" : "繼續計時"}
              className="pressable flex h-8 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-white"
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onReset}
              aria-label="重置計時"
              className="pressable flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉計時器"
              className="pressable hidden h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-muted)] sm:flex"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
