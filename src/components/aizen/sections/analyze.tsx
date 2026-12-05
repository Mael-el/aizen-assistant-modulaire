"use client";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Search, FileText, FileJson, FileCode, Table, Binary, Folder, Hash, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface AnalysisResult { path: string; type: "text" | "csv" | "json" | "code" | "binary" | "directory" | "empty" | "unknown"; size: number; summary: string; details: Record<string, unknown>; hash: string; }

const TYPE_ICON = { text: FileText, csv: Table, json: FileJson, code: FileCode, binary: Binary, directory: Folder, empty: FileText, unknown: FileText };
const TYPE_COLOR = { text: "bg-blue-500/10 text-blue-600 dark:text-blue-400", csv: "bg-amber-500/10 text-amber-600 dark:text-amber-400", json: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400", code: "bg-purple-500/10 text-purple-600 dark:text-purple-400", binary: "bg-rose-500/10 text-rose-600 dark:text-rose-400", directory: "bg-teal-500/10 text-teal-600 dark:text-teal-400", empty: "bg-muted", unknown: "bg-muted" };
const SAMPLES = {
  text: "AIZEN — Assistant intelligent modulaire.\n\nAIZEN est un assistant IA conçu comme un véritable outil informatique. Il combine une interface CLI et une API REST.\n\nL'architecture modulaire permet d'ajouter facilement de nouveaux modèles, tâches et plugins.",
  csv: "nom,age,ville,score\nAlice,28,Paris,95\nBob,34,Lyon,82\nCharlie,22,Marseille,78\nDiana,41,Nantes,91\nEve,29,Bordeaux,88",
  json: '{\n  "name": "AIZEN",\n  "version": "1.0.0",\n  "modules": ["models", "tasks", "analyzer", "permissions", "audit", "plugins"],\n  "config": {\n    "defaultModel": "mock",\n    "policy": "open"\n  }\n}',
  code: 'import { REGISTRY } from "./registry";\n\nclass Assistant {\n  async chat(prompt: string): Promise<ModelResponse> {\n    const model = await REGISTRY.instantiateModel("mock");\n    return model.generate(prompt);\n  }\n}\n\nexport const assistant = new Assistant();',
};

export function AnalyzeSection() {
  const [content, setContent] = useState("");
  const [filename, setFilename] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  async function analyze(text?: string, name?: string) {
    const c = text ?? content;
    if (!c.trim()) { toast.error("Contenu vide à analyser"); return; }
    setLoading(true); setResult(null);
    try {
      const r = await fetch("/api/analyze", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: c, filename: name ?? filename }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error ?? "Erreur");
      setResult(data); toast.success(`Analysé comme : ${data.type}`);
    } catch (e) { toast.error((e as Error).message); } finally { setLoading(false); }
  }
  function loadSample(key: keyof typeof SAMPLES) { setContent(SAMPLES[key]); setFilename(`sample.${key === "json" ? "json" : key === "csv" ? "csv" : key === "code" ? "ts" : "txt"}`); setResult(null); }
  async function handleFile(file: File) { const text = await file.text(); setContent(text.slice(0, 50000)); setFilename(file.name); analyze(text.slice(0, 50000), file.name); }
  return (
    <div className="space-y-4">
      <div><h2 className="text-2xl font-bold tracking-tight">Analyse de fichiers</h2><p className="text-sm text-muted-foreground mt-1">Détection automatique du type (texte, CSV, JSON, code, binaire), statistiques, structure, hash SHA-256.</p></div>
      <div onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={(e) => { e.preventDefault(); setDragOver(false); const file = e.dataTransfer.files?.[0]; if (file) void handleFile(file); }} className={cn("rounded-lg border-2 border-dashed p-4 text-center transition-colors", dragOver ? "border-primary bg-primary/5" : "border-border")}>
        <p className="text-sm text-muted-foreground">Glissez-déposez un fichier texte ici, ou coller le contenu ci-dessous.</p>
        <Input type="file" className="mt-2 max-w-xs mx-auto h-8 text-xs" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f); }} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-base">Contenu à analyser</CardTitle><CardDescription>Chargez un exemple ou collez votre propre contenu</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">{(Object.keys(SAMPLES) as (keyof typeof SAMPLES)[]).map((k) => (<Button key={k} variant="outline" size="sm" className="text-xs" onClick={() => loadSample(k)}>{k.toUpperCase()}</Button>))}</div>
            <div className="space-y-1.5"><Label htmlFor="filename" className="text-xs">Nom du fichier (optionnel)</Label><Input id="filename" value={filename} onChange={(e) => setFilename(e.target.value)} placeholder="ex: data.csv" className="font-mono text-xs h-8" /></div>
            <Textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Collez ici le contenu à analyser…" className="min-h-[280px] font-mono text-xs" />
            <Button onClick={() => analyze()} disabled={loading || !content.trim()} className="w-full">{loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}Analyser</Button>
          </CardContent>
        </Card>
        <Card className={result ? "ring-1 ring-primary/20" : ""}>
          <CardHeader className="pb-3"><CardTitle className="text-base">Résultat de l'analyse</CardTitle><CardDescription>{result ? "Structure, statistiques, signature" : "En attente d'analyse"}</CardDescription></CardHeader>
          <CardContent>
            {!result ? (
              <div className="h-[300px] flex flex-col items-center justify-center text-muted-foreground"><Search className="h-10 w-10 opacity-30 mb-2" /><p className="text-sm">Lancez une analyse pour voir le résultat.</p></div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3 flex-wrap">
                  {(() => { const Icon = TYPE_ICON[result.type] ?? FileText; return (<div className={cn("rounded-md px-3 py-1.5 flex items-center gap-2", TYPE_COLOR[result.type])}><Icon className="h-4 w-4" /><span className="font-mono text-sm font-medium">{result.type}</span></div>); })()}
                  <Badge variant="outline" className="font-mono text-[10px]">{result.size} octets</Badge>
                  <Badge variant="outline" className="font-mono text-[10px] gap-1"><Hash className="h-2.5 w-2.5" /> {result.hash}</Badge>
                </div>
                <div className="rounded-md bg-muted/40 p-3"><p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Résumé</p><p className="text-sm">{result.summary}</p></div>
                {Object.keys(result.details).length > 0 && (<div><p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Détails</p><pre className="text-[11px] font-mono whitespace-pre-wrap break-words rounded-md bg-muted p-3 max-h-72 overflow-auto">{JSON.stringify(result.details, null, 2)}</pre></div>)}
                <div className="text-[10px] text-muted-foreground font-mono">Chemin analysé : {result.path}</div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
