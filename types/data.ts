export type PlayerNode = {
    id: string;           // "ATP:Novak Djokovic:2023:Hard"
    player: string;
    tour: "ATP" | "WTA";
    year: number;
    surface: "Hard" | "Clay" | "Grass" | string;
    x: number;
    y: number;
    pca: number[];
    metrics?: Record<string, number | null>;
  };
  
  export type NeighborMap = Record<string, { id: string; sim: number }[]>;
  