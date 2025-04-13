// graph contains all associations between points
var Graph = /** @class */ (function () {
    function Graph() {
        this.graph = new Map();
    }
    Graph.prototype.addPoint = function (point) {
        this.graph.set(point, []);
    };
    Graph.prototype.findPoint = function (pointName) {
        for (var _i = 0, _a = this.graph; _i < _a.length; _i++) {
            var _b = _a[_i],
                key = _b[0],
                value = _b[1];
            if (key.getName() == pointName) {
                return key;
            }
        }
        return undefined;
    };
    Graph.prototype.getConnections = function (point) {
        if (this.graph.has(point)) {
            return this.graph.get(point);
        }
        return undefined;
    };
    Graph.prototype.setConnections = function (point, pointArray) {
        this.graph.set(point, pointArray);
    };
    return Graph;
})();
export { Graph };
