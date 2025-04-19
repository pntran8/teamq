import { Point } from "./Point.ts";
import { Graph } from "./Graph.ts";


// class for depth first search functionalities
// visited starts as empty
// recursive search
export class DFS {
    public dfs(graph: Graph, current: Point, end: Point, visited: Point[]): Point[] {
        visited.push(current);
        const neighbors = graph.getConnections(current);

        // reached the end
        if(current == end) {
            return visited;
        } else {

            if(neighbors != null) {
                // searches all the neighbors
                for (const neighbor of neighbors) {
                    if (!visited.includes(neighbor)) {

                        // NOT FINISHED, when run the visited has to reset to this portion
                        // otherwise we'll have all the points in visited
                        this.dfs(graph, neighbor, end, visited);
                    }
                }
            }
        }

        return visited;
    }
}