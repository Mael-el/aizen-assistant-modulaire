"use client";
import { Github } from "lucide-react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";

export function Header() {
  const [status, setStatus] = useState<"loading" | "ok" | "down">("loading");
  useEffect(() => {
    let active = true;
    async function check() {
      try { const r = await fetch("/api"); if (active) setStatus(r.ok ? "ok" : "down"); } catch { if (active) setStatus("down"); }
    }
    check();
    const t = setInterval(check, 15000);
    return () => { active = false; clearInterval(t); };
  }, []);
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-2 sm:gap-3">
          <Badge variant={status === "ok" ? "default" : status === "down" ? "destructive" : "secondary"} className="gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${status === "ok" ? "bg-primary-foreground pulse-emerald" : status === "down" ? "bg-destructive-foreground" : "bg-muted-foreground"}`} />
            <span className="font-mono text-[10px] uppercase tracking-wider">{status === "ok" ? "API en ligne" : status === "down" ? "API hors-ligne" : "vérification…"}</span>
          </Badge>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hidden sm:inline-flex" aria-label="Dépôt GitHub">
            <Github className="h-4 w-4 text-muted-foreground hover:text-foreground transition-colors" />
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
