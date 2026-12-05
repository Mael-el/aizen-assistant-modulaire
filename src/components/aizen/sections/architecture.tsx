"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowDown, ArrowRight, Boxes, ScrollText, Puzzle, BookOpen, Layers } from "lucide-react";

const LAYERS = [
  { title: "Interfaces", subtitle: "CLI · API REST", color: "from-emerald-500/15 to-emerald-500/5 border-emerald-500/30", items: [{label:"CLI",desc:"aizen chat, aizen task, aizen repl"},{label:"API REST",desc:"GET/POST /api/chat, /api/tasks, /api/analyze…"},{label:"Web UI",desc:"Dashboard Next.js — cette interface"}] },
  { title: "Orchestrateur", subtitle: "Assistant", color: "from-amber-500/15 to-amber-500/5 border-amber-500/30", items: [{label:"Assistant",desc:"Point d'entrée unique. Assemble tous les sous-systèmes."}] },
  { title: "Briques modulaires", subtitle: "6 sous-systèmes", color: "from-purple-500/15 to-purple-500/5 border-purple-500/30", items: [{label:"Models",desc:"Mock (hors-ligne) + ZAI (GLM). Adaptateurs base."},{label:"Tasks",desc:"8 builtin: summarize, translate, classify, csv_stats, hash, env_info, …"},{label:"Analyzer",desc:"Détection auto: text, csv, json, code, binary. Hash SHA-256."},{label:"Permissions",desc:"open/ask/strict. Whitelist persistée."},{label:"Audit",desc:"Journal JSONL chaîné SHA-256. Intégrité vérifiable."},{label:"Plugins",desc:"Découverte automatique. Registre dynamique."}] },
  { title: "Persistance", subtitle: "Prisma + SQLite", color: "from-teal-500/15 to-teal-500/5 border-teal-500/30", items: [{label:"AuditLog",desc:"Journal chaîné, hash + prevHash"},{label:"ChatMessage",desc:"Historique des conversations"},{label:"TaskRun",desc:"Exécutions de tâches"},{label:"Permission",desc:"Whitelist allow/deny"},{label:"Plugin",desc:"Registre persistant"}] },
];
const FLOW = [{from:"Utilisateur",to:"CLI / API"},{from:"CLI / API",to:"Assistant"},{from:"Assistant",to:"Registry"},{from:"Registry",to:"Models/Tasks/Plugins"},{from:"Sous-systèmes",to:"Audit (SHA-256)"}];
const PRINCIPLES = [{title:"Registre central",desc:"Une seule source de vérité pour modèles, tâches et plugins. Pas de duplication.",icon:BookOpen},{title:"Dégradation gracieuse",desc:"Si le modèle ZAI échoue, bascule sur Mock. Aucune clé API requise pour démarrer.",icon:Layers},{title:"Audit infalsifiable",desc:"Chaque entrée dépend du hash de la précédente. Modifier une entrée casse toute la chaîne.",icon:ScrollText},{title:"Extensibilité par plugins",desc:"Un plugin enregistre modèles et/ou tâches au démarrage. Aucune modification du cœur.",icon:Puzzle}];

export function ArchitectureSection() {
  return (
    <div className="space-y-6">
      <div><h2 className="text-2xl font-bold tracking-tight">Architecture</h2><p className="text-sm text-muted-foreground mt-1">Vue d'ensemble du système modulaire d'AIZEN — interfaces, orchestrateur, briques, persistance.</p></div>
      <div className="space-y-3">{LAYERS.map((layer, i) => (
        <div key={layer.title}>
          <Card className={`bg-gradient-to-br ${layer.color}`}>
            <CardHeader className="pb-2"><div className="flex items-center justify-between"><CardTitle className="text-base flex items-center gap-2"><Boxes className="h-4 w-4" />{layer.title}</CardTitle><Badge variant="outline" className="text-[10px]">{layer.subtitle}</Badge></div></CardHeader>
            <CardContent><div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">{layer.items.map((item) => (<div key={item.label} className="rounded-md bg-background/60 backdrop-blur-sm p-2.5"><div className="font-mono text-xs font-medium">{item.label}</div><div className="text-[10px] text-muted-foreground mt-0.5">{item.desc}</div></div>))}</div></CardContent>
          </Card>
          {i < LAYERS.length - 1 && <div className="flex justify-center my-1"><ArrowDown className="h-4 w-4 text-muted-foreground" /></div>}
        </div>
      ))}</div>
      <Card>
        <CardHeader><CardTitle className="text-base">Flux d'une requête</CardTitle><CardDescription>De l'utilisateur à l'audit, en 5 étapes</CardDescription></CardHeader>
        <CardContent><div className="flex flex-wrap items-center gap-2 text-xs">{FLOW.map((step, i) => (<div key={i} className="flex items-center gap-2"><div className="rounded-md border border-border bg-muted/40 px-3 py-1.5"><span className="font-mono">{step.from}</span></div><ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />{i === FLOW.length - 1 ? <div className="rounded-md border border-primary/30 bg-primary/10 px-3 py-1.5"><span className="font-mono text-primary">{step.to}</span></div> : <div className="rounded-md border border-border bg-muted/40 px-3 py-1.5"><span className="font-mono">{step.to}</span></div>}</div>))}</div></CardContent>
      </Card>
      <div><h3 className="text-base font-semibold mb-3">Principes de conception</h3><div className="grid grid-cols-1 md:grid-cols-2 gap-3">{PRINCIPLES.map((p) => { const Icon = p.icon; return (<Card key={p.title}><CardContent className="pt-5"><div className="flex items-start gap-3"><div className="h-8 w-8 rounded-md bg-primary/10 text-primary flex items-center justify-center ring-1 ring-primary/30 shrink-0"><Icon className="h-4 w-4" /></div><div><p className="font-medium text-sm">{p.title}</p><p className="text-xs text-muted-foreground mt-1">{p.desc}</p></div></div></CardContent></Card>); })}</div></div>
      <Card>
        <CardHeader><CardTitle className="text-base">Stack technique</CardTitle><CardDescription>Choix technologiques justifiés</CardDescription></CardHeader>
        <CardContent><div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs">{[{tech:"Next.js 16",reason:"App Router, RSC, API routes"},{tech:"TypeScript 5",reason:"Typage strict, sûreté"},{tech:"Prisma + SQLite",reason:"Persistance typée, migrations"},{tech:"Tailwind CSS 4",reason:"Style utility-first"},{tech:"shadcn/ui",reason:"Composants Radix accessibles"},{tech:"z-ai-web-dev-sdk",reason:"Modèle IA GLM (backend)"},{tech:"TanStack Query",reason:"Cache & sync server state"},{tech:"Zustand",reason:"State client léger"},{tech:"crypto (Node)",reason:"SHA-256 chaîné natif"}].map((s) => (<div key={s.tech} className="rounded-md border border-border p-2.5"><div className="font-mono font-medium">{s.tech}</div><div className="text-[10px] text-muted-foreground mt-0.5">{s.reason}</div></div>))}</div></CardContent>
      </Card>
    </div>
  );
}
