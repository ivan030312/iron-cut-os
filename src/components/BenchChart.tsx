import { useState } from "react";
import { BENCH_HISTORY_90D } from "../data/history";
import { BenchPoint } from "../types";

export function BenchChart() {
  const [activeIdx, setActiveIdx] = useState<number>(BENCH_HISTORY_90D.length - 1);
  const points = BENCH_HISTORY_90D;
  const active: BenchPoint = points[activeIdx] ?? points[points.length - 1];

  const width = 620;
  const height = 220;
  const padL = 42;
  const padR = 26;
  const padT = 22;
  const padB = 34;

  const minY = 72;
  const maxY = 92;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xOf = (i: number) => padL + (i / (points.length - 1)) * plotW;
  const yOf = (val: number) => padT + ((maxY - val) / (maxY - minY)) * plotH;

  const polylinePts = points.map((p, i) => `${xOf(i).toFixed(1)},${yOf(p.e1rm).toFixed(1)}`).join(" ");
  const areaPts = `${xOf(0).toFixed(1)},${yOf(minY).toFixed(1)} ${polylinePts} ${xOf(points.length - 1).toFixed(1)},${yOf(minY).toFixed(1)}`;

  const gridVals = [75, 80, 85, 90];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
            槓鈴臥推 e1RM 90 日破關軌跡
          </h3>
          <p className="text-xs text-[var(--ink-secondary)]">
            點擊節點檢視各場真實訓記紀錄（虛線為 W5 目標 90 kg e1RM）
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-2.5 py-1 font-medium text-[var(--accent-ink)]">
            <span className="mono-num font-bold">87.6 kg</span>
            <span>W1 新高</span>
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full min-w-[320px] select-none"
          role="img"
          aria-label="槓鈴臥推 e1RM 趨勢圖"
        >
          <defs>
            <linearGradient id="benchAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {gridVals.map((val) => {
            const y = yOf(val);
            const isTarget = val === 90;
            return (
              <g key={val}>
                <line
                  x1={padL}
                  x2={width - padR}
                  y1={y}
                  y2={y}
                  stroke={isTarget ? "var(--jade)" : "var(--border-hairline)"}
                  strokeDasharray={isTarget ? "5 5" : undefined}
                  strokeWidth={isTarget ? 1.4 : 1}
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="mono-num"
                  fill={isTarget ? "var(--jade)" : "var(--ink-muted)"}
                  fontSize="11"
                >
                  {val}
                </text>
              </g>
            );
          })}

          <polygon points={areaPts} fill="url(#benchAreaFill)" />
          <polyline
            points={polylinePts}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map((p, i) => {
            const cx = xOf(i);
            const cy = yOf(p.e1rm);
            const isSelected = i === activeIdx;
            const isPR = p.phase === "W1破關";
            return (
              <g
                key={p.date}
                className="cursor-pointer"
                onClick={() => setActiveIdx(i)}
                onMouseEnter={() => setActiveIdx(i)}
              >
                <circle cx={cx} cy={cy} r={16} fill="transparent" />
                {isSelected && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={9}
                    fill={isPR ? "var(--jade-soft)" : "var(--accent-soft)"}
                  />
                )}
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 5.2 : isPR ? 4.8 : 3.6}
                  fill={isPR ? "var(--jade)" : isSelected ? "var(--accent)" : "var(--bg-surface)"}
                  stroke={isPR ? "var(--jade)" : "var(--accent)"}
                  strokeWidth="2.2"
                />
                {(i === 0 || i === 3 || i === 5 || i === 6 || i === 8 || i === points.length - 1) && (
                  <text
                    x={cx}
                    y={height - 10}
                    textAnchor="middle"
                    className="mono-num"
                    fill={isSelected ? "var(--ink-primary)" : "var(--ink-muted)"}
                    fontSize="10.5"
                    fontWeight={isSelected ? 600 : 400}
                  >
                    {p.shortDate}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="surface-subtle flex flex-col gap-1.5 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="mono-num font-semibold text-[var(--ink-primary)]">{active.date}</span>
            <span className="rounded-md bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)] border border-[var(--border-hairline)]">
              {active.phase}
            </span>
            <span className="mono-num font-semibold text-[var(--accent)]">
              {active.topWeight} kg × {active.topReps}（e1RM {active.e1rm} kg）
            </span>
          </div>
          <p className="text-xs text-[var(--ink-secondary)]">
            <span className="mono-num">{active.setsDetail}</span> · 組間休{" "}
            <span className="mono-num">{active.restSec}s</span> · {active.note}
          </p>
        </div>
      </div>
    </div>
  );
}
