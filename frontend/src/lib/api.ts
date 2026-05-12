const BASE = process.env.NEXT_PUBLIC_API_URL || "";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { ...init, credentials: "include" });
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  return res.json();
}

export const api = {
  portfolio: {
    get: () => apiFetch<{ holdings: import("./types").Holding[] }>("/api/portfolio"),
    addTrade: (body: object) => apiFetch("/api/portfolio/trades", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    performance: (days?: number) => apiFetch<{ history: { date: string; total_value: number; pnl_pct: number }[] }>(`/api/portfolio/performance?days=${days ?? 90}`),
  },
  screener: {
    run: (params: object) => apiFetch<{ job_id: string }>("/api/screener/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ strategy_params: params }) }),
    status: (jobId: string) => apiFetch<{ progress: { pct: number; done_flag: boolean }; result: object | null; done: boolean }>(`/api/screener/status/${jobId}`),
  },
  strategies: {
    list: (sort?: string, filter?: string) => apiFetch<{ strategies: import("./types").Strategy[] }>(`/api/strategies?sort=${sort ?? "upvotes"}&filter=${filter ?? "all"}`),
    get: (id: number) => apiFetch<import("./types").Strategy>(`/api/strategies/${id}`),
    create: (body: object) => apiFetch<import("./types").Strategy>("/api/strategies", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    update: (id: number, body: object) => apiFetch<import("./types").Strategy>(`/api/strategies/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    fork: (id: number) => apiFetch<import("./types").Strategy>(`/api/strategies/${id}/fork`, { method: "POST" }),
    upvote: (id: number) => apiFetch<import("./types").Strategy>(`/api/strategies/${id}/upvote`, { method: "POST" }),
  },
  market: {
    summary: () => apiFetch<{ indices: import("./types").IndexSnapshot[] }>("/api/market/summary"),
  },
  charts: {
    get: (ticker: string, breakoutDate?: string) => apiFetch<{ chart: string }>(`/api/charts/${ticker}${breakoutDate ? `?breakout_date=${breakoutDate}` : ""}`),
  },
  settings: {
    get: () => apiFetch<{ llm_provider: string; data_provider: string; available_providers: object; models: object }>("/api/settings"),
  },
};
