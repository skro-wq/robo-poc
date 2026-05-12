"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Bot, LineChart, Search, Settings, Users } from "lucide-react";

const navItems = [
  { href: "/portfolio", label: "Portfolio", icon: BarChart3 },
  { href: "/screener", label: "Screener", icon: Search },
  { href: "/chat", label: "AI Chat", icon: Bot },
  { href: "/strategies", label: "Strategies", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-56 min-h-screen bg-card border-r border-border flex flex-col py-6 px-3 gap-1">
      <div className="px-3 mb-6">
        <span className="text-lg font-bold text-primary">TradingPick</span>
        <span className="block text-xs text-muted-foreground mt-0.5">Robo-Advisor PoC</span>
      </div>
      {navItems.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
            pathname.startsWith(href)
              ? "bg-primary/10 text-primary font-medium"
              : "text-muted-foreground hover:text-foreground hover:bg-accent"
          }`}
        >
          <Icon className="w-4 h-4" />
          {label}
        </Link>
      ))}
    </aside>
  );
}
