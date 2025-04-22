import { Point } from "./Point.ts";
import { Graph } from "./Graph.ts";
import { PathfindingStrategy } from "./PathfindingStrategy.ts";

/**
 * BFSStrategy implements the PathfindingStrategy interface for the strategy pattern.
 */
export class BFSStrategy extends PathfindingStrategy {
  public bfsBacktrace(
    parent: { [key: string]: Point },
    start: Point,
    end: Point,
  ): Point[] {
    const path: Point[] = [end];
    while (path[path.length - 1] !== start) {
      const currentNode = path[path.length - 1];
      path.push(parent[currentNode.getName()]);
    }
    path.reverse();
    return path;
  }
  findPath(graph: Graph, start: Point, end: Point): Point[] {
    //console.log('in bfs: ', pointMap);
    //console.log('start: ', start);
    //console.log('end: ', end);

    const queue: Point[] = [];

    const visited: Set<Point> = new Set<Point>();
    const parent: { [key: string]: Point } = {};

    queue.push(start);

    //console.log('queue is: ', queue);
    //console.log('visited: ', visited);
    //console.log('parent: ', parent);

    while (queue.length > 0) {
      const currentPoint = queue.shift();
      //console.log('current point in bfs: ', currentPoint);

      if (currentPoint) {
        //console.log('currentPoint info: ', currentPoint.getName());
        //console.log('currentPoint info: ', currentPoint.getX());
        //console.log('currentPoint info: ', currentPoint.getY());

        //console.log('end info: ', end.getName());
        //console.log('end info: ', end.getX());
        //console.log('end info: ', end.getY());

        if (currentPoint.getName() === end.getName()) {
          return this.bfsBacktrace(parent, start, end);
        }

        visited.add(currentPoint!);
        //console.log('visited: ', visited);

        const neighbors = graph.getConnections(currentPoint) || [];
        //console.log('neighbors: ', neighbors);

        for (const neighbor of neighbors) {
          if (neighbor && !visited.has(neighbor) && !queue.includes(neighbor)) {
            //console.log('yes for if statement in neighbors');
            queue.push(neighbor);
            parent[neighbor.getName()] = currentPoint!;
          }
        }
      }
    }
    return [];
  }
}
