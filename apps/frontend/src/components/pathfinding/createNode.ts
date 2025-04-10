import { Point } from "./BFS.ts";
import fs from "fs";

export function parsePointsFromFile(filePath: string): Point[] {
    // read and parse the json file
    const jsonData = JSON.parse(fs.readFileSync(filePath, "utf-8"));

    // create a map of points
    const pointsMap: { [key: string]: Point } = {};
    for (const data of jsonData) {
        pointsMap[data.name] = new Point(data.name, data.x, data.y, []);
    }

    // resolve connections
    for (const data of jsonData) {
        const point = pointsMap[data.name];
        point.connections = data.connections.map((connectionName: string) => pointsMap[connectionName]);
    }

    // return the list of points
    return Object.values(pointsMap);
}