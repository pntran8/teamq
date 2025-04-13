import * as fs from 'fs';
import { Point } from './Point.ts';
import { Graph } from './Graph.ts';

// creates a graph of points f
export function parsePointsFromFile(filepath: string) {
    // Step 1: Read and parse the JSON file
    const rawData = fs.readFileSync(filepath, 'utf-8');
    //console.log('raw data: ', rawData);

    const data: {
        name: string;
        x: number;
        y: number;
        connections: string[];
    }[] = JSON.parse(rawData);
    //console.log('data is: ', data);

    const graph = new Graph();

    // Step 2: Create Points and add them to the Graph
    const nameToPoint = new Map<string, Point>();
    for (const val of data) {
        //console.log('val: ' + val);
        const point = new Point(val.name, val.x, val.y);
        graph.addPoint(point);
        nameToPoint.set(val.name, point);
    }

    // Step 3: Set up the connections
    for (const entry of data) {
        const fromPoint = nameToPoint.get(entry.name);
        if (!fromPoint) continue;

        const connectedPoints: Point[] = [];
        for (const connName of entry.connections) {
            const toPoint = nameToPoint.get(connName);
            if (toPoint) {
                connectedPoints.push(toPoint);
            }
        }

        graph.setConnections(fromPoint, connectedPoints);
    }

    return graph;
}
