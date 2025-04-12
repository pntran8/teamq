import { Point } from './Point';
import { Graph } from './Graph';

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
    const queue: Point[] = [];
    const visited: Set<Point> = new Set<Point>();
    const parent: { [key: string]: Point } = {};

    queue.push(start);

    while (queue.length > 0) {
        const currentPoint = queue.shift();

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
                    !queue.includes(neighbor)
                ) {
                    queue.push(neighbor);
                    parent[neighbor.getName()] = currentPoint!;
                }
            }
        }
    }
    return [];
}