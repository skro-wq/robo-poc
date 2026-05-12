"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function SettingsPage() {
  const [cfg, setCfg] = useState<{ llm_provider: string; data_provider: string; available_providers: { llm: string[]; data: string[] }; models: Record<string, string[]> } | null>(null);

  useEffect(() => { api.settings.get().then(setCfg); }, []);

  if (!cfg) return <div className="text-muted-foreground text-sm">Loading…</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Section title="LLM Provider">
        <p className="text-sm text-muted-foreground mb-4">Active provider is controlled by the <code className="bg-muted px-1 rounded">LLM_PROVIDER</code> environment variable. Restart the backend to switch.</p>
        <div className="grid grid-cols-3 gap-3">
          {cfg.available_providers.llm.map(p => (
            <ProviderCard key={p} name={p} active={p === cfg.llm_provider} models={cfg.models[p] ?? []} />
          ))}
        </div>
      </Section>

      <Section title="Market Data Provider">
        <p className="text-sm text-muted-foreground mb-4">Set <code className="bg-muted px-1 rounded">DATA_PROVIDER=mock</code> for offline demo mode.</p>
        <div className="grid grid-cols-2 gap-3">
          {cfg.available_providers.data.map(p => (
            <div key={p} className={`border rounded-lg p-3 ${p === cfg.data_provider ? "border-primary bg-primary/5" : "border-border"}`}>
              <div className="font-medium text-sm capitalize">{p}</div>
              <div className="text-xs text-muted-foreground mt-0.5">
                {p === "yfinance" ? "KRX + Yahoo Finance (live)" : "Pre-seeded fixtures (offline)"}
              </div>
              {p === cfg.data_provider && <span className="text-xs text-primary mt-1 block">● Active</span>}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Environment Variables">
        <div className="bg-card border border-border rounded-lg p-4 text-xs font-mono space-y-1 text-muted-foreground">
          <div><span className="text-green-400">LLM_PROVIDER</span>=<span className="text-yellow-300">{cfg.llm_provider}</span></div>
          <div><span className="text-green-400">DATA_PROVIDER</span>=<span className="text-yellow-300">{cfg.data_provider}</span></div>
          <div><span className="text-green-400">ANTHROPIC_API_KEY</span>=<span className="text-muted-foreground">sk-ant-***</span></div>
          <div><span className="text-green-400">OPENROUTER_API_KEY</span>=<span className="text-muted-foreground">sk-or-***</span></div>
          <div><span className="text-green-400">AWS_REGION</span>=<span className="text-yellow-300">us-east-1</span> <span className="text-muted-foreground"># for Bedrock</span></div>
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h2 className="text-base font-semibold border-b border-border pb-2">{title}</h2>
      {children}
    </div>
  );
}

function ProviderCard({ name, active, models }: { name: string; active: boolean; models: string[] }) {
  const descriptions: Record<string, string> = {
    anthropic: "Direct Anthropic API. Best quality, prompt caching.",
    openrouter: "Multi-model gateway. Gemini Flash for pipeline tasks.",
    bedrock: "AWS Bedrock. Enterprise-grade, IAM auth, same Claude models.",
  };
  return (
    <div className={`border rounded-lg p-3 space-y-1.5 ${active ? "border-primary bg-primary/5" : "border-border"}`}>
      <div className="flex items-center justify-between">
        <span className="font-medium text-sm capitalize">{name}</span>
        {active && <span className="text-xs text-primary">● Active</span>}
      </div>
      <p className="text-xs text-muted-foreground">{descriptions[name]}</p>
      <div className="text-xs text-muted-foreground">{models[0]}</div>
    </div>
  );
}
