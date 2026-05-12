"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { GitFork, ThumbsUp } from "lucide-react";
import { api } from "@/lib/api";
import type { Strategy, StrategyParams } from "@/lib/types";

const SECTORS = ["any", "semiconductor", "battery", "beauty", "bio", "energy", "finance", "consumer"];

export default function StrategyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [strategy, setStrategy] = useState<Strategy | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [params, setParams] = useState<StrategyParams | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.strategies.get(Number(id)).then(s => {
      setStrategy(s);
      setName(s.name);
      setDescription(s.description);
      setParams(s.params);
    });
  }, [id]);

  const set = <K extends keyof StrategyParams>(k: K, v: StrategyParams[K]) => setParams(p => p ? ({ ...p, [k]: v }) : p);

  const save = async () => {
    if (!strategy || !params) return;
    setSaving(true);
    try {
      const updated = await api.strategies.update(strategy.id, { name, description, params, is_public: strategy.is_public });
      setStrategy(updated);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const fork = async () => {
    if (!strategy) return;
    await api.strategies.fork(strategy.id);
    router.push("/strategies?filter=mine");
  };

  const upvote = async () => {
    if (!strategy) return;
    const updated = await api.strategies.upvote(strategy.id);
    setStrategy(updated);
  };

  if (!strategy || !params) return <div className="text-muted-foreground text-sm">Loading…</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{strategy.name}</h1>
            {strategy.is_preset && <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">preset</span>}
          </div>
          <p className="text-sm text-muted-foreground mt-1">by {strategy.author_name}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={upvote} className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-sm transition-colors ${strategy.has_voted ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground hover:text-foreground"}`}>
            <ThumbsUp className="w-3.5 h-3.5" /> {strategy.upvotes}
          </button>
          <button onClick={fork} className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-border text-sm text-muted-foreground hover:text-foreground transition-colors">
            <GitFork className="w-3.5 h-3.5" /> Fork
          </button>
        </div>
      </div>

      {editing && strategy.is_mine && !strategy.is_preset ? (
        <div className="bg-card border border-border rounded-lg p-6 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Name</label>
            <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-input border border-border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} className="w-full bg-input border border-border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary resize-none" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Lookback: {params.lookback}d</label>
            <input type="range" min={5} max={60} value={params.lookback} onChange={e => set("lookback", Number(e.target.value))} className="w-full" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Vol multiplier: {params.vol_multiplier}x</label>
            <input type="range" min={1.5} max={5} step={0.1} value={params.vol_multiplier} onChange={e => set("vol_multiplier", Number(e.target.value))} className="w-full" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Sector bias</label>
            <div className="flex flex-wrap gap-2">
              {SECTORS.map(s => (
                <button key={s} onClick={() => set("sector_bias", s)} className={`px-3 py-1 rounded text-xs capitalize transition-colors ${params.sector_bias === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>{s}</button>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={save} disabled={saving} className="bg-primary text-primary-foreground px-5 py-2 rounded-md text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors">{saving ? "Saving…" : "Save"}</button>
            <button onClick={() => setEditing(false)} className="border border-border px-5 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground transition-colors">Cancel</button>
          </div>
        </div>
      ) : (
        <div className="bg-card border border-border rounded-lg p-5 space-y-4">
          <p className="text-sm text-muted-foreground">{strategy.description || "No description."}</p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Param label="Type" value={params.type} />
            <Param label="Market" value={params.market} />
            <Param label="Lookback" value={`${params.lookback} days`} />
            <Param label="Volume multiplier" value={`${params.vol_multiplier}x`} />
            <Param label="Max drawdown" value={`${params.max_drawdown_pct}%`} />
            <Param label="Sector bias" value={params.sector_bias} />
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={() => router.push(`/screener?strategy=${strategy.id}`)} className="bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">Run with this strategy</button>
            {strategy.is_mine && !strategy.is_preset && (
              <button onClick={() => setEditing(true)} className="border border-border px-4 py-2 rounded-md text-sm text-muted-foreground hover:text-foreground transition-colors">Edit</button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Param({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="font-medium capitalize">{value}</div>
    </div>
  );
}
