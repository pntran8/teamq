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

  getDirections(points: Point[]): Direction[] {
    const directions: Direction[] = [Direction.STRAIGHT];

    let prevPoint: Point = points[0];
    let currentPoint: Point = points[1];
    let nextPoint: Point = points[2];

    let count = 1;

    while (count < points.length - 1) {
      directions.push(this.findDirection(prevPoint, currentPoint, nextPoint));

      prevPoint = points[count - 1];
      currentPoint = points[count];
      nextPoint = points[count + 1];

      count++;
    }

    return directions;
  }

  findDirection(prev: Point, curr: Point, next: Point): Direction {
    // x and y of edge vectors
    const firstX: number = curr.getX() - prev.getX();
    const firstY: number = curr.getY() - prev.getY();

    const secX: number = next.getX() - curr.getX();
    const secY: number = next.getY() - curr.getY();

    //dot product of the two vectors
    const dotProd: number = firstX * secX + firstY * secY;

    //magnitudes of the two vectors
    const firstLen: number = Math.sqrt(firstX * firstX + firstY * firstY);
    const secondLen: number = Math.sqrt(secX * secX + secY * secY);

    //angle in radians
    const angleRad: number = Math.acos(dotProd / (firstLen * secondLen));

    //angle in degrees
    const angle: number = (angleRad * 180) / Math.PI;

    const beginAngleRad: number = Math.atan(firstLen / secondLen);

    const beginAngle: number = (beginAngleRad * 180) / Math.PI;

    console.log(
      "Angle between ",
      prev.getName(),
      curr.getName(),
      next.getName(),
      ": ",
      angle,
    );

    console.log("Begin Angle: ", beginAngle);

    if (angle < 10) {
      return Direction.STRAIGHT;
    }

    const crossProduct = firstX * secY - firstY * secX;

    return beginAngle < 0 ? Direction.LEFT : Direction.RIGHT;
  }
}
