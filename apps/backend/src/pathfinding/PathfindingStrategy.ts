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

  findDirection(prev: Point, curr: Point, next: Point): Direction {
    // x and y of edge vectors
    const firstX: number = prev.getX() - curr.getX();
    const firstY: number = prev.getY() - curr.getY();

    const secX: number = next.getX() - curr.getX();
    const secY: number = next.getY() - curr.getY();

    //dot product of the two vectors
    const dotProd: number = firstX * secX + firstY * secY;

    //determinant
    const determinant = firstX * secY - firstY * secY;

    //magnitudes of the two vectors
    const firstLen: number = Math.sqrt(firstX * firstX + firstY * firstY);
    const secondLen: number = Math.sqrt(secX * secX + secY * secY);

    //angle in radians
    const angleRad: number = Math.atan2(determinant, dotProd);

    //angle in degrees
    const angle: number = (angleRad * 180) / Math.PI;

    console.log(
      "Angle between ",
      prev.getName(),
      curr.getName(),
      next.getName(),
      ": ",
      angle,
    );

    return angle > 0 ? Direction.LEFT : Direction.RIGHT;
  }
}
