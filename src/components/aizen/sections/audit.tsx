"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle2, AlertTriangle, RefreshCw, Hash, Link2, Activity } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface AuditEntry { id: number; ts: string; level: string; action: string; details: Record<string, unknown>; hash: string; prevHash: string; }
interface Stats { total: number; byAction: Record<string, number>; byLevel: Record<string, number>; last24h: number; integrityOk: boolean; }

const ACTION_COLOR: Record<string, string> = {
  "assistant.start": "text-emerald-600 dark:text-emerald-400","assistant.stop": "text-muted-foreground",
  "chat.send": "text-blue-600 dark:text-blue-400","chat.recv": "text-blue-600 dark:text-blue-400",
  "task.start": "text-amber-600 dark:text-amber-400","task.end": "text-amber-600 dark:text-amber-400",
  "task.error": "text-destructive","task.denied": "text-destructive",
  "perms.allow": "text-emerald-600 dark:text-emerald-400","perms.deny": "text-destructive","perms.remove": "text-muted-foreground","perms.policy": "text-purple-600 dark:text-purple-400",
  "plugins.sync": "text-teal-600 dark:text-teal-400","plugins.toggle": "text-teal-600 dark:text-teal-400",
  "analyze.run": "text-purple-600 dark:text-purple-400",
};

function formatTime(iso: string): string { const d = new Date(iso); return d.toLocaleTimeString("fr-FR", { hour12: false }) + "." + String(d.getMilliseconds()).padStart(3, "0"); }

export function AuditSection() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [limit, setLimit] = useState(30);
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true);
    try {
      const [h, s] = await Promise.all([fetch(`/api/audit?limit=${limit}`), fetch("/api/audit/stats")]);
      const [hd, sd] = await Promise.all([h.json(), s.json()]);
      setEntries(hd.history ?? []); setStats(sd);
    } catch { toast.error("Impossible de charger l'audit"); } finally { setLoading(false); }
  }
  useEffect(() => { load(); const t = setInterval(load, 3000); return () => clearInterval(t); }, [limit]);
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div><h2 className="text-2xl font-bold tracking-tight">Journal d'audit</h2><p className="text-sm text-muted-foreground mt-1">Chaque action est journalisée avec un hash SHA-256 chaîné. La chaîne garantit l'intégrité : modifier une entrée casse toutes les suivantes.</p></div>
        <Button variant="outline" size="sm" onClick={load}><RefreshCw className={cn("h-3.5 w-3.5 mr-1.5", loading && "animate-spin")} /> Rafraîchir</Button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="pt-5"><div className="flex items-center justify-between mb-1"><span className="text-[10px] uppercase tracking-wider text-muted-foreground">Total</span><Activity className="h-3.5 w-3.5 text-muted-foreground" /></div><div className="text-2xl font-bold font-mono">{stats?.total ?? "—"}</div></CardContent></Card>
        <Card><CardContent className="pt-5"><div className="flex items-center justify-between mb-1"><span className="text-[10px] uppercase tracking-wider text-muted-foreground">24h</span><Activity className="h-3.5 w-3.5 text-muted-foreground" /></div><div className="text-2xl font-bold font-mono">{stats?.last24h ?? "—"}</div></CardContent></Card>
        <Card className={stats?.integrityOk ? "ring-1 ring-primary/30" : "ring-1 ring-destructive/40"}><CardContent className="pt-5"><div className="flex items-center justify-between mb-1"><span className="text-[10px] uppercase tracking-wider text-muted-foreground">Intégrité</span>{stats?.integrityOk ? <CheckCircle2 className="h-3.5 w-3.5 text-primary" /> : <AlertTriangle className="h-3.5 w-3.5 text-destructive" />}</div><div className={cn("text-2xl font-bold font-mono", stats?.integrityOk ? "text-primary" : "text-destructive")}>{stats ? (stats.integrityOk ? "OK" : "FAIL") : "—"}</div></CardContent></Card>
        <Card><CardContent className="pt-5"><div className="flex items-center justify-between mb-1"><span className="text-[10px] uppercase tracking-wider text-muted-foreground">Niveaux</span><Hash className="h-3.5 w-3.5 text-muted-foreground" /></div><div className="text-xs font-mono leading-tight">{stats && Object.entries(stats.byLevel).map(([k, v]) => (<span key={k} className="mr-2">{k}: <span className="font-bold">{v}</span></span>))}</div></CardContent></Card>
      </div>
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Link2 className="h-4 w-4" /> Chaîne SHA-256 (démonstration)</CardTitle><CardDescription>Chaque entrée dépend de la précédente. Visualisation des liens entre les 5 dernières entrées.</CardDescription></CardHeader>
        <CardContent>
          {entries.length === 0 ? <p className="text-sm text-muted-foreground italic">Aucune entrée pour visualiser la chaîne.</p> : (
            <div className="space-y-1 font-mono text-[10px]">{entries.slice(-5).map((e) => (<div key={e.id} className="flex items-center gap-2"><span className="text-muted-foreground w-12">#{e.id}</span><span className="text-muted-foreground w-32 truncate" title={e.prevHash}>…{e.prevHash.slice(-12)}</span><span className="text-muted-foreground">→</span><span className="text-primary font-bold">{e.hash}</span><span className={cn("ml-auto truncate", ACTION_COLOR[e.action] ?? "")}>{e.action}</span></div>))}</div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3"><div className="flex items-center justify-between"><CardTitle className="text-base">Historique complet</CardTitle><div className="flex gap-1">{[10, 30, 100].map((n) => (<Button key={n} size="sm" variant={limit === n ? "default" : "outline"} className="h-7 text-xs" onClick={() => setLimit(n)}>{n}</Button>))}</div></div></CardHeader>
        <CardContent className="p-0"><ScrollArea className="h-[440px]"><div className="px-4 pb-4 space-y-1">
          {entries.length === 0 ? <div className="text-center py-12 text-muted-foreground"><Activity className="h-8 w-8 mx-auto opacity-30 mb-2" /><p className="text-sm">Aucune entrée d'audit. Démarrez une conversation ou lancez une tâche.</p></div>
          : entries.slice().reverse().map((e) => (
            <div key={e.id} className="rounded-md border border-border p-2.5 hover:bg-muted/30 transition-colors">
              <div className="flex items-center gap-2 flex-wrap text-[11px]"><span className="font-mono text-muted-foreground">{formatTime(e.ts)}</span><Badge variant="outline" className="text-[9px] h-4 px-1.5">{e.level}</Badge><span className={cn("font-mono font-medium", ACTION_COLOR[e.action] ?? "")}>{e.action}</span><span className="ml-auto font-mono text-[10px] text-muted-foreground">#{e.id} · {e.hash}</span></div>
              {Object.keys(e.details).length > 0 && <pre className="mt-1.5 text-[10px] font-mono text-muted-foreground whitespace-pre-wrap break-words">{JSON.stringify(e.details)}</pre>}
            </div>
          ))}
        </div></ScrollArea></CardContent>
      </Card>
    </div>
  );
}
