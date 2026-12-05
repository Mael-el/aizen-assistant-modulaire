"use client";
import { Boxes } from "lucide-react";

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/30 aizen-glow" style={{ width: size, height: size }}>
        <Boxes className="h-1/2 w-1/2" />
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-bold text-base tracking-tight">AIZEN</span>
        <span className="text-[10px] text-muted-foreground font-mono">v1.0.0</span>
      </div>
    </div>
  );
}
