import * as fs from 'fs';
import { Point } from './Point';
import { Graph } from './Graph';

/**
 * Loads a Graph from a JSON file that defines Points and their connections.
 * @param filepath Path to the JSON file.
 * @returns A Graph instance populated with Points and their connections.
 */
export function parsePointsFromFile(filepath: string): Graph {
    // Step 1: Read and parse the JSON file
    const rawData = fs.readFileSync(filepath, 'utf-8');
    const data: {
        name: string;
        x: number;
        y: number;
        connections: string[];
    }[] = JSON.parse(rawData);

    const graph = new Graph();

    // Step 2: Create Points and add them to the Graph
    const nameToPoint = new Map<string, Point>();
    for (const entry of data) {
        const point = new Point(entry.name, entry.x, entry.y);
        graph.addPoint(point);
        nameToPoint.set(entry.name, point);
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
