import { Point } from "./Point.ts";
import { Graph } from "./Graph.ts";
import { PathfindingStrategy } from "./PathfindingStrategy.ts";
import Map from "../routes/Map.ts";
import { a, b } from "vitest/dist/chunks/suite.d.FvehnV49";
import * as path from "node:path";

/**
 * DijkstraStrategy implements the PathfindingStrategy interface for the strategy pattern.
 * adding my previous attempt for dijkstra here as a placeholder. Mainly serves for me to test switching and the strategy design pattern thing.
 * ITS NOT SUPPOSED TO WORK SO DONT USE IT
 */
export class DijkstraStrategy extends PathfindingStrategy {
  findPath(graph: Graph, start: Point, end: Point): Point[] {
    /*const distances: Map<string, number> = new Map();
    const previous: Map<string, Point | null> = new Map();
    const visited: Set<string> = new Set();
    const queue: { point: Point; dist: number }[] = [];

    for (const [key] of (graph as any).graph) {
      distances.set(key.getName(), Infinity);
      previous.set(key.getName(), null);
    }
    distances.set(start.getName(), 0);
    queue.push({ point: start, dist: 0 });

    while (queue.length > 0) {
      queue.sort((a, b) => a.dist - b.dist);
      const { point: current } = queue.shift()!;
      if (visited.has(current.getName())) continue;
      visited.add(current.getName());
      if (current.getName() === end.getName()) break;
      const neighbors = graph.getConnections(current) || [];
      for (const neighbor of neighbors) {
        if (!neighbor) continue;
        const alt = (distances.get(current.getName()) || Infinity) + 1;
        if (alt < (distances.get(neighbor.getName()) || Infinity)) {
          distances.set(neighbor.getName(), alt);
          previous.set(neighbor.getName(), current);
          queue.push({ point: neighbor, dist: alt });
        }
      }
    }

    const path: Point[] = [];
    let curr: Point | null = end;
    while (curr && curr.getName() !== start.getName()) {
      path.push(curr);
      curr = previous.get(curr.getName()) || null;
    }
    if (curr) path.push(curr);
    if (
      path.length === 0 ||
      path[path.length - 1].getName() !== start.getName()
    ) {
      return [];
    }
    path.reverse();
    return path;*/
    return [];
  }

  backtrace(parent: { [p: string]: Point }, start: Point, end: Point): Point[] {
    return [];
  }
}
