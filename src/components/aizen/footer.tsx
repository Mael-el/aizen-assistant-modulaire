"use client";
export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-background/60 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
        <div className="flex items-center gap-2"><span className="font-mono">AIZEN</span><span>·</span><span>Assistant intelligent modulaire</span></div>
        <div className="flex items-center gap-3"><span>Projet 03 · IA &amp; Automatisation</span><span>·</span><span className="font-mono">Next.js 16 · TypeScript · Prisma</span></div>
      </div>
    </footer>
  );
}
