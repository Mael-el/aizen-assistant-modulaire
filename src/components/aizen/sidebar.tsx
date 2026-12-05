"use client";
import { cn } from "@/lib/utils";
import { LayoutDashboard, MessageSquare, Workflow, FileSearch, ShieldCheck, ScrollText, Puzzle, Network } from "lucide-react";

export type SectionId = "dashboard" | "chat" | "tasks" | "analyze" | "permissions" | "audit" | "plugins" | "architecture";

interface NavItem { id: SectionId; label: string; icon: React.ComponentType<{ className?: string }>; description: string; }

export const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Vue d'ensemble", icon: LayoutDashboard, description: "Statistiques et état global" },
  { id: "chat", label: "Conversation", icon: MessageSquare, description: "Chat multi-modèles IA" },
  { id: "tasks", label: "Tâches", icon: Workflow, description: "Exécution automatisée" },
  { id: "analyze", label: "Analyse", icon: FileSearch, description: "Fichiers et données" },
  { id: "permissions", label: "Permissions", icon: ShieldCheck, description: "Whitelist et politiques" },
  { id: "audit", label: "Audit", icon: ScrollText, description: "Journal chaîné SHA-256" },
  { id: "plugins", label: "Plugins", icon: Puzzle, description: "Registre modulaire" },
  { id: "architecture", label: "Architecture", icon: Network, description: "Vue système" },
];

export function Sidebar({ active, onSelect }: { active: SectionId; onSelect: (id: SectionId) => void }) {
  return (
    <nav aria-label="Sections" className="flex flex-col gap-1 p-3">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.id;
        return (
          <button key={item.id} onClick={() => onSelect(item.id)} aria-current={isActive ? "page" : undefined} className={cn("group flex items-center gap-3 rounded-md px-3 py-2.5 text-left transition-all hover:bg-accent hover:text-accent-foreground", isActive && "bg-primary/10 text-primary ring-1 ring-primary/30", !isActive && "text-muted-foreground")}>
            <Icon className={cn("h-4 w-4 shrink-0", isActive && "text-primary")} />
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-medium">{item.label}</span>
              <span className="text-[10px] opacity-70 group-hover:opacity-100">{item.description}</span>
            </span>
          </button>
        );
      })}
    </nav>
  );
}
