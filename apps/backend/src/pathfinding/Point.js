// each point has a name, x and y coordinates, and a list of children nodes
var Point = /** @class */ (function () {
    function Point(name, x, y) {
        this.name = name;
        this.x = x;
        this.y = y;
    }
    // get function for name
    Point.prototype.getName = function () {
        return this.name;
    };
    Point.prototype.getX = function () {
        return this.x;
    };
    Point.prototype.getY = function () {
        return this.y;
    };
    return Point;
})();
export { Point };
