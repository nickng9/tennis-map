"use client";
import { useEffect, useMemo, useRef } from "react";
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
  const t0Ref = useRef<number>(0);

  const extent = useMemo(() => {
    if (!nodes.length) return { x: [-1, 1], y: [-1, 1] };
    const xs = nodes.map(d => d.x), ys = nodes.map(d => d.y);
    const xmin = Math.min(...xs), xmax = Math.max(...xs);
    const ymin = Math.min(...ys), ymax = Math.max(...ys);
    const pad = 0.06, dx = xmax - xmin || 1, dy = ymax - ymin || 1;
    return { x:[xmin-dx*pad,xmax+dx*pad], y:[ymin-dy*pad,ymax+dy*pad] };
  }, [nodes]);

  const project = (d:{x:number;y:number}) => {
    const [xmin,xmax] = extent.x, [ymin,ymax] = extent.y;
    const px = (d.x - xmin) / (xmax - xmin || 1) * width;
    const py = height - (d.y - ymin) / (ymax - ymin || 1) * height;
    return [px, py] as const;
  };

  // animated draw (pulse)
  useEffect(() => {
    const cvs = ref.current; if (!cvs) return;
    const ctx = cvs.getContext("2d"); if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    cvs.width = Math.floor(width * dpr);
    cvs.height = Math.floor(height * dpr);
    cvs.style.width = `${width}px`;
    cvs.style.height = `${height}px`;
    ctx.setTransform(dpr,0,0,dpr,0,0);

    const drawLegend = () => {
      const { stops, labelLeft, labelRight } = legendStops(colorBy);
      const w = 180, h = 10, x = width - w - 16, y = 16;
      const grd = ctx.createLinearGradient(x, y, x + w, y);
      for (const [t, col] of stops) grd.addColorStop(t, col);
      
      // Modern glassmorphism legend background
      ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(x-10, y-10, w+20, h+28, 12);
      ctx.fill();
      ctx.stroke();
      
      // Gradient bar
      ctx.fillStyle = grd;
      ctx.fillRect(x, y, w, h);
      
      // Labels with modern typography
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.font = "12px system-ui, -apple-system, sans-serif";
      ctx.fillText(labelLeft, x, y + h + 16);
      const tw = ctx.measureText(labelRight).width;
      ctx.fillText(labelRight, x + w - tw, y + h + 16);
    };

    const render = (ts: number) => {
      if (!t0Ref.current) t0Ref.current = ts;
      const t = (ts - t0Ref.current) / 1000;

      ctx.clearRect(0,0,width,height);

      // base points with enhanced styling
      for (const n of nodes) {
        const [x,y] = project(n);
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, Math.PI*2);
        ctx.fillStyle = colorOf(n);
        ctx.fill();
        
        // Add subtle glow effect
        ctx.shadowColor = colorOf(n);
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // selection + neighbors
      if (highlightId) {
        const sel = nodesByIdAll[highlightId];
        if (sel) {
          const [sx,sy] = project(sel);
          const ns = neighbors[highlightId] || [];

          // Enhanced connection lines
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = "rgba(59, 130, 246, 0.6)";
          ctx.lineCap = "round";
          for (const nb of ns) {
            const to = nodesByIdAll[nb.id]; if (!to) continue;
            const [x2,y2] = project(to);
            ctx.beginPath();
            ctx.moveTo(sx,sy);
            ctx.lineTo(x2,y2);
            ctx.stroke();
          }

          // Enhanced animated pulse with modern colors
          const r = 8 + Math.sin(t*2*Math.PI)*2; // pulse radius
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI*2);
          ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
          ctx.fill();
          
          // Outer ring
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#3b82f6";
          ctx.stroke();
          
          // Extended glow ring
          ctx.beginPath();
          ctx.arc(sx, sy, r+8, 0, Math.PI*2);
          ctx.strokeStyle = "rgba(59, 130, 246, 0.3)";
          ctx.lineWidth = 2;
          ctx.stroke();
          
          // Additional outer glow
          ctx.beginPath();
          ctx.arc(sx, sy, r+16, 0, Math.PI*2);
          ctx.strokeStyle = "rgba(59, 130, 246, 0.15)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // legend pill
      drawLegend();

      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [nodes, nodesByIdAll, neighbors, highlightId, width, height, extent, colorOf, colorBy]);

  // pointer events
  useEffect(() => {
    const cvs = ref.current; 
    if (!cvs) return;
    
    function onMove(ev: MouseEvent) {
      const rect = cvs.getBoundingClientRect();
      const mx = ev.clientX - rect.left, my = ev.clientY - rect.top;
      let bestId: string | undefined, best = Infinity;
      for (const n of nodes) {
        const [x,y] = project(n); const d2=(x-mx)**2+(y-my)**2;
        if (d2<best){ best=d2; bestId=n.id; }
      }
      hoveredRef.current = best < 18*18 ? bestId : undefined;
      onHover(hoveredRef.current);
    }
    function onLeave(){ hoveredRef.current=undefined; onHover(undefined); }
    function onClick(){ if(hoveredRef.current) onSelect(hoveredRef.current); }
    
    cvs.addEventListener("mousemove", onMove);
    cvs.addEventListener("mouseleave", onLeave);
    cvs.addEventListener("click", onClick);
    
    return () => {
      const currentCvs = ref.current;
      if (currentCvs) {
        currentCvs.removeEventListener("mousemove", onMove);
        currentCvs.removeEventListener("mouseleave", onLeave);
        currentCvs.removeEventListener("click", onClick);
      }
    };
  }, [nodes, onHover, onSelect, extent]);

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
        className="block rounded-2xl ring-1 ring-white/10 shadow-2xl cursor-crosshair bg-gradient-to-br from-white/5 to-white/2" 
      />
    </div>
  );
}
