// each point has a name, x and y coordinates, and a list of children nodes
export class Point {
    name: string;
    x: number;
    y: number;
    connections: (Point | undefined)[];

    constructor(name: string, x: number, y: number, connections: Point[]) {
        this.name = name;
        this.x = x;
        this.y = y;
        this.connections = connections;
    }
}

// breadth first search on points from start to end
export function bfs(start: Point, end: Point): Point[] | undefined {
    // add start to queue and mark as visited
    const queue: Point[] = [];
    const visited: Point[] = [];
    queue.push(start);
    visited.push(start);

    // while queue still exists
    while (queue.length > 0) {
        const currentPoint = queue.shift();
        // if currentPoint exists
        if (currentPoint) {
            // if currentPoint is not in visited array, add it
            if (!visited.includes(currentPoint)) {
                visited.push(currentPoint);
            }

            // loop through children of currentPoint
            for (const point of currentPoint.connections) {
                // if child point is not in visited array, add it
                if (!visited.includes(point)) {
                    visited.push(point);
                }

                // if the child point is the goal, add to path and return path
                if (point == end) {
                    visited.push(point);
                    return visited;
                }
                // if the child point isn't the end, push to top of queue and restart loop
                else {
                    queue.push(point);
                }
            }
        }
    }
    return undefined;
}