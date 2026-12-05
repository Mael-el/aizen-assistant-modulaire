"use client";
import { useState } from "react";
import { Header } from "@/components/aizen/header";
import { Footer } from "@/components/aizen/footer";
import { Sidebar, NAV_ITEMS, type SectionId } from "@/components/aizen/sidebar";
import { DashboardSection } from "@/components/aizen/sections/dashboard";
import { ChatSection } from "@/components/aizen/sections/chat";
import { TasksSection } from "@/components/aizen/sections/tasks";
import { AnalyzeSection } from "@/components/aizen/sections/analyze";
import { PermissionsSection } from "@/components/aizen/sections/permissions";
import { AuditSection } from "@/components/aizen/sections/audit";
import { PluginsSection } from "@/components/aizen/sections/plugins";
import { ArchitectureSection } from "@/components/aizen/sections/architecture";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export default function Home() {
  const [section, setSection] = useState<SectionId>("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const current = NAV_ITEMS.find((n) => n.id === section);
  function navigate(id: SectionId) { setSection(id); setMobileOpen(false); if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" }); }
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <div className="lg:hidden border-b border-border bg-background/80 backdrop-blur-md px-4 py-2 flex items-center gap-3">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild><Button variant="outline" size="icon" className="h-9 w-9"><Menu className="h-4 w-4" /><span className="sr-only">Menu</span></Button></SheetTrigger>
          <SheetContent side="left" className="w-72 p-0"><div className="h-16 border-b border-border flex items-center px-4"><span className="font-bold text-sm">Navigation</span></div><Sidebar active={section} onSelect={navigate} /></SheetContent>
        </Sheet>
        <div className="flex flex-col leading-tight"><span className="text-sm font-medium">{current?.label}</span><span className="text-[10px] text-muted-foreground">{current?.description}</span></div>
      </div>
      <div className="flex flex-1 mx-auto max-w-7xl w-full">
        <aside className="hidden lg:block w-72 border-r border-border bg-sidebar/30 min-h-[calc(100vh-4rem)] sticky top-16 self-start">
          <div className="h-16 border-b border-border flex items-center px-4"><span className="font-bold text-sm">Navigation</span></div>
          <Sidebar active={section} onSelect={navigate} />
        </aside>
        <main className="flex-1 min-w-0 px-4 sm:px-6 py-6">
          <div className="mb-4 hidden lg:flex items-center gap-2 text-xs text-muted-foreground"><span>AIZEN</span><span>/</span><span className="text-foreground font-medium">{current?.label}</span></div>
          <div className="space-y-6">
            {section === "dashboard" && <DashboardSection onNavigate={navigate} />}
            {section === "chat" && <ChatSection />}
            {section === "tasks" && <TasksSection />}
            {section === "analyze" && <AnalyzeSection />}
            {section === "permissions" && <PermissionsSection />}
            {section === "audit" && <AuditSection />}
            {section === "plugins" && <PluginsSection />}
            {section === "architecture" && <ArchitectureSection />}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}
