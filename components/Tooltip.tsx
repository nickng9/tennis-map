"use client";
import { useMemo } from "react";
import { useUI } from "@/lib/store";

export default function Tooltip() {
  const { hoveredId, nodesById, neighbors } = useUI();
  
  // Memoize tooltip data to prevent unnecessary recalculations
  const tooltipData = useMemo(() => {
    if (!hoveredId) return null;
    
    const node = nodesById[hoveredId];
    if (!node) return null;
    
    // Get neighbor information for context
    const nodeNeighbors = neighbors[hoveredId] || [];
    const topNeighbors = nodeNeighbors.slice(0, 3);
    
    return { node, topNeighbors };
  }, [hoveredId, nodesById, neighbors]);

  if (!tooltipData) return null;

  const { node, topNeighbors } = tooltipData;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-xl px-6 py-4 text-sm shadow-2xl animate-in fade-in-0 slide-in-from-bottom-2 duration-200 max-w-md">
      <div className="space-y-4">
        {/* Player Header */}
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
          <div className="space-y-1">
            <div className="font-bold text-white text-lg">{node.player}</div>
            <div className="flex items-center gap-2 text-xs text-white/70">
              <span className="px-2 py-1 rounded-full bg-white/10 border border-white/20 font-medium">
                {node.tour}
              </span>
              <span className="px-2 py-1 rounded-full bg-white/10 border border-white/20 font-medium">
                {node.surface}
              </span>
              <span className="px-2 py-1 rounded-full bg-white/10 border border-white/20 font-medium">
                {node.year}
              </span>
            </div>
          </div>
        </div>

        {/* Season Context */}
        <div className="space-y-2">
          <div className="text-xs font-medium text-white/60 uppercase tracking-wide">Season Context</div>
          <div className="text-sm text-white/80">
            <div className="flex justify-between">
              <span>Tour:</span>
              <span className="font-medium">{node.tour}</span>
            </div>
            <div className="flex justify-between">
              <span>Surface:</span>
              <span className="font-medium">{node.surface}</span>
            </div>
            <div className="flex justify-between">
              <span>Year:</span>
              <span className="font-medium">{node.year}</span>
            </div>
          </div>
        </div>

        {/* Similar Players */}
        {topNeighbors.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-medium text-white/60 uppercase tracking-wide">Most Similar Players</div>
            <div className="space-y-1">
              {topNeighbors.map((neighbor: { id: string; sim: number }, index: number) => {
                const neighborNode = nodesById[neighbor.id];
                if (!neighborNode) return null;
                
                return (
                  <div key={neighbor.id} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-white/40">#{index + 1}</span>
                      <span className="text-white/80 font-medium">{neighborNode.player}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-white/60 text-xs">
                        {neighborNode.tour} • {neighborNode.surface} • {neighborNode.year}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-xs font-medium">
                        {(neighbor.sim * 100).toFixed(0)}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Hover Indicator */}
        <div className="flex items-center gap-2 text-xs text-white/50">
          <div className="w-2 h-2 bg-white/40 rounded-full"></div>
          <span>Hovering • Click to select</span>
        </div>
      </div>
    </div>
  );
}
