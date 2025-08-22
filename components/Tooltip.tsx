"use client";
import { useUI } from "@/lib/store";

export default function Tooltip() {
  const { hoveredId, nodesById } = useUI();
  const node = hoveredId ? nodesById[hoveredId] : undefined;
  if (!node) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl px-4 py-3 text-sm shadow-2xl animate-in fade-in-0 slide-in-from-bottom-2 duration-200">
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
        <div className="space-y-1">
          <div className="font-semibold text-white">{node.player}</div>
          <div className="flex items-center gap-2 text-xs text-white/70">
            <span className="px-2 py-1 rounded-full bg-white/10 border border-white/20">
              {node.tour}
            </span>
            <span className="px-2 py-1 rounded-full bg-white/10 border border-white/20">
              {node.surface}
            </span>
            <span className="px-2 py-1 rounded-full bg-white/10 border border-white/20">
              {node.year}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
