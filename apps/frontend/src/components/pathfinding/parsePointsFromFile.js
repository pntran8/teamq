import * as fs from 'fs';
import { Point } from './Point';
import { Graph } from './Graph';
/**
 * Loads a Graph from a JSON file that defines Points and their connections.
 * @param filepath Path to the JSON file.
 * @returns A Graph instance populated with Points and their connections.
 */
export function parsePointsFromFile(filepath) {
    // Step 1: Read and parse the JSON file
    var rawData = fs.readFileSync(filepath, 'utf-8');
    var data = JSON.parse(rawData);
    var graph = new Graph();
    // Step 2: Create Points and add them to the Graph
    var nameToPoint = new Map();
    for (var _i = 0, data_1 = data; _i < data_1.length; _i++) {
        var entry = data_1[_i];
        var point = new Point(entry.name, entry.x, entry.y);
        graph.addPoint(point);
        nameToPoint.set(entry.name, point);
    }
    // Step 3: Set up the connections
    for (var _a = 0, data_2 = data; _a < data_2.length; _a++) {
        var entry = data_2[_a];
        var fromPoint = nameToPoint.get(entry.name);
        if (!fromPoint)
            continue;
        var connectedPoints = [];
        for (var _b = 0, _c = entry.connections; _b < _c.length; _b++) {
            var connName = _c[_b];
            var toPoint = nameToPoint.get(connName);
            if (toPoint) {
                connectedPoints.push(toPoint);
            }
        }
        graph.setConnections(fromPoint, connectedPoints);
    }
    return graph;
}
