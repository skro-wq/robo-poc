"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ThumbsUp, GitFork, Play, Plus } from "lucide-react";
import { api } from "@/lib/api";
import type { Strategy } from "@/lib/types";

export default function StrategiesPage() {
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [sort, setSort] = useState("upvotes");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.strategies.list(sort, filter);
      setStrategies(data.strategies);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [sort, filter]);

  const upvote = async (id: number) => {
    const updated = await api.strategies.upvote(id);
    setStrategies(prev => prev.map(s => s.id === id ? updated : s));
  };

  const fork = async (id: number) => {
    await api.strategies.fork(id);
    load();
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Strategies</h1>
        <Link href="/strategies/new" className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" /> New Strategy
        </Link>
      </div>

      <div className="flex gap-3 text-sm">
        <div className="flex gap-1 bg-card border border-border rounded-md p-1">
          {["all", "preset", "community", "mine"].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1 rounded text-sm capitalize transition-colors ${filter === f ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{f}</button>
          ))}
        </div>
        <select value={sort} onChange={e => setSort(e.target.value)} className="bg-card border border-border rounded-md px-3 py-1 text-sm">
          <option value="upvotes">Top Voted</option>
          <option value="date">Newest</option>
        </select>
      </div>

      {loading ? (
        <div className="text-muted-foreground text-sm">Loading strategies…</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {strategies.map(s => (
            <StrategyCard key={s.id} strategy={s} onUpvote={upvote} onFork={fork} />
          ))}
        </div>
      )}
    </div>
  );
}

function StrategyCard({ strategy: s, onUpvote, onFork }: { strategy: Strategy; onUpvote: (id: number) => void; onFork: (id: number) => void }) {
  const p = s.params;
  return (
    <div className="bg-card border border-border rounded-lg p-4 space-y-3 hover:border-primary/40 transition-colors">
      <div className="flex items-start justify-between">
        <div>
          <div className="font-medium flex items-center gap-2">
            {s.name}
            {s.is_preset && <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded">preset</span>}
          </div>
          <div className="text-xs text-muted-foreground mt-0.5">by {s.author_name}</div>
        </div>
        <button onClick={() => onUpvote(s.id)} className={`flex items-center gap-1 text-sm px-2 py-1 rounded transition-colors ${s.has_voted ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground"}`}>
          <ThumbsUp className="w-3.5 h-3.5" /> {s.upvotes}
        </button>
      </div>
      <p className="text-xs text-muted-foreground line-clamp-2">{s.description}</p>
      <div className="flex flex-wrap gap-1.5 text-xs">
        <Chip>{p.type}</Chip>
        <Chip>{p.market}</Chip>
        <Chip>lookback {p.lookback}d</Chip>
        <Chip>vol {p.vol_multiplier}x</Chip>
        {p.sector_bias !== "any" && <Chip className="bg-blue-900/30 text-blue-300">{p.sector_bias}</Chip>}
      </div>
      <div className="flex gap-2 pt-1">
        <Link href={`/strategies/${s.id}`} className="flex items-center gap-1.5 text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded hover:bg-primary/90 transition-colors">
          <Play className="w-3 h-3" /> Use
        </Link>
        <button onClick={() => onFork(s.id)} className="flex items-center gap-1.5 text-xs bg-card border border-border px-3 py-1.5 rounded hover:border-primary/40 transition-colors text-muted-foreground hover:text-foreground">
          <GitFork className="w-3 h-3" /> Fork
        </button>
        {s.is_mine && !s.is_preset && (
          <Link href={`/strategies/${s.id}`} className="text-xs px-3 py-1.5 rounded border border-border text-muted-foreground hover:text-foreground transition-colors">Edit</Link>
        )}
      </div>
    </div>
  );
}

function Chip({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`bg-muted text-muted-foreground px-2 py-0.5 rounded ${className}`}>{children}</span>;
}
