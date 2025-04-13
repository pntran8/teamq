import { Point } from './Point';
import { Graph } from './Graph';
import { Queue } from './Queue';

// backtraces the path that the breadth first search took
function backtrace(parent: { [key: string]: Point }, start: Point, end: Point): Point[] {
    const path: Point[] = [end];
    while (path[path.length - 1] !== start) {
        const currentNode = path[path.length - 1];
        path.push(parent[currentNode.getName()]);
    }
    path.reverse();
    return path;
}

// breadth-first search on points from start to end
export function bfs(pointMap: Graph, start: Point, end: Point): Point[] {
    const queue = new Queue<Point>();
    const visited: Set<Point> = new Set<Point>();
    const parent: { [key: string]: Point } = {};

    queue.enqueue(start);

    while (queue.size() > 0) {
        const currentPoint = queue.dequeue();

        if (currentPoint) {
            if (currentPoint === end) {
                return backtrace(parent, start, end);
            }

            visited.add(currentPoint!);

            const neighbors = pointMap.getConnections(currentPoint) || [];
            for (const neighbor of neighbors) {
                if (
                    neighbor &&
                    !visited.has(neighbor) &&
                    !queue.contains(neighbor)
                ) {
                    queue.enqueue(neighbor);
                    parent[neighbor.getName()] = currentPoint!;
                }
            }
        }
    }
    return [];
}