import { create } from "zustand";
import { shallow } from "zustand/shallow";
import type { PlayerNode, NeighborMap } from "@/types/data";

type Filters = {
  tour: "ALL" | "ATP" | "WTA";
  surface: "All" | "Hard" | "Clay" | "Grass";
  year: "All" | number;
  query: string;
  colorBy: "tour" | "none" | string;
};

type State = {
  ready: boolean;
  nodes: PlayerNode[];
  nodesById: Record<string, PlayerNode>;
  neighbors: NeighborMap;

  filters: Filters;
  years: number[];

  hoveredId?: string;
  selectedId?: string;

  setData: (nodes: PlayerNode[], neighbors: NeighborMap) => void;
  setFilters: (f: Partial<Filters>) => void;
  setHovered: (id?: string) => void;
  setSelected: (id?: string) => void;
};

export const useUI = create<State>((set, get) => ({
  ready: false,
  nodes: [],
  nodesById: {},
  neighbors: {},

  filters: { tour: "ALL", surface: "All", year: "All", query: "", colorBy: "tour" },
  years: [],

  setData: (nodes, neighbors) => {
    const nodesById: Record<string, PlayerNode> = {};
    const years = new Set<number>();
    for (const n of nodes) {
      nodesById[n.id] = n;
      years.add(n.year);
    }
    const yearList = Array.from(years).sort((a,b)=>a-b);
    set({ nodes, nodesById, neighbors, years: yearList, ready: true });
  },

  setFilters: (f) => set((state) => ({ 
    filters: { ...state.filters, ...f } 
  })),
  
  setHovered: (id) => set({ hoveredId: id }),
  setSelected: (id) => set({ selectedId: id }),
}));

// Export selectors for better performance
export const useFilters = () => useUI((state) => state.filters);
export const useHoveredId = () => useUI((state) => state.hoveredId);
export const useSelectedId = () => useUI((state) => state.selectedId);
export const useNodes = () => useUI((state) => state.nodes);
export const useNodesById = () => useUI((state) => state.nodesById);
export const useNeighbors = () => useUI((state) => state.neighbors);
export const useReady = () => useUI((state) => state.ready);
export const useYears = () => useUI((state) => state.years);
