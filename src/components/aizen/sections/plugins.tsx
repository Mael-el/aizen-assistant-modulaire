"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Puzzle, Boxes, Workflow, Cpu, Sparkles } from "lucide-react";
import { toast } from "sonner";

interface Plugin { id: number; name: string; version: string; enabled: boolean; models: string[]; tasks: string[]; source: "builtin" | "external"; }

export function PluginsSection() {
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true);
    try { const r = await fetch("/api/plugins"); const d = await r.json(); setPlugins(d.plugins ?? []); } catch { toast.error("Impossible de charger les plugins"); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function toggle(name: string, enabled: boolean) {
    setPlugins((p) => p.map((pl) => (pl.name === name ? { ...pl, enabled } : pl)));
    try { const r = await fetch("/api/plugins/toggle", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, enabled }) }); if (!r.ok) throw new Error("Erreur"); toast.success(`Plugin ${enabled ? "activé" : "désactivé"}: ${name}`); } catch (e) { toast.error((e as Error).message); setPlugins((p) => p.map((pl) => (pl.name === name ? { ...pl, enabled: !enabled } : pl))); }
  }
  return (
    <div className="space-y-4">
      <div><h2 className="text-2xl font-bold tracking-tight">Plugins</h2><p className="text-sm text-muted-foreground mt-1">Architecture modulaire extensible. Chaque plugin enregistre des modèles et/ou des tâches dans le registre central.</p></div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card><CardContent className="pt-5 flex items-center gap-3"><Puzzle className="h-8 w-8 text-primary" /><div><div className="text-2xl font-bold font-mono">{plugins.length}</div><div className="text-[10px] text-muted-foreground">Total</div></div></CardContent></Card>
        <Card><CardContent className="pt-5 flex items-center gap-3"><Cpu className="h-8 w-8 text-primary" /><div><div className="text-2xl font-bold font-mono">{plugins.reduce((acc, p) => acc + p.models.length, 0)}</div><div className="text-[10px] text-muted-foreground">Modèles</div></div></CardContent></Card>
        <Card><CardContent className="pt-5 flex items-center gap-3"><Workflow className="h-8 w-8 text-primary" /><div><div className="text-2xl font-bold font-mono">{plugins.reduce((acc, p) => acc + p.tasks.length, 0)}</div><div className="text-[10px] text-muted-foreground">Tâches</div></div></CardContent></Card>
        <Card><CardContent className="pt-5 flex items-center gap-3"><Sparkles className="h-8 w-8 text-primary" /><div><div className="text-2xl font-bold font-mono">{plugins.filter((p) => p.enabled).length}</div><div className="text-[10px] text-muted-foreground">Actifs</div></div></CardContent></Card>
      </div>
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Registre des plugins</CardTitle><CardDescription>Plugins builtin. Architecture extensible : un plugin Python/TS peut être découvert dynamiquement.</CardDescription></CardHeader>
        <CardContent className="p-0"><ScrollArea className="h-[420px]"><div className="px-4 pb-4 space-y-3">{plugins.map((p) => (
          <div key={p.id} className="rounded-md border border-border p-4 hover:bg-muted/30 transition-colors">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-md bg-primary/10 text-primary flex items-center justify-center ring-1 ring-primary/30 shrink-0"><Boxes className="h-5 w-5" /></div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap"><span className="font-mono font-medium text-sm">{p.name}</span><Badge variant="outline" className="text-[10px] font-mono">v{p.version}</Badge><Badge variant={p.source === "builtin" ? "secondary" : "default"} className="text-[10px]">{p.source}</Badge></div>
                <div className="mt-2 flex flex-wrap gap-1.5">{p.models.map((m) => (<Badge key={`m-${m}`} variant="outline" className="text-[10px] gap-1"><Cpu className="h-2.5 w-2.5" /> {m}</Badge>))}{p.tasks.map((t) => (<Badge key={`t-${t}`} variant="outline" className="text-[10px] gap-1"><Workflow className="h-2.5 w-2.5" /> {t}</Badge>))}{p.models.length === 0 && p.tasks.length === 0 && <span className="text-[10px] text-muted-foreground italic">Aucun modèle ni tâche enregistré</span>}</div>
              </div>
              <Switch checked={p.enabled} onCheckedChange={(v) => toggle(p.name, v)} aria-label={`Activer ${p.name}`} />
            </div>
          </div>
        ))}</div></ScrollArea></CardContent>
      </Card>
    </div>
  );
}
