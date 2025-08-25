"use client";
import { useEffect, useMemo, useRef, useCallback } from "react";
import type { PlayerNode, NeighborMap } from "@/types/data";
import { legendStops } from "@/lib/color";

type Props = {
  nodes: PlayerNode[];
  nodesByIdAll: Record<string, PlayerNode>;
  neighbors: NeighborMap;
  width: number;
  height: number;
  colorOf: (n: PlayerNode) => string;
  onHover: (id?: string) => void;
  onSelect: (id?: string) => void;
  highlightId?: string;
  ready: boolean;
  colorBy?: string; // for legend
};

export default function ScatterCanvas({
  nodes, nodesByIdAll, neighbors, width, height, colorOf,
  onHover, onSelect, highlightId, ready, colorBy="tour"
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const hoveredRef = useRef<string | undefined>(undefined);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  
  // Simplified physics state
  const physicsRef = useRef<{
    positions: Map<string, { x: number; y: number; vx: number; vy: number }>;
    mousePos: { x: number; y: number } | null;
    initialized: boolean;
  }>({
    positions: new Map(),
    mousePos: null,
    initialized: false
  });

  const extent = useMemo(() => {
    if (!nodes.length) return { x: [-1, 1], y: [-1, 1] };
    const xs = nodes.map(d => d.x), ys = nodes.map(d => d.y);
    const xmin = Math.min(...xs), xmax = Math.max(...xs);
    const ymin = Math.min(...ys), ymax = Math.max(...ys);
    const pad = 0.06, dx = xmax - xmin || 1, dy = ymax - ymin || 1;
    return { x:[xmin-dx*pad,xmax+dx*pad], y:[ymin-dy*pad,ymax+dy*pad] };
  }, [nodes]);

  const project = useCallback((d:{x:number;y:number}) => {
    const [xmin,xmax] = extent.x, [ymin,ymax] = extent.y;
    const px = (d.x - xmin) / (xmax - xmin || 1) * width;
    const py = height - (d.y - ymin) / (ymax - ymin || 1) * height;
    return [px, py] as const;
  }, [extent, width, height]);

  // Initialize physics positions
  useEffect(() => {
    if (!nodes.length || physicsRef.current.initialized) return;
    
    const positions = new Map();
    for (const node of nodes) {
      const [x, y] = project(node);
      positions.set(node.id, { x, y, vx: 0, vy: 0 });
    }
    physicsRef.current.positions = positions;
    physicsRef.current.initialized = true;
    physicsRef.current.mousePos = null; // Reset mouse position when nodes change
    

  }, [nodes, project]);

  // Memoize legend data to avoid recalculation
  const legendData = useMemo(() => legendStops(colorBy), [colorBy]);

  // Separate legend drawing function
  const drawLegend = useCallback((ctx: CanvasRenderingContext2D, legendData: any, width: number) => {
    const { stops, labelLeft, labelRight } = legendData;
    const w = 150, h = 8, x = width - w - 16, y = 16;
    
    // Background
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x-8, y-8, w+16, h+20, 8);
    ctx.fill();
    ctx.stroke();
    
    // Gradient bar
    const grd = ctx.createLinearGradient(x, y, x + w, y);
    for (const [t, col] of stops) grd.addColorStop(t, col);
    ctx.fillStyle = grd;
    ctx.fillRect(x, y, w, h);
    
    // Labels
    ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillText(labelLeft, x, y + h + 14);
    const tw = ctx.measureText(labelRight).width;
    ctx.fillText(labelRight, x + w - tw, y + h + 14);
  }, []);

  // Optimized render function
  const render = useCallback((currentTime: number) => {
    const cvs = ref.current;
    if (!cvs) return;
    
    const ctx = cvs.getContext("2d");
    if (!ctx) return;
    


    // Calculate delta time
    const deltaTime = currentTime - lastTimeRef.current;
    lastTimeRef.current = currentTime;
    
    // Cap delta time to prevent large jumps
    const dt = Math.min(deltaTime, 50);

    // Update physics
    const { positions, mousePos } = physicsRef.current;
    if (mousePos && positions.size > 0) {
      const repulsionRadius = 120;
      const repulsionStrength = 0.8;
      const springStrength = 0.15;
      const damping = 0.85;

      for (const [id, pos] of Array.from(positions.entries())) {
        const node = nodesByIdAll[id];
        if (!node) continue;
        
        const [originalX, originalY] = project(node);
        
        // Apply repulsion from mouse cursor
        const dx = pos.x - mousePos.x;
        const dy = pos.y - mousePos.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < repulsionRadius && distance > 0) {
          const force = (1 - distance / repulsionRadius) * repulsionStrength;
          pos.vx += (dx / distance) * force;
          pos.vy += (dy / distance) * force;
        }
        
        // Spring back to original position
        const springDx = originalX - pos.x;
        const springDy = originalY - pos.y;
        pos.vx += springDx * springStrength;
        pos.vy += springDy * springStrength;
        
        // Update position
        pos.x += pos.vx * dt * 0.1;
        pos.y += pos.vy * dt * 0.1;
        
        // Constrain nodes to canvas bounds with proper margins
        const margin = 20;
        pos.x = Math.max(margin, Math.min(width - margin, pos.x));
        pos.y = Math.max(margin, Math.min(height - margin, pos.y));
        
        // Apply damping
        pos.vx *= damping;
        pos.vy *= damping;
      }
    }

    // Clear canvas completely
    ctx.clearRect(0, 0, width, height);

    // Draw network connections (very subtle)
    if (positions.size > 0) {
      ctx.lineWidth = 0.3;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
      ctx.lineCap = "round";
      
      // Only draw connections for visible nodes to improve performance
      for (const node of nodes) {
        const pos = positions.get(node.id);
        if (!pos) continue;
        
        const nodeNeighbors = neighbors[node.id] || [];
        
        // Limit connections for performance
        for (const neighbor of nodeNeighbors.slice(0, 2)) {
          const neighborNode = nodesByIdAll[neighbor.id];
          if (neighborNode) {
            const neighborPos = positions.get(neighbor.id);
            if (!neighborPos) continue;
            
            ctx.beginPath();
            ctx.moveTo(pos.x, pos.y);
            ctx.lineTo(neighborPos.x, neighborPos.y);
            ctx.stroke();
          }
        }
      }
    }

    // Draw nodes
    for (const n of nodes) {
      const pos = physicsRef.current.positions.get(n.id);
      if (!pos) continue;
      

      
      const isHovered = hoveredRef.current === n.id;
      const isSelected = highlightId === n.id;
      
      // Node size varies based on state
      let radius = 3;
      if (isHovered) radius = 5;
      if (isSelected) radius = 7;
      
      // Draw node
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      
      // Different colors for different states
      if (isHovered) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
        ctx.shadowColor = "rgba(255, 255, 255, 0.8)";
        ctx.shadowBlur = 8;
      } else if (isSelected) {
        ctx.fillStyle = "rgba(59, 130, 246, 0.9)";
        ctx.shadowColor = "rgba(59, 130, 246, 0.8)";
        ctx.shadowBlur = 12;
      } else {
        ctx.fillStyle = colorOf(n);
        ctx.shadowColor = colorOf(n);
        ctx.shadowBlur = 3;
      }
      
      ctx.fill();
      ctx.shadowBlur = 0;
      
      // Draw hover ring for hovered nodes
      if (isHovered) {
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius + 2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Draw selection effects
    if (highlightId) {
      const sel = nodesByIdAll[highlightId];
      if (sel) {
        const selPos = physicsRef.current.positions.get(highlightId);
        if (selPos) {
          const ns = neighbors[highlightId] || [];

          // Draw connection lines to neighbors
          ctx.lineWidth = 2;
          ctx.strokeStyle = "rgba(59, 130, 246, 0.6)";
          ctx.lineCap = "round";
          
          for (const nb of ns.slice(0, 3)) {
            const to = nodesByIdAll[nb.id];
            if (!to) continue;
            const toPos = physicsRef.current.positions.get(nb.id);
            if (!toPos) continue;
            
            ctx.beginPath();
            ctx.moveTo(selPos.x, selPos.y);
            ctx.lineTo(toPos.x, toPos.y);
            ctx.stroke();
          }

          // Draw selection pulse
          const pulseRadius = 8 + Math.sin(currentTime * 0.005) * 2;
          ctx.beginPath();
          ctx.arc(selPos.x, selPos.y, pulseRadius, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(59, 130, 246, 0.8)";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }

    // Draw legend
    drawLegend(ctx, legendData, width);

    // Continue animation loop
    rafRef.current = requestAnimationFrame(render);
  }, [nodes, nodesByIdAll, neighbors, highlightId, width, height, project, colorOf, legendData, drawLegend]);

  // Start animation loop
  useEffect(() => {
    if (!ready) return;
    
    // Set up canvas dimensions and context
    const cvs = ref.current;
    if (!cvs) return;
    
    const ctx = cvs.getContext("2d");
    if (!ctx) return;
    
    // Set canvas dimensions
    const dpr = window.devicePixelRatio || 1;
    cvs.width = Math.floor(width * dpr);
    cvs.height = Math.floor(height * dpr);
    cvs.style.width = `${width}px`;
    cvs.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    

    
    rafRef.current = requestAnimationFrame(render);
    
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [ready, render, width, height]);

  // Pointer events
  useEffect(() => {
    const cvs = ref.current; 
    if (!cvs) return;
    
    const handleMouseMove = (ev: MouseEvent) => {
      if (!cvs) return;
      
      const rect = cvs.getBoundingClientRect();
      const mx = ev.clientX - rect.left, my = ev.clientY - rect.top;
      
      // Update mouse position for physics
      physicsRef.current.mousePos = { x: mx, y: my };
      
      // Find closest node for hover
      let bestId: string | undefined, best = Infinity;
      for (const n of nodes) {
        const pos = physicsRef.current.positions.get(n.id);
        if (!pos) continue;
        const d2 = (pos.x-mx)**2 + (pos.y-my)**2;
        if (d2 < best) { best = d2; bestId = n.id; }
      }
      
      const newHoveredId = best < 20*20 ? bestId : undefined;
      if (hoveredRef.current !== newHoveredId) {
        hoveredRef.current = newHoveredId;
        onHover(newHoveredId);
      }
    };
    
    const handleMouseLeave = () => { 
      hoveredRef.current = undefined; 
      onHover(undefined);
      physicsRef.current.mousePos = null;
    };
    
    const handleClick = () => { 
      if (hoveredRef.current) onSelect(hoveredRef.current); 
    };
    
    cvs.addEventListener("mousemove", handleMouseMove);
    cvs.addEventListener("mouseleave", handleMouseLeave);
    cvs.addEventListener("click", handleClick);
    
    return () => {
      cvs.removeEventListener("mousemove", handleMouseMove);
      cvs.removeEventListener("mouseleave", handleMouseLeave);
      cvs.removeEventListener("click", handleClick);
    };
  }, [nodes, onHover, onSelect]);

  return (
    <div className="relative">
      {!ready && (
        <div className="absolute inset-0 grid place-items-center bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10">
          <div className="flex items-center gap-3 text-white/70">
            <div className="w-5 h-5 border-2 border-white/20 border-t-blue-400 rounded-full animate-spin"></div>
            <span className="text-sm font-medium">Loading visualization...</span>
          </div>
        </div>
      )}
      <canvas 
        ref={ref} 
        className="block rounded-2xl ring-1 ring-white/10 shadow-2xl bg-gradient-to-br from-white/5 to-white/2" 
        style={{ cursor: 'crosshair' }}
      />
    </div>
  );
}
