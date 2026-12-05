"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollText, MessageSquare, Workflow, Puzzle, ShieldCheck, CheckCircle2, AlertTriangle, Activity } from "lucide-react";
import type { SectionId } from "../sidebar";

interface DashboardStats { auditTotal: number; auditLast24h: number; integrityOk: boolean; chatCount: number; taskRuns: number; pluginsCount: number; permissionsCount: number; modelsCount: number; tasksCount: number; byAction: Record<string, number>; }

export function DashboardSection({ onNavigate }: { onNavigate: (id: SectionId) => void }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [auditRes, auditStatsRes, pluginsRes, modelsRes, tasksRes, permsRes] = await Promise.all([fetch("/api/audit?limit=1"), fetch("/api/audit/stats"), fetch("/api/plugins"), fetch("/api/models"), fetch("/api/tasks"), fetch("/api/permissions")]);
        const [audit, auditStats, plugins, models, tasks, perms] = await Promise.all([auditRes.json(), auditStatsRes.json(), pluginsRes.json(), modelsRes.json(), tasksRes.json(), permsRes.json()]);
        if (!active) return;
        setStats({ auditTotal: auditStats.total ?? 0, auditLast24h: auditStats.last24h ?? 0, integrityOk: auditStats.integrityOk ?? false, chatCount: (auditStats.byAction?.["chat.recv"] ?? 0), taskRuns: (auditStats.byAction?.["task.end"] ?? 0), pluginsCount: plugins.plugins?.length ?? 0, permissionsCount: perms.permissions?.length ?? 0, modelsCount: models.models?.length ?? 0, tasksCount: tasks.tasks?.length ?? 0, byAction: auditStats.byAction ?? {} });
      } finally { if (active) setLoading(false); }
    }
    load();
    const t = setInterval(load, 5000);
    return () => { active = false; clearInterval(t); };
  }, []);
  const cards = [
    { title: "Modèles IA", value: stats?.modelsCount ?? 0, icon: MessageSquare, description: "Adaptateurs enregistrés", section: "chat" as SectionId },
    { title: "Tâches disponibles", value: stats?.tasksCount ?? 0, icon: Workflow, description: "Tâches builtin", section: "tasks" as SectionId },
    { title: "Plugins", value: stats?.pluginsCount ?? 0, icon: Puzzle, description: "Extensions du registre", section: "plugins" as SectionId },
    { title: "Permissions", value: stats?.permissionsCount ?? 0, icon: ShieldCheck, description: "Règles dans la whitelist", section: "permissions" as SectionId },
    { title: "Conversations", value: stats?.chatCount ?? 0, icon: MessageSquare, description: "Messages échangés", section: "chat" as SectionId },
    { title: "Exécutions de tâches", value: stats?.taskRuns ?? 0, icon: Activity, description: "Tâches lancées", section: "tasks" as SectionId },
  ];
  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold tracking-tight">Vue d'ensemble</h2><p className="text-sm text-muted-foreground mt-1">État global du système AIZEN — orchestrateur, modèles, tâches, plugins, audit.</p></div>
      <Card className={stats?.integrityOk ? "ring-1 ring-primary/30" : ""}>
        <CardContent className="pt-6 flex items-center gap-4">
          {stats?.integrityOk ? <CheckCircle2 className="h-10 w-10 text-primary" /> : <AlertTriangle className="h-10 w-10 text-destructive" />}
          <div className="flex-1"><p className="text-sm font-medium">Intégrité de la chaîne d'audit</p><p className="text-xs text-muted-foreground mt-0.5">{loading ? "Vérification en cours…" : stats?.integrityOk ? `Chaîne SHA-256 valide — ${stats.auditTotal} entrées, ${stats.auditLast24h} dans les dernières 24h.` : "Attention : une violation d'intégrité a été détectée dans le journal."}</p></div>
          <Badge variant={stats?.integrityOk ? "default" : "destructive"} className="font-mono">{loading ? "…" : stats?.integrityOk ? "OK" : "VIOLATION"}</Badge>
        </CardContent>
      </Card>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {cards.map((c) => { const Icon = c.icon; return (
          <Card key={c.title} className="cursor-pointer transition-all hover:ring-1 hover:ring-primary/30 hover:-translate-y-0.5" onClick={() => onNavigate(c.section)}>
            <CardHeader className="pb-2"><div className="flex items-center justify-between"><CardDescription>{c.title}</CardDescription><Icon className="h-4 w-4 text-muted-foreground" /></div></CardHeader>
            <CardContent><div className="text-3xl font-bold tracking-tight font-mono">{loading ? "—" : c.value}</div><p className="text-[10px] text-muted-foreground mt-1">{c.description}</p></CardContent>
          </Card>
        ); })}
      </div>
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><ScrollText className="h-4 w-4" /> Actions les plus fréquentes</CardTitle><CardDescription>Répartition par type d'action dans l'audit</CardDescription></CardHeader>
        <CardContent>
          {stats && Object.keys(stats.byAction).length > 0 ? (
            <div className="space-y-2">
              {Object.entries(stats.byAction).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([action, count]) => {
                const max = Math.max(...Object.values(stats.byAction));
                const pct = max > 0 ? (count / max) * 100 : 0;
                return (<div key={action} className="flex items-center gap-3"><span className="font-mono text-xs w-32 truncate">{action}</span><div className="flex-1 h-2 bg-muted rounded-full overflow-hidden"><div className="h-full bg-primary rounded-full transition-all" style={{ width: `${pct}%` }} /></div><span className="font-mono text-xs w-8 text-right">{count}</span></div>);
              })}
            </div>
          ) : <p className="text-sm text-muted-foreground">Aucune action enregistrée pour l'instant.</p>}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Architecture en bref</CardTitle><CardDescription>Les 7 briques modulaires d'AIZEN</CardDescription></CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          {[{name:"Models",role:"Mock + ZAI"},{name:"Tasks",role:"8 builtin"},{name:"Analyzer",role:"5 types"},{name:"Permissions",role:"open/ask/strict"},{name:"Audit",role:"SHA-256 chaîné"},{name:"Plugins",role:"Registre dynamique"},{name:"Registry",role:"Source unique"},{name:"Assistant",role:"Orchestrateur"}].map((b) => (
            <div key={b.name} className="rounded-md border border-border bg-muted/30 p-3"><div className="font-medium">{b.name}</div><div className="text-[10px] text-muted-foreground mt-0.5">{b.role}</div></div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
