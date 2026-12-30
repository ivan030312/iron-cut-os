import { useState } from "react";
import { Calculator, ExternalLink, Film, PlayCircle, Target } from "lucide-react";
import { AUDIT_90D_STATS, STRENGTH_RADAR, TAN_VIDEOS } from "../data/history";
import { epleyE1RM, roundToPlate } from "../lib/metrics";
import { BenchChart } from "./BenchChart";

export function BenchView() {
  const [weight, setWeight] = useState(73);
  const [reps, setReps] = useState(6);
  const [rir, setRir] = useState(2);

  const rawE1rm = epleyE1RM(weight, reps);
  const truePotentialE1rm = epleyE1RM(weight, reps + rir);
  const nextTopSet = reps >= 6 && rir >= 1 ? roundToPlate(weight + 2.5, 2.5) : roundToPlate(weight, 2.5);
  const backoff = roundToPlate(nextTopSet * 0.89, 2.5);
  const pauseWeight = roundToPlate(nextTopSet * 0.83, 2.5);

  return (
    <div className="space-y-5">
      {/* Live e1RM & Bench Progression Calculator */}
      <section className="surface-card p-5">
        <div className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-[var(--accent)]" />
          <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
            臥推 e1RM 與下週重量計算器
          </h2>
        </div>
        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
          預設載入你 12/28 W1 Push A 實測（73 kg × 6 @ RIR 2），隨時輸入最新頂組自動開下週處方。
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="surface-subtle block p-3">
            <span className="text-xs text-[var(--ink-muted)]">頂組重量 (kg)</span>
            <input
              type="number"
              step="0.5"
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
              className="mono-num mt-1 w-full bg-transparent text-xl font-bold text-[var(--ink-primary)] focus:outline-none"
            />
          </label>
          <label className="surface-subtle block p-3">
            <span className="text-xs text-[var(--ink-muted)]">完成次數 (reps)</span>
            <input
              type="number"
              min="1"
              max="20"
              value={reps}
              onChange={(e) => setReps(Number(e.target.value))}
              className="mono-num mt-1 w-full bg-transparent text-xl font-bold text-[var(--ink-primary)] focus:outline-none"
            />
          </label>
          <label className="surface-subtle block p-3">
            <span className="text-xs text-[var(--ink-muted)]">保留次數 (RIR)</span>
            <input
              type="number"
              step="0.5"
              min="0"
              max="5"
              value={rir}
              onChange={(e) => setRir(Number(e.target.value))}
              className="mono-num mt-1 w-full bg-transparent text-xl font-bold text-[var(--ink-primary)] focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3">
            <div className="text-xs text-[var(--accent-ink)]">實測 e1RM</div>
            <div className="mono-num mt-0.5 text-xl font-bold text-[var(--accent-ink)]">
              {rawE1rm.toFixed(1)} kg
            </div>
          </div>
          <div className="surface-subtle p-3">
            <div className="text-xs text-[var(--ink-muted)]">計埋 RIR 潛在 1RM</div>
            <div className="mono-num mt-0.5 text-xl font-bold text-[var(--jade)]">
              ~{truePotentialE1rm.toFixed(1)} kg
            </div>
          </div>
          <div className="surface-subtle p-3">
            <div className="text-xs text-[var(--ink-muted)]">下週 Push A 頂組／退階</div>
            <div className="mono-num mt-0.5 text-base font-bold text-[var(--ink-primary)]">
              {nextTopSet} / {backoff} kg
            </div>
          </div>
          <div className="surface-subtle p-3">
            <div className="text-xs text-[var(--ink-muted)]">Push B 1 秒停頓建議</div>
            <div className="mono-num mt-0.5 text-base font-bold text-[var(--ink-primary)]">
              {pauseWeight} kg × 5–6
            </div>
          </div>
        </div>
      </section>

      {/* Full Bench Chart */}
      <section className="surface-card p-5">
        <BenchChart />
      </section>

      {/* 90-Day Audit Rebalance & Strength Radar */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="surface-card p-5 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-[var(--accent)]" />
            <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
              90 日核心力量雷達（48 堂訓記實錄）
            </h3>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[460px] text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--ink-muted)]">
                  <th className="pb-2 font-medium">動作</th>
                  <th className="pb-2 font-medium">最新 / 峰值</th>
                  <th className="pb-2 font-medium">e1RM</th>
                  <th className="pb-2 font-medium">狀態</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {STRENGTH_RADAR.map((r) => (
                  <tr key={r.exercise}>
                    <td className="py-2.5 pr-2">
                      <div className="font-semibold text-[var(--ink-primary)]">{r.exercise}</div>
                      <div className="text-[11px] text-[var(--ink-muted)]">{r.note}</div>
                    </td>
                    <td className="mono-num py-2.5 pr-2 text-[var(--ink-secondary)]">{r.latest}</td>
                    <td className="mono-num py-2.5 pr-2 font-semibold text-[var(--ink-primary)]">
                      {r.e1rm} kg
                    </td>
                    <td className="py-2.5">
                      <span
                        className="inline-block rounded-md px-2 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor:
                            r.status === "pr"
                              ? "var(--jade-soft)"
                              : r.status === "watch"
                              ? "var(--amber-soft)"
                              : "var(--bg-subtle)",
                          color:
                            r.status === "pr"
                              ? "var(--jade)"
                              : r.status === "watch"
                              ? "var(--amber)"
                              : "var(--ink-secondary)",
                        }}
                      >
                        {r.status === "pr" ? "新高" : r.status === "watch" ? "待補回" : "穩健"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Imbalance Fix + Form Check Guide */}
        <div className="space-y-4 lg:col-span-5">
          <div className="surface-card p-5">
            <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
              90 日結構修正對比
            </h3>
            <div className="mt-3 space-y-3 text-xs">
              <div>
                <div className="flex justify-between text-[var(--ink-secondary)]">
                  <span>水平拉 vs 垂直拉比例</span>
                  <span className="mono-num font-semibold text-[var(--ink-primary)]">
                    {AUDIT_90D_STATS.pullRatioOld} → {AUDIT_90D_STATS.pullRatioNew}
                  </span>
                </div>
                <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                  <div className="bg-[var(--steel)]" style={{ width: "75%" }} title="水平拉 165 組" />
                  <div className="bg-[var(--jade)]" style={{ width: "25%" }} title="垂直拉 56 組" />
                </div>
                <p className="mt-1 text-[11px] text-[var(--amber)]">
                  目前已連續 {AUDIT_90D_STATS.daysSinceLastVerticalPull} 日零垂直拉，週五 Pull B 必須由對握高位下拉開局！
                </p>
              </div>

              <div className="surface-subtle flex items-center justify-between px-3 py-2">
                <span className="text-[var(--ink-secondary)]">動作庫收斂（告別亂換機）</span>
                <span className="mono-num font-bold text-[var(--ink-primary)]">
                  {AUDIT_90D_STATS.uniqueExercisesOld} → {AUDIT_90D_STATS.uniqueExercisesNew} 個核心動作
                </span>
              </div>
            </div>
          </div>

          <div className="surface-card p-5">
            <div className="flex items-center gap-2">
              <Film className="h-4 w-4 text-[var(--accent)]" />
              <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                首次臥推 Form Check 拍片指南
              </h3>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              週四停頓臥推{" "}
              <span className="mono-num font-semibold text-[var(--ink-primary)]">62.5 kg</span>{" "}
              或下週一{" "}
              <span className="mono-num font-semibold text-[var(--ink-primary)]">75 kg</span>{" "}
              頂組，手機放{" "}
              <strong className="text-[var(--ink-primary)]">側面略偏腳側 45°（胸至髖高度，影晒成支槓＋雙腳）</strong>
              ，拍完掉返去 AI 教練即可逐格定位：J 型軌跡、前臂垂直度、肘夾角（45–60°）、肩胛鎖定與卡關點！
            </p>
          </div>
        </div>
      </section>

      {/* Curated Tan Chengyi Videos (including live Bilibili MCP search result) */}
      <section className="surface-card p-5">
        <div className="flex items-center gap-2">
          <PlayCircle className="h-4 w-4 text-[var(--accent)]" />
          <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
            譚成義精選動作與減脂參考片（B 站 UID 521903482）
          </h3>
        </div>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {TAN_VIDEOS.map((v) => (
            <a
              key={v.bvid}
              href={v.url}
              target="_blank"
              rel="noreferrer"
              className="pressable hover-lift surface-subtle flex flex-col justify-between p-3 no-underline"
            >
              <div>
                <span className="inline-block rounded-md bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-ink)] border border-[var(--border-hairline)]">
                  {v.tag}
                </span>
                <div className="mt-2 text-xs font-semibold leading-snug text-[var(--ink-primary)]">
                  {v.title}
                </div>
              </div>
              <div className="mono-num mt-2 inline-flex items-center gap-1 text-[11px] text-[var(--ink-muted)]">
                <span>{v.bvid}</span>
                <ExternalLink className="h-3 w-3" />
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
