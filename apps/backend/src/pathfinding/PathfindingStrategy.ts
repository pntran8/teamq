import { Point } from "./Point.ts";
import { Graph } from "./Graph.ts";

export enum Direction {
  LEFT = "Left",
  RIGHT = "Right",
  STRAIGHT = "Straight",
}

/**
 * PathfindingStrategy interface for strategy design pattern (saw this in Jira not sure if this is what you mean)
 */
export abstract class PathfindingStrategy {
  abstract findPath(graph: Graph, start: Point, end: Point): Point[];

  findDirection(prev: Point, curr: Point, next: Point): Direction {
    return Direction.LEFT;
  }
}
