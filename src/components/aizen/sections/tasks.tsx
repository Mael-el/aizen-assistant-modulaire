"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Play, Lock, FileText, Database, Settings, Folder, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface TaskInfo { name: string; description: string; params: { name: string; type: "string" | "number" | "boolean"; required: boolean; description: string }[]; requiresPermission: boolean; category: "text" | "data" | "system" | "file"; }
interface TaskResult { success: boolean; output: Record<string, unknown>; error?: string; elapsedMs: number; }

const CATEGORY_ICON = { text: FileText, data: Database, system: Settings, file: Folder };
const SAMPLES: Record<string, string> = {
  summarize: "AIZEN est un assistant IA modulaire. Il combine une interface CLI et une API REST. Il intègre plusieurs modèles IA comme Mock et ZAI. Il exécute des tâches automatisées telles que le résumé, la traduction et la classification. Il analyse des fichiers texte, CSV, JSON et code. Il gère finement les permissions. Il journalise chaque action avec un hash SHA-256 chaîné.",
  extract_keywords: "L'intelligence artificielle transforme l'automatisation des tâches répétitives. Les modèles de langage permettent la génération de texte, la classification et la traduction. L'architecture modulaire d'AIZEN facilite l'extension via plugins.",
  classify: "Le nouveau contrat commercial avec ce client nécessite une validation juridique. Le ROI projeté est de 15% sur 3 ans, avec un impact marketing significatif.",
  translate: "Bonjour le monde. La maison du chien est près du livre.",
  csv_stats: "nom,age,score\nAlice,28,95\nBob,34,82\nCharlie,22,78\nDiana,41,91",
  env_info: "",
  word_frequency: "Le code est composé de code et de plus de code. Le code source contient du code et encore du code. La compilation transforme le code en code exécutable.",
  hash: "AIZEN — audit chaîné SHA-256",
};

