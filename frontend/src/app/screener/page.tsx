"use client";
import { useEffect, useRef, useState } from "react";
import { Play, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import type { ScreenerResult, StrategyParams } from "@/lib/types";

const DEFAULT_PARAMS: StrategyParams = { type: "breakout", market: "KOSPI", lookback: 20, vol_multiplier: 2.0, max_drawdown_pct: 8, breakout_window: 10, sector_bias: "any", min_price: 0 };

export default function ScreenerPage() {
  const [params, setParams] = useState<StrategyParams>(DEFAULT_PARAMS);
  const [jobId, setJobId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [breakouts, setBreakouts] = useState<ScreenerResult[]>([]);
  const [pullbacks, setPullbacks] = useState<ScreenerResult[]>([]);
  const [activeTab, setActiveTab] = useState<"breakout" | "pullback">("breakout");
  const esRef = useRef<EventSource | null>(null);

  const runScreener = async () => {
    const { job_id } = await api.screener.run(params);
    setJobId(job_id);
    setRunning(true);
    setProgress(0);
    setBreakouts([]);
    setPullbacks([]);

    const es = new EventSource(`/api/screener/progress/${job_id}`);
    esRef.current = es;
    es.onmessage = async (e) => {
      const data = JSON.parse(e.data);
      setProgress(data.pct ?? 0);
      if (data.done_flag) {
        es.close();
        setRunning(false);
        const status = await api.screener.status(job_id);
        if (status.result) {
          const r = status.result as { breakout?: ScreenerResult[]; pullback?: ScreenerResult[] };
          setBreakouts(r.breakout ?? []);
          setPullbacks(r.pullback ?? []);
        }
      }
    };
    es.onerror = () => { es.close(); setRunning(false); };
  };

  useEffect(() => () => { esRef.current?.close(); }, []);

  const results = activeTab === "breakout" ? breakouts : pullbacks;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Screener</h1>

      {/* Params panel */}
      <div className="bg-card rounded-lg border border-border p-5 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div>
          <label className="text-muted-foreground text-xs block mb-1">Type</label>
          <select value={params.type} onChange={e => setParams(p => ({ ...p, type: e.target.value as StrategyParams["type"] }))} className="w-full bg-input border border-border rounded px-2 py-1">
            <option value="breakout">Breakout</option>
            <option value="pullback">Pullback</option>
            <option value="both">Both</option>
          </select>
        </div>
        <div>
          <label className="text-muted-foreground text-xs block mb-1">Market</label>
          <select value={params.market} onChange={e => setParams(p => ({ ...p, market: e.target.value as StrategyParams["market"] }))} className="w-full bg-input border border-border rounded px-2 py-1">
            <option value="KOSPI">KOSPI</option>
            <option value="KOSDAQ">KOSDAQ</option>
          </select>
        </div>
        <div>
          <label className="text-muted-foreground text-xs block mb-1">Lookback {params.lookback}d</label>
          <input type="range" min={5} max={60} value={params.lookback} onChange={e => setParams(p => ({ ...p, lookback: Number(e.target.value) }))} className="w-full" />
        </div>
        <div>
          <label className="text-muted-foreground text-xs block mb-1">Vol mult {params.vol_multiplier}x</label>
          <input type="range" min={1.5} max={5} step={0.1} value={params.vol_multiplier} onChange={e => setParams(p => ({ ...p, vol_multiplier: Number(e.target.value) }))} className="w-full" />
        </div>
      </div>

      <button
        onClick={runScreener}
        disabled={running}
        className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-md font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
      >
        {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
        {running ? `Scanning… ${progress}%` : "Run Screener"}
      </button>

      {running && (
        <div className="w-full bg-muted rounded-full h-2">
          <div className="bg-primary h-2 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      )}

      {(breakouts.length > 0 || pullbacks.length > 0) && (
        <>
          <div className="flex gap-2">
            {["breakout", "pullback"].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab as "breakout" | "pullback")} className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${activeTab === tab ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
                {tab === "breakout" ? `Breakouts (${breakouts.length})` : `Pullbacks (${pullbacks.length})`}
              </button>
            ))}
          </div>
          <ResultsTable results={results} type={activeTab} />
        </>
      )}
    </div>
  );
}

function ResultsTable({ results, type }: { results: ScreenerResult[]; type: "breakout" | "pullback" }) {
  if (results.length === 0) return <p className="text-muted-foreground text-sm">No {type} signals found.</p>;
  return (
    <div className="bg-card rounded-lg border border-border overflow-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-muted-foreground text-xs uppercase tracking-wider">
            <th className="text-left px-4 py-3">Stock</th>
            <th className="text-right px-4 py-3">Close</th>
            <th className="text-right px-4 py-3">Change</th>
            <th className="text-right px-4 py-3">Vol Ratio</th>
            <th className="text-right px-4 py-3">Signal Date</th>
            {type === "pullback" && <th className="text-right px-4 py-3">Drawdown</th>}
          </tr>
        </thead>
        <tbody>
          {results.map((r) => (
            <tr key={r.종목코드} className="border-b border-border/50 hover:bg-accent/30 transition-colors">
              <td className="px-4 py-3">
                <div className="font-medium">{r.회사명}</div>
                <div className="text-xs text-muted-foreground">{r.종목코드} · {r.업종}</div>
              </td>
              <td className="px-4 py-3 text-right">₩{r.종가?.toLocaleString()}</td>
              <td className={`px-4 py-3 text-right ${r.등락률 >= 0 ? "text-green-400" : "text-red-400"}`}>{r.등락률 >= 0 ? "+" : ""}{r.등락률?.toFixed(2)}%</td>
              <td className="px-4 py-3 text-right">{r.거래량배율?.toFixed(1)}x</td>
              <td className="px-4 py-3 text-right text-muted-foreground">{r.돌파일}</td>
              {type === "pullback" && <td className="px-4 py-3 text-right text-red-400">{r.조정률?.toFixed(1)}%</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
