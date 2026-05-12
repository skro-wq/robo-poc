"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { StrategyParams } from "@/lib/types";

const DEFAULTS: StrategyParams = { type: "breakout", market: "KOSPI", lookback: 20, vol_multiplier: 2.0, max_drawdown_pct: 8, breakout_window: 10, sector_bias: "any", min_price: 0 };
const SECTORS = ["any", "semiconductor", "battery", "beauty", "bio", "energy", "finance", "consumer"];

export default function NewStrategyPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [params, setParams] = useState<StrategyParams>(DEFAULTS);
  const [isPublic, setIsPublic] = useState(true);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof StrategyParams>(k: K, v: StrategyParams[K]) => setParams(p => ({ ...p, [k]: v }));

  const save = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await api.strategies.create({ name, description, params, is_public: isPublic });
      router.push("/strategies");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">New Strategy</h1>

      <div className="bg-card border border-border rounded-lg p-6 space-y-5">
        <Field label="Name">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. My AI Momentum Play" className="w-full bg-input border border-border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
        </Field>
        <Field label="Description">
          <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Describe the rationale…" className="w-full bg-input border border-border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none" />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Type">
            <select value={params.type} onChange={e => set("type", e.target.value as StrategyParams["type"])} className="w-full bg-input border border-border rounded px-3 py-2 text-sm">
              <option value="breakout">Breakout</option>
              <option value="pullback">Pullback</option>
              <option value="both">Both</option>
            </select>
          </Field>
          <Field label="Market">
            <select value={params.market} onChange={e => set("market", e.target.value as StrategyParams["market"])} className="w-full bg-input border border-border rounded px-3 py-2 text-sm">
              <option value="KOSPI">KOSPI</option>
              <option value="KOSDAQ">KOSDAQ</option>
            </select>
          </Field>
        </div>

        <Field label={`Lookback: ${params.lookback} days`}>
          <input type="range" min={5} max={60} value={params.lookback} onChange={e => set("lookback", Number(e.target.value))} className="w-full" />
        </Field>
        <Field label={`Volume Multiplier: ${params.vol_multiplier}x`}>
          <input type="range" min={1.5} max={5} step={0.1} value={params.vol_multiplier} onChange={e => set("vol_multiplier", Number(e.target.value))} className="w-full" />
        </Field>
        <Field label={`Max Drawdown: ${params.max_drawdown_pct}%`}>
          <input type="range" min={3} max={15} value={params.max_drawdown_pct} onChange={e => set("max_drawdown_pct", Number(e.target.value))} className="w-full" />
        </Field>

        <Field label="Sector Bias">
          <div className="flex flex-wrap gap-2">
            {SECTORS.map(s => (
              <button key={s} onClick={() => set("sector_bias", s)} className={`px-3 py-1 rounded text-xs capitalize transition-colors ${params.sector_bias === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{s}</button>
            ))}
          </div>
        </Field>

        <div className="flex items-center gap-3">
          <input type="checkbox" id="public" checked={isPublic} onChange={e => setIsPublic(e.target.checked)} className="rounded" />
          <label htmlFor="public" className="text-sm">Share with community</label>
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={save} disabled={!name.trim() || saving} className="bg-primary text-primary-foreground px-6 py-2.5 rounded-md font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors">
          {saving ? "Saving…" : "Save Strategy"}
        </button>
        <button onClick={() => router.back()} className="border border-border px-6 py-2.5 rounded-md text-muted-foreground hover:text-foreground transition-colors">
          Cancel
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs text-muted-foreground uppercase tracking-wider">{label}</label>
      {children}
    </div>
  );
}