export function TasksSection() {
  const [tasks, setTasks] = useState<TaskInfo[]>([]);
  const [selected, setSelected] = useState<TaskInfo | null>(null);
  const [params, setParams] = useState<Record<string, string>>({});
  const [result, setResult] = useState<TaskResult | null>(null);
  const [running, setRunning] = useState(false);
  useEffect(() => { fetch("/api/tasks").then((r) => r.json()).then((d) => { setTasks(d.tasks ?? []); if (d.tasks?.length > 0 && !selected) setSelected(d.tasks[0]); }).catch(() => toast.error("Impossible de charger les tâches")); }, []);
  function pickTask(t: TaskInfo) { setSelected(t); setResult(null); setParams({}); }
  function loadSample() { if (!selected) return; const sample = SAMPLES[selected.name]; if (sample === undefined) return; const next: Record<string, string> = {}; if (selected.params.length > 0) next[selected.params[0].name] = sample; if (selected.name === "extract_keywords") next["top"] = "8"; if (selected.name === "hash") next["algorithm"] = "sha256"; setParams(next); }
  async function run() {
    if (!selected) return; setRunning(true); setResult(null);
    try {
      const payload: Record<string, unknown> = {};
      for (const p of selected.params) {
        const v = params[p.name];
        if (v === undefined || v === "") { if (p.required) { toast.error(`Paramètre requis manquant: ${p.name}`); setRunning(false); return; } continue; }
        payload[p.name] = p.type === "number" ? Number(v) : p.type === "boolean" ? v === "true" : v;
      }
      const r = await fetch(`/api/tasks/${selected.name}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ params: payload }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error ?? "Erreur");
      setResult(data);
      toast.success(data.success ? "Tâche exécutée avec succès" : "Tâche terminée avec erreur");
    } catch (e) {
      toast.error((e as Error).message);
      setResult({ success: false, output: {}, error: (e as Error).message, elapsedMs: 0 });
    } finally { setRunning(false); }
  }
  return (
    <div className="space-y-4">
      <div><h2 className="text-2xl font-bold tracking-tight">Tâches automatisées</h2><p className="text-sm text-muted-foreground mt-1">Exécutez des tâches prédéfinies sur des textes, données CSV, ou récupérez des infos système. Chaque exécution est journalisée.</p></div>
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
        <Card className="h-fit">
          <CardHeader className="pb-3"><CardTitle className="text-base">Bibliothèque</CardTitle><CardDescription>{tasks.length} tâches disponibles</CardDescription></CardHeader>
          <CardContent className="p-0"><ScrollArea className="h-[420px]"><div className="px-3 pb-3 space-y-1">{tasks.map((t) => { const Icon = CATEGORY_ICON[t.category]; const isActive = selected?.name === t.name; return (
            <button key={t.name} onClick={() => pickTask(t)} className={cn("w-full text-left rounded-md p-3 transition-all border", isActive ? "border-primary/40 bg-primary/5" : "border-transparent hover:bg-muted/50")}>
              <div className="flex items-start gap-2"><Icon className={cn("h-4 w-4 mt-0.5 shrink-0", isActive ? "text-primary" : "text-muted-foreground")} /><div className="flex-1 min-w-0"><div className="flex items-center gap-1.5"><span className="font-mono text-xs font-medium">{t.name}</span>{t.requiresPermission && <Lock className="h-3 w-3 text-amber-500" />}</div><p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-2">{t.description}</p><Badge variant="outline" className="mt-1 text-[9px] h-4">{t.category}</Badge></div></div>
            </button>
          ); })}</div></ScrollArea></CardContent>
        </Card>
        {selected && (
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><span className="font-mono">{selected.name}</span>{selected.requiresPermission && <Badge variant="outline" className="text-[10px] gap-1"><Lock className="h-2.5 w-2.5" /> permission requise</Badge>}</CardTitle><CardDescription>{selected.description}</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                {selected.params.length === 0 ? <p className="text-sm text-muted-foreground italic">Aucun paramètre requis.</p> : (
                  <div className="space-y-3">{selected.params.map((p) => (
                    <div key={p.name} className="space-y-1.5">
                      <Label htmlFor={p.name} className="flex items-center gap-2 text-xs"><span className="font-mono">{p.name}</span><Badge variant="secondary" className="text-[9px] h-4">{p.type}</Badge>{p.required && <Badge variant="outline" className="text-[9px] h-4 text-amber-600">requis</Badge>}</Label>
                      <p className="text-[10px] text-muted-foreground">{p.description}</p>
                      {p.type === "string" && (p.name === "text" || p.name === "csv") ? <Textarea id={p.name} value={params[p.name] ?? ""} onChange={(e) => setParams((s) => ({ ...s, [p.name]: e.target.value }))} placeholder={`Saisissez ${p.name}…`} className="min-h-[100px] font-mono text-xs" /> : <Input id={p.name} type={p.type === "number" ? "number" : "text"} value={params[p.name] ?? ""} onChange={(e) => setParams((s) => ({ ...s, [p.name]: e.target.value }))} placeholder={`Saisissez ${p.name}…`} className="font-mono text-xs" />}
                    </div>
                  ))}<Button variant="outline" size="sm" onClick={loadSample}>Charger un exemple</Button></div>
                )}
                <Button onClick={run} disabled={running}>{running ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Play className="h-4 w-4 mr-2" />}Exécuter la tâche</Button>
              </CardContent>
            </Card>
            {result && (
              <Card className={result.success ? "ring-1 ring-primary/20" : "ring-1 ring-destructive/30"}>
                <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2">{result.success ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <XCircle className="h-4 w-4 text-destructive" />}Résultat<Badge variant="outline" className="text-[10px] font-mono">{result.elapsedMs}ms</Badge></CardTitle></CardHeader>
                <CardContent className="space-y-3">{result.error && <div className="rounded-md bg-destructive/10 border border-destructive/30 px-3 py-2 text-xs text-destructive">{result.error}</div>}{Object.keys(result.output).length > 0 && <pre className="text-[11px] font-mono whitespace-pre-wrap break-words rounded-md bg-muted p-3 max-h-72 overflow-auto">{JSON.stringify(result.output, null, 2)}</pre>}</CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
