"use client";
import { useEffect, useState } from "react";
import { TrendingDown, TrendingUp, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import type { Holding } from "@/lib/types";

export default function PortfolioPage() {
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.portfolio.get();
      setHoldings(data.holdings);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const totalValue = holdings.reduce((sum, h) => sum + (h.current_price ?? h.avg_cost) * h.quantity, 0);
  const totalCost = holdings.reduce((sum, h) => sum + h.avg_cost * h.quantity, 0);
  const totalPnlPct = totalCost > 0 ? ((totalValue - totalCost) / totalCost) * 100 : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Portfolio</h1>
        <button onClick={load} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh prices
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total Value" value={`₩${totalValue.toLocaleString()}`} />
        <StatCard label="Total Cost" value={`₩${totalCost.toLocaleString()}`} />
        <StatCard
          label="Total P&L"
          value={`${totalPnlPct >= 0 ? "+" : ""}${totalPnlPct.toFixed(2)}%`}
          positive={totalPnlPct >= 0}
        />
      </div>

      {/* Holdings table */}
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-muted-foreground text-xs uppercase tracking-wider">
              <th className="text-left px-4 py-3">Stock</th>
              <th className="text-right px-4 py-3">Qty</th>
              <th className="text-right px-4 py-3">Avg Cost</th>
              <th className="text-right px-4 py-3">Current</th>
              <th className="text-right px-4 py-3">P&L</th>
              <th className="text-right px-4 py-3">P&L ₩</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={6} className="text-center py-12 text-muted-foreground">Loading…</td></tr>
            )}
            {!loading && holdings.length === 0 && (
              <tr><td colSpan={6} className="text-center py-12 text-muted-foreground">No holdings. Add trades to get started.</td></tr>
            )}
            {holdings.map((h) => (
              <tr key={h.ticker} className="border-b border-border/50 hover:bg-accent/30 transition-colors">
                <td className="px-4 py-3">
                  <div className="font-medium">{h.name}</div>
                  <div className="text-xs text-muted-foreground">{h.ticker}</div>
                </td>
                <td className="px-4 py-3 text-right">{h.quantity.toLocaleString()}</td>
                <td className="px-4 py-3 text-right">₩{h.avg_cost.toLocaleString()}</td>
                <td className="px-4 py-3 text-right">{h.current_price ? `₩${h.current_price.toLocaleString()}` : "—"}</td>
                <td className={`px-4 py-3 text-right font-medium ${h.pnl_pct == null ? "" : h.pnl_pct >= 0 ? "text-green-400" : "text-red-400"}`}>
                  {h.pnl_pct == null ? "—" : (
                    <span className="flex items-center justify-end gap-1">
                      {h.pnl_pct >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {h.pnl_pct >= 0 ? "+" : ""}{h.pnl_pct.toFixed(2)}%
                    </span>
                  )}
                </td>
                <td className={`px-4 py-3 text-right ${h.pnl_krw == null ? "" : h.pnl_krw >= 0 ? "text-green-400" : "text-red-400"}`}>
                  {h.pnl_krw == null ? "—" : `${h.pnl_krw >= 0 ? "+" : ""}₩${Math.abs(h.pnl_krw).toLocaleString()}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCard({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="bg-card rounded-lg border border-border p-4">
      <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{label}</div>
      <div className={`text-xl font-bold ${positive === undefined ? "" : positive ? "text-green-400" : "text-red-400"}`}>{value}</div>
    </div>
  );
}
