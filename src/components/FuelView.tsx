import { useMemo, useState } from "react";
import { Check, Copy, Plus, RotateCcw, Search, ShieldAlert, Utensils } from "lucide-react";
import { HK_MEAL_GUIDE, QUICK_PROTEIN_ANCHORS, TAN_SIX_EXCLUSIONS } from "../data/nutrition";
import { ATHLETE_PROFILE } from "../data/program";
import { DailyLogState, MealFoodItem } from "../types";

interface FuelViewProps {
  todayLog: DailyLogState;
  onAddAnchor: (anchorId: string) => void;
  onResetFood: () => void;
}

type FilterCat = "all" | MealFoodItem["category"];

const FILTER_TABS: { id: FilterCat; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "green", label: "綠燈必食" },
  { id: "hold2h", label: "6→8點放2個鐘" },
  { id: "711", label: "7-11 救火" },
  { id: "yellow", label: "黃燈改法" },
  { id: "red", label: "紅燈避雷" },
];

export function FuelView({ todayLog, onAddAnchor, onResetFood }: FuelViewProps) {
  const [filter, setFilter] = useState<FilterCat>("all");
  const [query, setQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const totals = useMemo(() => {
    let kcal = todayLog.customKcal;
    let protein = todayLog.customProtein;
    let carbs = 0;
    let fat = 0;
    for (const id of todayLog.foodEntryIds) {
      const found = QUICK_PROTEIN_ANCHORS.find((a) => a.id === id);
      if (found) {
        kcal += found.kcal;
        protein += found.protein;
        carbs += found.carbs;
        fat += found.fat;
      }
    }
    return { kcal, protein, carbs, fat };
  }, [todayLog]);

  const kcalPct = Math.min(100, Math.round((totals.kcal / 1975) * 100));
  const protPct = Math.min(100, Math.round((totals.protein / ATHLETE_PROFILE.dailyProteinG) * 100));
  const remProt = Math.max(0, ATHLETE_PROFILE.dailyProteinG - totals.protein);
  const remKcal = Math.max(0, 2000 - totals.kcal);

  const filteredMeals = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HK_MEAL_GUIDE.filter((m) => {
      if (filter !== "all" && m.category !== filter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.orderScript.toLowerCase().includes(q) ||
        m.note.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  function copyScript(item: MealFoodItem) {
    navigator.clipboard?.writeText(`${item.name}：${item.orderScript}`).catch(() => {});
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId(null), 1600);
  }

  function catBadge(cat: MealFoodItem["category"]) {
    if (cat === "green") return { label: "綠燈穩贏", bg: "var(--jade-soft)", color: "var(--jade)" };
    if (cat === "yellow") return { label: "黃燈要改", bg: "var(--amber-soft)", color: "var(--amber)" };
    if (cat === "red") return { label: "紅燈地雷", bg: "var(--crimson-soft)", color: "var(--crimson)" };
    if (cat === "hold2h") return { label: "6→8點穩陣", bg: "var(--steel-soft)", color: "var(--steel)" };
    return { label: "7-11 補蛋白", bg: "var(--accent-soft)", color: "var(--accent-ink)" };
  }

  return (
    <div className="space-y-5">
      {/* Live Daily Protein & Calorie Anchor Calculator */}
      <section className="surface-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
              今日無痛 160g 蛋白追蹤
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              無 Leg Day 目標：1,950–2,000 kcal · 蛋白 160 g（底線 150 g）· 碳水 195–210 g · 脂肪 55–60 g
            </p>
          </div>
          {todayLog.foodEntryIds.length > 0 && (
            <button
              type="button"
              onClick={onResetFood}
              className="pressable inline-flex items-center gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              清空今日
            </button>
          )}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="surface-subtle p-3.5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-[var(--ink-secondary)]">蛋白質</span>
              <span className="mono-num text-sm font-bold text-[var(--jade)]">
                {totals.protein} / 160 g
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bg-surface)]">
              <div
                className="h-full rounded-full bg-[var(--jade)]"
                style={{ width: `${protPct}%`, transition: "width 280ms var(--ease-out)" }}
              />
            </div>
            <div className="mt-1.5 text-xs text-[var(--ink-muted)]">
              {remProt === 0 ? "今日蛋白達標！" : `仲爭 ${remProt} g（約 ${Math.ceil(remProt / 25)} 份雞胸／Whey）`}
            </div>
          </div>

          <div className="surface-subtle p-3.5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-[var(--ink-secondary)]">總熱量</span>
              <span className="mono-num text-sm font-bold text-[var(--accent)]">
                {totals.kcal} / 2,000 kcal
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--bg-surface)]">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${kcalPct}%`,
                  backgroundColor: totals.kcal > 2100 ? "var(--crimson)" : "var(--accent)",
                  transition: "width 280ms var(--ease-out)",
                }}
              />
            </div>
            <div className="mono-num mt-1.5 text-xs text-[var(--ink-muted)]">
              剩餘約 {remKcal} kcal · 已計碳 {totals.carbs}g / 脂 {totals.fat}g
            </div>
          </div>
        </div>

        {/* 1-Tap Quick Add Anchors */}
        <div className="mt-4">
          <div className="mb-2 text-xs font-semibold text-[var(--ink-secondary)]">
            點一下即計入今日進度（可重複點擊）：
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROTEIN_ANCHORS.map((a) => {
              const count = todayLog.foodEntryIds.filter((x) => x === a.id).length;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => onAddAnchor(a.id)}
                  className="pressable inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium"
                  style={{
                    backgroundColor: count > 0 ? "var(--jade-soft)" : "var(--bg-subtle)",
                    borderColor: count > 0 ? "var(--jade)" : "var(--border-hairline)",
                    color: count > 0 ? "var(--jade)" : "var(--ink-primary)",
                  }}
                >
                  <Plus className="h-3 w-3 shrink-0" />
                  <span>{a.label}</span>
                  <span className="mono-num text-[11px] opacity-80">{a.protein}g</span>
                  {count > 0 && (
                    <span className="mono-num rounded-full bg-[var(--jade)] px-1.5 text-[10px] font-bold text-white">
                      ×{count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* HK Cha Chaan Teng & 2-Hour Hold Guide */}
      <section className="surface-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Utensils className="h-4 w-4 text-[var(--accent)]" />
            <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
              香港茶餐廳紅綠燈 ＋ 6→8 點帶飯速查
            </h3>
          </div>
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--ink-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜尋白切雞、兩餸、7-11..."
              className="h-9 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] pr-3 pl-9 text-xs text-[var(--ink-primary)]"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {FILTER_TABS.map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className="pressable rounded-lg border px-2.5 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: active ? "var(--ink-primary)" : "var(--bg-subtle)",
                  color: active ? "var(--bg-canvas)" : "var(--ink-secondary)",
                  borderColor: active ? "var(--ink-primary)" : "var(--border-hairline)",
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {filteredMeals.map((item) => {
            const badge = catBadge(item.category);
            return (
              <div key={item.id} className="surface-subtle flex flex-col justify-between p-3.5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-sm text-[var(--ink-primary)]">{item.name}</div>
                    <span
                      className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold"
                      style={{ backgroundColor: badge.bg, color: badge.color }}
                    >
                      {badge.label}
                    </span>
                  </div>
                  <div className="mono-num mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
                    ~{item.kcal} kcal · 蛋白 {item.protein} g · 碳 {item.carbs} g · 脂 {item.fat} g
                  </div>
                  <p className="mt-2 rounded-lg bg-[var(--bg-surface)] px-2.5 py-2 text-xs font-medium text-[var(--ink-primary)] border border-[var(--border-hairline)]">
                    {item.orderScript}
                  </p>
                  <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">{item.note}</p>
                </div>

                {item.category !== "red" && (
                  <div className="mt-2.5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => copyScript(item)}
                      className="pressable inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-ink)]"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> 已複製口訣
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> 複製點餐口訣
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Tan Chengyi Nutrition Rules */}
      <section className="surface-card p-5">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-[var(--crimson)]" />
          <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
            譚氏「營養 ≠ 熱量」與 6 大促炎紅線
          </h3>
        </div>
        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
          3 餐相隔 3–4 小時帶微微飢餓感先開餐｜每日蔬菜 500–800 g（間中配藍莓、彩椒、南瓜籽）｜食鹽控 6–8 g/日｜嚴禁賽前 Peak Week 斷水／無油極端法。
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {TAN_SIX_EXCLUSIONS.map((item) => (
            <span
              key={item}
              className="rounded-lg bg-[var(--crimson-soft)] px-2.5 py-1 text-xs font-medium text-[var(--crimson)]"
            >
              避開：{item}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
