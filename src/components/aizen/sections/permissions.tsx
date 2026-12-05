"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ShieldCheck, ShieldX, Plus, Trash2, Lock, Check, X } from "lucide-react";
import { toast } from "sonner";

interface Permission { action: string; policy: string; source: string; updatedAt: string; }
const SUGGESTED = ["task.env_info","task.dangerous","task.delete","task.network","chat.zai","plugin.toggle"];

export function PermissionsSection() {
  const [perms, setPerms] = useState<Permission[]>([]);
  const [newAction, setNewAction] = useState("");
  const [newPolicy, setNewPolicy] = useState<"allow" | "deny">("allow");
  const [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true);
    try { const r = await fetch("/api/permissions"); const d = await r.json(); setPerms(d.permissions ?? []); } catch { toast.error("Impossible de charger les permissions"); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function add(action: string, policy: "allow" | "deny") {
    if (!action.trim()) { toast.error("Action requise"); return; }
    try { const r = await fetch("/api/permissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, policy }) }); if (!r.ok) throw new Error("Erreur"); toast.success(`Permission ${policy === "allow" ? "autorisée" : "refusée"}: ${action}`); setNewAction(""); load(); } catch (e) { toast.error((e as Error).message); }
  }
  async function remove(action: string) {
    try { const r = await fetch(`/api/permissions/${encodeURIComponent(action)}`, { method: "DELETE" }); if (!r.ok) throw new Error("Erreur"); toast.success(`Permission supprimée: ${action}`); load(); } catch (e) { toast.error((e as Error).message); }
  }
  return (
    <div className="space-y-4">
      <div><h2 className="text-2xl font-bold tracking-tight">Permissions</h2><p className="text-sm text-muted-foreground mt-1">Whitelist explicite. Politique par défaut : <span className="font-mono">open</span> — tout est autorisé sauf si explicitement refusé. Passez en <span className="font-mono">strict</span> pour n'autoriser que la whitelist.</p></div>
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Ajouter une règle</CardTitle><CardDescription>Actions au format hiérarchique : <span className="font-mono">task.&lt;name&gt;</span>, <span className="font-mono">chat.&lt;model&gt;</span>, <span className="font-mono">plugin.&lt;op&gt;</span></CardDescription></CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-2 items-end">
            <div className="flex-1 w-full space-y-1.5"><Label htmlFor="action" className="text-xs">Action</Label><Input id="action" value={newAction} onChange={(e) => setNewAction(e.target.value)} placeholder="ex: task.env_info" className="font-mono text-xs h-9" onKeyDown={(e) => { if (e.key === "Enter") add(newAction, newPolicy); }} /></div>
            <div className="flex gap-1"><Button size="sm" variant={newPolicy === "allow" ? "default" : "outline"} onClick={() => setNewPolicy("allow")} className="h-9"><Check className="h-3.5 w-3.5 mr-1" /> Allow</Button><Button size="sm" variant={newPolicy === "deny" ? "destructive" : "outline"} onClick={() => setNewPolicy("deny")} className="h-9"><X className="h-3.5 w-3.5 mr-1" /> Deny</Button></div>
            <Button size="sm" onClick={() => add(newAction, newPolicy)} className="h-9"><Plus className="h-3.5 w-3.5 mr-1" /> Ajouter</Button>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5"><span className="text-[10px] text-muted-foreground mr-1">Suggestions:</span>{SUGGESTED.filter((s) => !perms.find((p) => p.action === s)).map((s) => (<button key={s} onClick={() => add(s, "allow")} className="text-[10px] font-mono px-2 py-0.5 rounded border border-border hover:bg-muted transition-colors">+ {s}</button>))}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base flex items-center justify-between"><span>Whitelist ({perms.length})</span>{loading && <span className="text-xs text-muted-foreground font-normal">chargement…</span>}</CardTitle></CardHeader>
        <CardContent className="p-0">
          {perms.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground"><Lock className="h-8 w-8 mx-auto opacity-30 mb-2" /><p className="text-sm">Aucune permission dans la whitelist.</p><p className="text-xs mt-1">La politique <span className="font-mono">open</span> autorise tout par défaut.</p></div>
          ) : (
            <ScrollArea className="h-[400px]"><div className="px-4 pb-4 space-y-1">{perms.map((p) => (
              <div key={p.action} className="flex items-center gap-3 rounded-md border border-border p-3 hover:bg-muted/30 transition-colors">
                {p.policy === "allow" ? <ShieldCheck className="h-4 w-4 text-primary shrink-0" /> : <ShieldX className="h-4 w-4 text-destructive shrink-0" />}
                <span className="font-mono text-sm flex-1 truncate">{p.action}</span>
                <Badge variant={p.policy === "allow" ? "default" : "destructive"} className="text-[10px]">{p.policy}</Badge>
                <Badge variant="outline" className="text-[10px]">{p.source}</Badge>
                <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => remove(p.action)} aria-label={`Supprimer ${p.action}`}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            ))}</div></ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
