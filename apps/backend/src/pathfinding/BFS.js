// each point has a name, x and y coordinates, and a list of children nodes
var Point = /** @class */ (function () {
    function Point(name, x, y, connections) {
        this.name = name;
        this.x = x;
        this.y = y;
        this.connections = connections;
    }
    return Point;
})();
export { Point };
// breadth first search on points from start to end
function bfs(start, end) {
    // add start to queue and mark as visited
    var queue = [];
    var visited = [];
    queue.push(start);
    visited.push(start);
    // while queue still exists
    while (queue.length > 0) {
        var currentPoint = queue.shift();
        // if currentPoint exists
        if (currentPoint) {
            // if currentPoint is not in visited array, add it
            if (!visited.includes(currentPoint)) {
                visited.push(currentPoint);
            }
            // loop through children of currentPoint
            for (var _i = 0, _a = currentPoint.connections; _i < _a.length; _i++) {
                var point = _a[_i];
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
