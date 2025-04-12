import { Point } from "./BFS.ts";
import fs from "fs";
export function parsePointsFromFile(filePath) {
    // read and parse the json file
    var jsonData = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    // create a map of points
    var pointsMap = {};
    for (var _i = 0, jsonData_1 = jsonData; _i < jsonData_1.length; _i++) {
        var data = jsonData_1[_i];
        pointsMap[data.name] = new Point(data.name, data.x, data.y, []);
    }
    // resolve connections
    for (var _a = 0, jsonData_2 = jsonData; _a < jsonData_2.length; _a++) {
        var data = jsonData_2[_a];
        var point = pointsMap[data.name];
        point.connections = data.connections.map(function (connectionName) { return pointsMap[connectionName]; });
    }
    // return the list of points
    return Object.values(pointsMap);
}
