"use client";
import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Send, Cpu, Clock, Hash, Trash2, User, Bot, Zap } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ModelInfo { name: string; displayName: string; description: string; provider: string; online: boolean; capabilities: string[]; }
interface ChatMsg { role: "user" | "assistant"; content: string; model?: string; tokensIn?: number; tokensOut?: number; elapsedMs?: number; ts: number; }

const PRESETS = ["Bonjour AIZEN, présente-toi.","Explique-moi l'architecture modulaire d'AIZEN.","Comment fonctionne le journal d'audit chaîné par SHA-256 ?","Quelles tâches automatisées peux-tu exécuter ?"];

export function ChatSection() {
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [selectedModel, setSelectedModel] = useState<string>("mock");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    fetch("/api/models").then((r) => r.json()).then((d) => {
      setModels(d.models ?? []);
      if (d.models?.length > 0 && !d.models.find((m: ModelInfo) => m.name === selectedModel)) setSelectedModel(d.models[0].name);
    }).catch(() => toast.error("Impossible de charger les modèles"));
  }, [selectedModel]);
  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages]);
  async function send(text?: string) {
    const prompt = (text ?? input).trim();
    if (!prompt || loading) return;
    setMessages((m) => [...m, { role: "user", content: prompt, ts: Date.now() }]);
    setInput("");
    setLoading(true);
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt, model: selectedModel }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error ?? "Erreur");
      setMessages((m) => [...m, { role: "assistant", content: data.text, model: data.model, tokensIn: data.tokensIn, tokensOut: data.tokensOut, elapsedMs: data.elapsedMs, ts: Date.now() }]);
    } catch (e) {
      toast.error((e as Error).message);
      setMessages((m) => [...m, { role: "assistant", content: `[Erreur] ${(e as Error).message}`, ts: Date.now() }]);
    } finally { setLoading(false); }
  }
  function clearChat() { setMessages([]); toast.success("Conversation effacée"); }
  const selected = models.find((m) => m.name === selectedModel);
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div><h2 className="text-2xl font-bold tracking-tight">Conversation</h2><p className="text-sm text-muted-foreground mt-1">Chat multi-modèles. Sélectionnez un modèle IA, puis discutez. Chaque échange est journalisé et audité.</p></div>
        <Button variant="outline" size="sm" onClick={clearChat} disabled={messages.length === 0}><Trash2 className="h-3.5 w-3.5 mr-1.5" /> Effacer</Button>
      </div>
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base flex items-center gap-2"><Cpu className="h-4 w-4" /> Modèle IA actif</CardTitle></CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <Select value={selectedModel} onValueChange={setSelectedModel}><SelectTrigger className="w-full sm:w-72"><SelectValue placeholder="Choisir un modèle" /></SelectTrigger><SelectContent>{models.map((m) => (<SelectItem key={m.name} value={m.name}><span className="flex items-center gap-2"><span className={cn("h-1.5 w-1.5 rounded-full", m.online ? "bg-primary" : "bg-muted-foreground")} />{m.displayName}</span></SelectItem>))}</SelectContent></Select>
          {selected && (<div className="flex flex-wrap gap-1.5 flex-1"><Badge variant="outline" className="font-mono text-[10px]">{selected.provider}</Badge>{selected.capabilities.slice(0, 4).map((c) => (<Badge key={c} variant="secondary" className="text-[10px]">{c}</Badge>))}</div>)}
        </CardContent>
      </Card>
      <Card className="flex flex-col h-[420px]">
        <CardHeader className="pb-2"><CardDescription className="flex items-center justify-between"><span>{messages.length} message(s)</span>{loading && <span className="text-primary">Génération en cours…</span>}</CardDescription></CardHeader>
        <CardContent ref={scrollRef} className="flex-1 overflow-y-auto space-y-3 pb-2">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center gap-3 text-center text-muted-foreground"><Bot className="h-10 w-10 opacity-40" /><p className="text-sm">Démarrez une conversation avec AIZEN.</p><div className="flex flex-wrap gap-2 justify-center max-w-md">{PRESETS.map((p) => (<Button key={p} variant="outline" size="sm" className="text-xs h-auto py-1.5" onClick={() => send(p)}>{p}</Button>))}</div></div>
          ) : (
            messages.map((m, i) => (
              <div key={i} className={cn("flex gap-3", m.role === "user" ? "justify-end" : "justify-start")}>
                {m.role === "assistant" && (<div className="h-8 w-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0 ring-1 ring-primary/30"><Bot className="h-4 w-4" /></div>)}
                <div className={cn("max-w-[80%] rounded-lg px-3 py-2", m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground")}>
                  <p className="text-sm whitespace-pre-wrap break-words">{m.content}</p>
                  {m.role === "assistant" && m.model && (<div className="mt-2 pt-2 border-t border-border/40 flex flex-wrap gap-2 text-[10px] font-mono opacity-70"><span className="flex items-center gap-1"><Cpu className="h-2.5 w-2.5" /> {m.model}</span>{m.tokensOut !== undefined && (<span className="flex items-center gap-1"><Hash className="h-2.5 w-2.5" /> {m.tokensIn}/{m.tokensOut} tok</span>)}{m.elapsedMs !== undefined && (<span className="flex items-center gap-1"><Clock className="h-2.5 w-2.5" /> {m.elapsedMs}ms</span>)}</div>)}
                </div>
                {m.role === "user" && (<div className="h-8 w-8 rounded-md bg-secondary text-secondary-foreground flex items-center justify-center shrink-0"><User className="h-4 w-4" /></div>)}
              </div>
            ))
          )}
        </CardContent>
      </Card>
      <Card><CardContent className="pt-4"><div className="flex gap-2 items-end"><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Saisissez votre message… (Entrée pour envoyer, Shift+Entrée pour nouvelle ligne)" className="min-h-[60px] max-h-[200px] resize-none" onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} /><Button onClick={() => send()} disabled={loading || !input.trim()} size="icon" className="h-[60px]">{loading ? <Zap className="h-4 w-4 animate-pulse" /> : <Send className="h-4 w-4" />}</Button></div></CardContent></Card>
    </div>
  );
}
