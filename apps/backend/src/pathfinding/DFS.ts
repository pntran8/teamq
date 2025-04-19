import { Point } from "./Point.ts";
import { Graph } from "./Graph.ts";
import { PathfindingStrategy } from "./PathfindingStrategy.ts";

/**
 * dfs class
 */
export class DFS {
  /**
   * Backtraces the path found by dfs
   * @param parent A map where keys are node names and values are their parent nodes in the path.
   * @param start The starting point of the path.
   * @param end The ending point of the path.
   * @returns An array of Points representing the path from start to end, or empty if issue.
   */
  private dfsBacktrace(
    parent: { [key: string]: Point },
    start: Point,
    end: Point,
  ): Point[] {
    const path: Point[] = [end];
    // loop til start node reach
    while (path[path.length - 1] !== start) {
      const currentNode = path[path.length - 1];
      const parentNode = parent[currentNode.getName()];
      // safety check: If a node has no parent before reaching start = broken path
      if (!parentNode) {
        console.error(
          "DFS Backtrace Error: Parent not found for",
          currentNode.getName(),
        );
        return []; // Return empty array = issue
      }
      path.push(parentNode);
    }
    path.reverse(); // reverse the path to get start -> end order
    return path;
  }

  /**
   * dfs on ggraph to find a path between two points.
   * iterative with stack
   * @param graph The graph structure containing points and connections.
   * @param start The starting point for the search.
   * @param end The target end point for the search.
   * @returns An array of Points representing the path, or an empty array if no path is found.
   */
  public dfs(graph: Graph, start: Point, end: Point): Point[] {
    const stack: Point[] = []; // Stack for DFS exploration lifo
    const visited: Set<Point> = new Set<Point>(); // set track visited nodes
    const parent: { [key: string]: Point } = {}; // Map store parent pointers forbacktracking

    stack.push(start); // initial node start

    while (stack.length > 0) {
      const currentPoint = stack.pop(); // Get the last added node lifo

      if (currentPoint) {
        // we reach the desination?
        if (currentPoint === end || currentPoint.getName() === end.getName()) {
          // Found end point, reconstruct path using parents
          return this.dfsBacktrace(parent, start, end);
        }

        // Process node only if not visited yet
        if (!visited.has(currentPoint)) {
          visited.add(currentPoint); // Mark visited

          const neighbors = graph.getConnections(currentPoint) || [];
          // Add valid vbut unvisited neighbors to stack
          for (const neighbor of neighbors) {
            if (neighbor && !visited.has(neighbor)) {
              // Record the parent BEFORE adding to stack for correct path reconstruction
              parent[neighbor.getName()] = currentPoint;
              stack.push(neighbor);
            }
          }
        }
      }
    }

    // No path found if the stack becomes empty
    console.log(
      `DFS: No path found from ${start.getName()} to ${end.getName()}`,
    );
    return [];
  }
}

/**
 * DFSStrategy implements the PathfindingStrategy interface for the strategy pattern.
 */
export class DFSStrategy implements PathfindingStrategy {
  findPath(graph: Graph, start: Point, end: Point): Point[] {
    const dfs = new DFS();
    return dfs.dfs(graph, start, end);
  }
}
