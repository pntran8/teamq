import { Point } from "./Point.ts";
import { Graph } from "./Graph.ts";

export enum Direction {
  LEFT = "Turn Left",
  RIGHT = "Turn Right",
  STRAIGHT = "Continue Straight",
}

/**
 * PathfindingStrategy interface for strategy design pattern (saw this in Jira not sure if this is what you mean)
 */
export abstract class PathfindingStrategy {
  abstract backtrace(
    parent: { [key: string]: Point },
    start: Point,
    end: Point,
  ): Point[];

  abstract findPath(graph: Graph, start: Point, end: Point): Point[];

  getDirections(points: Point[]): string[] {
    const directions: string[] = [Direction.STRAIGHT];
    console.log("Path of Points: ", points);

    let prevPoint;
    let currentPoint;
    let nextPoint;

    let count = 1;

    while (count < points.length - 1) {
      prevPoint = points[count - 1];
      currentPoint = points[count];
      nextPoint = points[count + 1];

      directions.push(
        this.findDirection(prevPoint, currentPoint, nextPoint) +
          " at " +
          currentPoint.getName(),
      );

      count++;
    }

    return directions;
  }

  private findDirection(prev: Point, curr: Point, next: Point): Direction {
    const v1x = prev.getX() - curr.getX();
    const v1y = prev.getY() - curr.getY();
    const v2x = next.getX() - curr.getX();
    const v2y = next.getY() - curr.getY();

    const dotProd = v1x * v2x + v1y * v2y;
    const determinant = v1x * v2y - v1y * v2x;

    const angleRad = Math.atan2(determinant, dotProd);
    const angle = (angleRad * 180) / Math.PI;

    console.log(
      "Angle between ",
      prev.getName(),
      curr.getName(),
      next.getName(),
      ": ",
      angle,
    );

    if (angle > 170 || angle < -170) return Direction.STRAIGHT;
    return angle > 0 ? Direction.LEFT : Direction.RIGHT;
  }
}
