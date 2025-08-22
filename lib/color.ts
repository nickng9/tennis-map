import type { PlayerNode } from "@/types/data";

const clamp = (v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
const lerp  = (a:number,b:number,t:number)=>a+(b-a)*t;

// viridis-ish for 0..1
function viridis(t:number){
  t = clamp(t,0,1);
  const stops = [
    [68,1,84],[59,82,139],[33,145,140],[94,201,97],[253,231,37]
  ];
  const i = Math.min(stops.length-2, Math.floor(t*(stops.length-1)));
  const lt = t*(stops.length-1)-i;
  const a = stops[i], b = stops[i+1];
  const r = Math.round(lerp(a[0],b[0],lt));
  const g = Math.round(lerp(a[1],b[1],lt));
  const bl = Math.round(lerp(a[2],b[2],lt));
  return `rgb(${r},${g},${bl})`;
}
// RdBu-ish for z in [-2,2]
function rdBu(z:number){
  const t = (clamp(z,-2,2)+2)/4;
  const blue=[33,102,172], white=[245,245,245], red=[178,24,43];
  const mid=0.5; let a=blue,b=white,lt=t/mid;
  if(t>mid){a=white;b=red;lt=(t-mid)/(1-mid);}
  const r=Math.round(lerp(a[0],b[0],lt));
  const g=Math.round(lerp(a[1],b[1],lt));
  const bl=Math.round(lerp(a[2],b[2],lt));
  return `rgb(${r},${g},${bl})`;
}

export const pctKeys = new Set([
  "srv_dir_wide","srv_dir_body","srv_dir_ctr",
  "rally_0_4","rally_5_8","rally_9p",
  "ret_depth_deep","ret_depth_notdeep",
  "shotdir_crosscourt","shotdir_down_middle",
  "shotdir_down_the_line","shotdir_inside_out","shotdir_inside_in",
]);

export function isPctMetric(key:string){ return pctKeys.has(key); }

export function colorForNode(n:PlayerNode, colorBy:string){
  if(colorBy==="none") return "#7c8aa0";
  if(colorBy==="tour") return n.tour==="ATP" ? "#60a5fa" : "#f59e0b";
  const v = n.metrics?.[colorBy];
  if(v==null) return "#334155";
  return isPctMetric(colorBy) ? viridis(Number(v)) : rdBu(Number(v));
}

// legend gradient stops for a canvas
export function legendStops(colorBy:string): {stops:[number,string][], labelLeft:string, labelRight:string} {
  if(colorBy==="tour" || colorBy==="none")
    return {stops:[[0,"#60a5fa"],[1,"#f59e0b"]], labelLeft:"ATP", labelRight:"WTA"};
  if(isPctMetric(colorBy)){
    const stops:[number,string][] = [];
    for(let i=0;i<=10;i++){ const t=i/10; stops.push([t, viridis(t)]); }
    return {stops, labelLeft:"0%", labelRight:"100%"};
  } else {
    const zs=[-2,-1,0,1,2];
    const stops = zs.map(z => [(z+2)/4, rdBu(z)] as [number,string]);
    return {stops, labelLeft:"-2σ", labelRight:"+2σ"};
  }
}
