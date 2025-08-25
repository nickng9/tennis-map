"use client";

import { useMemo, useState, useCallback } from "react";
import { useData } from "@/lib/useData";
import { useUI } from "@/lib/store";
import Controls from "@/components/Controls";
import ScatterCanvas from "@/components/ScatterCanvas";
import SidePanel from "@/components/SidePanel";
import Tooltip from "@/components/Tooltip";
import { colorForNode } from "@/lib/color";
import type { PlayerNode } from "@/types/data";

export default function Home() {
  const { nodes, neighbors, ready } = useData();
  const { filters, setHovered, setSelected, selectedId } = useUI();

  // Memoize filtered nodes to prevent unnecessary recalculations
  const filtered: PlayerNode[] = useMemo(() => {
    if (!nodes.length) return [];
    
    return nodes.filter((n) =>
      (filters.tour === "ALL" || n.tour === filters.tour) &&
      (filters.surface === "All" || n.surface === filters.surface) &&
      (filters.year === "All" || n.year === filters.year) &&
      (filters.query.trim() === "" || n.player.toLowerCase().includes(filters.query.toLowerCase()))
    );
  }, [nodes, filters.tour, filters.surface, filters.year, filters.query]);

  // Memoize nodesByIdAll to prevent object recreation
  const nodesByIdAll = useMemo(() => {
    return Object.fromEntries(nodes.map(n => [n.id, n]));
  }, [nodes]);

  // Memoize canvas size
  const [canvasSize] = useState({ w: 1100, h: 680 });

  // Memoize color function to prevent recreation
  const colorFunction = useCallback((n: PlayerNode) => colorForNode(n, filters.colorBy), [filters.colorBy]);

  // Memoize handlers to prevent unnecessary re-renders
  const handleHover = useCallback((id?: string) => setHovered(id), [setHovered]);
  const handleSelect = useCallback((id?: string) => setSelected(id), [setSelected]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.02%22%3E%3Ccircle%20cx%3D%2230%22%20cy%3D%2230%22%20r%3D%221%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-30"></div>
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/40"></div>
      
      <main className="relative mx-auto max-w-7xl px-6 py-12 space-y-8 z-10">
        {/* Header */}
        <header className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-sm">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-xs text-white/60 font-medium">Live Data</span>
          </div>
          
          <div className="space-y-3">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent tracking-tight">
              Tennis Similarity Map
            </h1>
            <p className="text-lg text-white/70 max-w-2xl mx-auto leading-relaxed">
              Explore stylistic neighbors by season, tour, and surface with advanced analytics and interactive visualizations.
            </p>
          </div>
          
          <div className="flex items-center justify-center gap-3">
            <span className="text-sm text-white/50">Version</span>
            <span className="px-3 py-1 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 text-blue-300 text-sm font-medium">
              v0.3
            </span>
          </div>
        </header>

        {/* Controls */}
        <div className="card p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-white/90 mb-2">Filters & Controls</h2>
            <p className="text-sm text-white/60">Customize your tennis data exploration</p>
          </div>
          <Controls />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 items-start">
          {/* Canvas */}
          <div className="xl:col-span-3">
            <div className="card p-4">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white/90">Player Similarity Visualization</h3>
                <div className="flex items-center gap-2 text-sm text-white/60">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  {ready ? 'Ready' : 'Loading...'}
                </div>
              </div>
              <ScatterCanvas
                nodes={filtered}
                nodesByIdAll={nodesByIdAll}
                neighbors={neighbors}
                width={canvasSize.w}
                height={canvasSize.h}
                colorOf={colorFunction}
                onHover={handleHover}
                onSelect={handleSelect}
                highlightId={selectedId}
                ready={ready}
                colorBy={filters.colorBy}
              />
            </div>
          </div>
          
          {/* Side Panel */}
          <div className="xl:col-span-1">
            <SidePanel />
          </div>
        </div>

        {/* Tooltip */}
        <Tooltip />
        
        {/* Footer */}
        <footer className="text-center space-y-4 pt-8 border-t border-white/10">
          <div className="flex items-center justify-center gap-6 text-sm text-white/50">
            <span>Data: Match Charting Project</span>
            <span>•</span>
            <span>Embeddings: PCA→UMAP</span>
            <span>•</span>
            <span>Neighbors: cosine kNN on PCA</span>
          </div>
          <div className="text-xs text-white/40">
            Built with Next.js, Tailwind CSS, and D3.js
          </div>
        </footer>
      </main>
    </div>
  );
}
