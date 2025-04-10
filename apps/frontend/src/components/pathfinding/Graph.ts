import { Point } from './Point';

// graph contains all associations between points
export class Graph {
    private graph: Map<Point, Point[]>;

    constructor() {
        this.graph = new Map<Point, Point[]>();
    }

    addPoint(point: Point) {
        this.graph.set(point, []);
    }

    public findPoint(pointName: string): Point | undefined {
        for (const [key, value] of this.graph) {
            if (key.getName() == pointName) {
                return key;
            }
        }
        return undefined;
    }

    public getConnections(point: Point): Point[] | undefined {
        if (this.graph.has(point)) {
            return this.graph.get(point);
        }
        return undefined;
    }

    public setConnections(point: Point, pointArray: Point[]): void {
        this.graph.set(point, pointArray);
    }
}