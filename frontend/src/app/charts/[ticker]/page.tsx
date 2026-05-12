"use client";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { api } from "@/lib/api";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false, loading: () => <div className="h-[500px] flex items-center justify-center text-muted-foreground text-sm">Loading chart…</div> });

export default function ChartPage() {
  const { ticker } = useParams<{ ticker: string }>();
  const searchParams = useSearchParams();
  const breakoutDate = searchParams.get("breakout_date") ?? undefined;
  const [chartData, setChartData] = useState<{ data: object[]; layout: object } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.charts.get(ticker, breakoutDate)
      .then(r => setChartData(JSON.parse(r.chart)))
      .catch(() => setError("No data available for this ticker."));
  }, [ticker, breakoutDate]);

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">{ticker}</h1>
      {error && <p className="text-red-400 text-sm">{error}</p>}
      {chartData && (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <Plot
            data={chartData.data as Plotly.Data[]}
            layout={{ ...chartData.layout as Plotly.Layout, paper_bgcolor: "transparent", plot_bgcolor: "transparent" }}
            config={{ displayModeBar: false, responsive: true }}
            style={{ width: "100%" }}
          />
        </div>
      )}
    </div>
  );
}
