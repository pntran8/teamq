import { Point } from "./Point.ts";
import { Graph } from "./Graph.ts";

/**
 * PathfindingStrategy interface for strategy design pattern (saw this in Jira not sure if this is what you mean)
 */
export interface PathfindingStrategy {
  findPath(graph: Graph, start: Point, end: Point): Point[];
}
