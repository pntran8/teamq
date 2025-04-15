import { Point } from './Point.ts';

// graph contains all associations between points
export class Graph {
    private graph: Map<Point, Point[]>;

    constructor() {
        this.graph = new Map<Point, Point[]>();
    }

    addPoint(point: Point) {
        this.graph.set(point, []);
    }

    public findPoint(pointName: string): Point {
        for (const [key, value] of this.graph) {
            if (key.getName() == pointName) {
                return key;
            }
        }
        return new Point('', 0, 0);
    }

    public getConnections(point: Point): Point[] | undefined {
        console.log('point in getConnections: ', point);
        if (this.findPoint(point.getName())) {
            return this.graph.get(this.findPoint(point.getName()));
        }
        console.log("this graph doesn't have the point - get connection");
        return undefined;
    }

    public setConnections(point: Point, pointArray: Point[]): void {
        const pointFromName = this.findPoint(point.getName());
        this.graph.set(pointFromName, pointArray);
    }
}
