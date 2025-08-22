import { useEffect } from "react";
import { useUI } from "./store";
import type { PlayerNode, NeighborMap } from "@/types/data";

export function useData() {
  const { ready, setData, neighbors, nodes } = useUI();

  useEffect(() => {
    (async () => {
      const [p, n]: [PlayerNode[], NeighborMap] = await Promise.all([
        fetch("/data/players.json").then((r) => r.json()),
        fetch("/data/neighbors.json").then((r) => r.json()),
      ]);
      setData(p, n);
    })();
  }, [setData]);

  return { ready, nodes, neighbors };
}
