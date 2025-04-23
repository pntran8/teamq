import { Point } from "./Point.ts";
import { Graph } from "./Graph.ts";
import { PathfindingStrategy } from "./PathfindingStrategy.ts";
import Map from "../routes/Map.ts";
import { a, b } from "vitest/dist/chunks/suite.d.FvehnV49";
import * as path from "node:path";

function euclidean(a: Point, b: Point): number {
  const dx = a.getX() - b.getX();
  const dy = a.getY() - b.getY();
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * AStarStrategy implements the PathfindingStrategy interface for the strategy pattern.
 * adding my previous attempt for astar here as a placeholder. Mainly serves for me to test switching and the strategy design pattern thing.
 * ITS NOT SUPPOSED TO WORK SO DONT USE IT
 */
export class AStarStrategy extends PathfindingStrategy {
  findPath(graph: Graph, start: Point, end: Point): Point[] {
    /*const openSet: { point: Point; f: number; g: number }[] = [];
    const cameFrom: Map<string, Point | null> = new Map();
    const gScore: Map<string, number> = new Map();
    const fScore: Map<string, number> = new Map();
    const closedSet: Set<string> = new Set();

    for (const [key] of (graph as any).graph) {
      gScore.set(key.getName(), Infinity);
      fScore.set(key.getName(), Infinity);
      cameFrom.set(key.getName(), null);
    }
    gScore.set(start.getName(), 0);
    fScore.set(start.getName(), euclidean(start, end));
    openSet.push({ point: start, f: fScore.get(start.getName())!, g: 0 });

    while (openSet.length > 0) {
      openSet.sort((a, b) => a.f - b.f);
      const { point: current, g: currentG } = openSet.shift()!;
      if (current.getName() === end.getName()) {
        const path: Point[] = [];
        let curr: Point | null = current;
        while (curr && curr.getName() !== start.getName()) {
          path.push(curr);
          curr = cameFrom.get(curr.getName()) || null;
        }
        if (curr) path.push(curr);
        if (
          path.length === 0 ||
          path[path.length - 1].getName() !== start.getName()
        ) {
          return [];
        }
        path.reverse();
        return path;
      }
      closedSet.add(current.getName());
      const neighbors = graph.getConnections(current) || [];
      for (const neighbor of neighbors) {
        if (!neighbor) continue;
        if (closedSet.has(neighbor.getName())) continue;
        const tentativeG = (gScore.get(current.getName()) || Infinity) + 1;
        if (tentativeG < (gScore.get(neighbor.getName()) || Infinity)) {
          cameFrom.set(neighbor.getName(), current);
          gScore.set(neighbor.getName(), tentativeG);
          fScore.set(neighbor.getName(), tentativeG + euclidean(neighbor, end));
          if (!openSet.some((n) => n.point.getName() === neighbor.getName())) {
            openSet.push({
              point: neighbor,
              f: fScore.get(neighbor.getName())!,
              g: tentativeG,
            });
          }
        }
      }
    }*/
    return [];
  }

  backtrace(parent: { [p: string]: Point }, start: Point, end: Point): Point[] {
    return [];
  }
}
