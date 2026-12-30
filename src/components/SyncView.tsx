import { useRef, useState } from "react";
import { Check, Copy, Download, Moon, Smartphone, Sun, Upload } from "lucide-react";
import { ATHLETE_PROFILE } from "../data/program";
import { analyzeWeighIns, getTodayIso } from "../lib/metrics";
import { exportBodyweightCsv } from "../lib/storage";
import { AppState, ThemeMode } from "../types";

interface SyncViewProps {
  state: AppState;
  onSetTheme: (mode: ThemeMode) => void;
  onImportState: (next: AppState) => void;
}

export function SyncView({ state, onSetTheme, onImportState }: SyncViewProps) {
  const [copiedCheckin, setCopiedCheckin] = useState(false);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const analysis = analyzeWeighIns(state.weighIns);
  const recentWeights = [...state.weighIns]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-7)
    .map((w) => `${w.date.slice(5)} ${w.weightKg.toFixed(1)}kg`)
    .join(" / ");

  const checkinText = `【第 ${ATHLETE_PROFILE.currentWeek} 週 Gym Check-in（${getTodayIso()}）】
1. 近 7 日朝早體重（均值 ${analysis.recent7Avg.toFixed(2)} kg）：
   ${recentWeights || "75.0kg"}
2. 本週主課表進度（訓記 12週上肢減脂課表）：
   - Push A 槓鈴臥推頂組：73.0 kg × 6（RIR 2）｜下週挑戰 75.0 kg
   - Push B 1 秒停頓臥推：目標 62.5 kg × 5–6
   - Pull A / Pull B 垂直拉補債：___
3. 體感與執行：
   - 蛋白達標 160g 日數：___ / 7 日
   - 平均步數：___ 步
   - 睡眠／精力（1–5 分）：___ / 5
4. 請幫我用 xunji-training 拉本週紀錄並更新下週重量與熱量判定！`;

  function copyCheckin() {
    navigator.clipboard?.writeText(checkinText).catch(() => {});
    setCopiedCheckin(true);
    window.setTimeout(() => setCopiedCheckin(false), 1800);
  }

  function downloadFile(filename: string, content: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (parsed && Array.isArray(parsed.weighIns)) {
          onImportState(parsed);
          setImportMsg("成功還原備份！");
        } else {
          setImportMsg("檔案格式不符，請選擇本 App 匯出的 JSON。");
        }
      } catch {
        setImportMsg("無法解析 JSON 檔案。");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <div className="space-y-5">
      {/* Weekly Check-in Generator */}
      <section className="surface-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">
              週日 2 分鐘 AI 教練 Check-in 生成器
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              一鍵複製本週體重與課表摘要，直接貼返去 Antigravity 對話即刻啟動週檢討！
            </p>
          </div>
          <button
            type="button"
            onClick={copyCheckin}
            className="pressable inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white"
          >
            {copiedCheckin ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedCheckin ? "已複製 Check-in" : "複製 Check-in 模板"}</span>
          </button>
        </div>

        <pre className="mono-num mt-3 overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-3.5 text-xs leading-relaxed text-[var(--ink-primary)] whitespace-pre-wrap">
          {checkinText}
        </pre>
      </section>

      {/* Theme + Backup / Export */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="surface-card p-5">
          <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
            顯示主題（24/7 深夜館 vs 日間查餐）
          </h3>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            深夜操嘢切換深色護眼高對比，日間茶餐廳點餐用淺色最清。
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onSetTheme("light")}
              className="pressable flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold"
              style={{
                backgroundColor: state.theme === "light" ? "var(--ink-primary)" : "var(--bg-subtle)",
                color: state.theme === "light" ? "var(--bg-canvas)" : "var(--ink-secondary)",
                borderColor: state.theme === "light" ? "var(--ink-primary)" : "var(--border-hairline)",
              }}
            >
              <Sun className="h-4 w-4" /> 日間粉筆淺色
            </button>
            <button
              type="button"
              onClick={() => onSetTheme("dark")}
              className="pressable flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold"
              style={{
                backgroundColor: state.theme === "dark" ? "var(--ink-primary)" : "var(--bg-subtle)",
                color: state.theme === "dark" ? "var(--bg-canvas)" : "var(--ink-secondary)",
                borderColor: state.theme === "dark" ? "var(--ink-primary)" : "var(--border-hairline)",
              }}
            >
              <Moon className="h-4 w-4" /> 24/7 深夜深色
            </button>
          </div>
        </div>

        <div className="surface-card p-5">
          <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
            離線本機儲存與匯出
          </h3>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            所有打卡與體重只存喺你手機瀏覽器（零私隱上傳、零 API Key），隨時匯出 CSV 兼容{" "}
            <code className="mono-num rounded bg-[var(--bg-subtle)] px-1 py-0.5 text-[11px] text-[var(--ink-primary)]">
              analyze_progress.mjs
            </code>
            。
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `bodyweight-log-${getTodayIso()}.csv`,
                  exportBodyweightCsv(state),
                  "text/csv;charset=utf-8"
                )
              }
              className="pressable inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
            >
              <Download className="h-3.5 w-3.5" /> 匯出體重 CSV
            </button>
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  `iron-cut-os-backup-${getTodayIso()}.json`,
                  JSON.stringify(state, null, 2),
                  "application/json"
                )
              }
              className="pressable inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
            >
              <Download className="h-3.5 w-3.5" /> 備份 JSON
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="pressable inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-semibold text-[var(--ink-secondary)]"
            >
              <Upload className="h-3.5 w-3.5" /> 還原 JSON
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </div>
          {importMsg && (
            <p className="mt-2 text-xs font-medium text-[var(--jade)]">{importMsg}</p>
          )}
        </div>
      </section>

      {/* Install PWA on iPhone */}
      <section className="surface-card p-5">
        <div className="flex items-center gap-2">
          <Smartphone className="h-4 w-4 text-[var(--accent)]" />
          <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
            安裝到 iPhone 主畫面（當原生 App 用）
          </h3>
        </div>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-xs text-[var(--ink-secondary)]">
          <li>
            用 iPhone <strong className="text-[var(--ink-primary)]">Safari</strong> 打開部署好嘅 GitHub Pages 網址。
          </li>
          <li>
            點擊底部中間 <strong className="text-[var(--ink-primary)]">分享（方格向上箭咀）</strong> → 向下拉揀{" "}
            <strong className="text-[var(--ink-primary)]">「加入主畫面」</strong>。
          </li>
          <li>主畫面就會出現「鐵館 OS」圖示，支援離線打開、全螢幕無網址列、同原生組間倒數震動！</li>
        </ol>
      </section>
    </div>
  );
}
