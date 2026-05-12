"use client";
import { signIn } from "next-auth/react";
import { Github } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-sm bg-card border border-border rounded-xl p-8 space-y-6">
        <div>
          <h1 className="text-xl font-bold">TradingPick</h1>
          <p className="text-sm text-muted-foreground mt-1">Sign in to continue</p>
        </div>

        <button
          onClick={() => signIn("github", { callbackUrl: "/portfolio" })}
          className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2.5 rounded-md font-medium hover:bg-primary/90 transition-colors"
        >
          <Github className="w-4 h-4" /> Sign in with GitHub
        </button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
          <div className="relative text-center text-xs text-muted-foreground bg-card px-2 w-fit mx-auto">or</div>
        </div>

        <div className="space-y-3">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="w-full bg-input border border-border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === "Enter" && signIn("credentials", { email, password, callbackUrl: "/portfolio" })}
            className="w-full bg-input border border-border rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button
            onClick={() => signIn("credentials", { email, password, callbackUrl: "/portfolio" })}
            className="w-full bg-muted text-foreground py-2.5 rounded-md text-sm font-medium hover:bg-accent transition-colors"
          >
            Sign in with Email
          </button>
        </div>

        <p className="text-xs text-muted-foreground text-center">Demo mode: any email/password combination works.</p>
      </div>
    </div>
  );
}
