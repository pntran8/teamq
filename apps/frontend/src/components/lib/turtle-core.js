// The Turtle class that manages the drawing logic
var JTurtle = /** @class */ (function () {
    function JTurtle(canvas) {
        this._dir = 0;
        this._x = 0;
        this._y = 0;
        this._draw = true;
        this._color = '#000000'; // Default color as hex
        this._lineWidth = 1;
        this._origin = { x: 0, y: 0 };
        this.paths = [
            {
                path: new Path2D(),
                color: this.color,
                lineWidth: this.lineWidth,
            },
        ];
        this.states = [];
        this.goto = this.moveTo;
        this.moveto = this.moveTo;
        this.setpos = this.moveTo;
        this.setPosition = this.moveTo;
        this.f = this.forward;
        this.fd = this.forward;
        this.b = this.back;
        this.bk = this.back;
        this.backward = this.back;
        this.lt = this.left;
        this.rt = this.right;
        this.pd = this.pendown;
        this.down = this.pendown;
        this.pu = this.penup;
        this.up = this.penup;
        this.jmp = this.jump;
        this.seth = this.setheading;
        this._ctx = canvas.getContext('2d');
        this.x = 0;
        this.y = 0;
        this.dir = 0;
        this._height = canvas.height;
        this._width = canvas.width;
        this._origin = { x: 0, y: 0 };
        this._ctx.translate(0.5 * this.width, 0.5 * this.height);
        this.currentPath.moveTo(0, 0);
    }
    // New setColor function to change the pen color
    JTurtle.prototype.setColor = function (color) {
        this._color = color;
        this.current.color = color;
        return this;
    };
    // Create new path
    JTurtle.prototype.setCurrentPath = function () {
        this.paths.push({
            path: new Path2D(),
            color: this.color,
            lineWidth: this.lineWidth,
        });
    };
    Object.defineProperty(JTurtle.prototype, "size", {
        set: function (size) {
            this._ctx.translate((this._origin.x - 0.5) * this.width, (this._origin.y - 0.5) * this.height);
            this._width = size.width;
            this._height = size.height;
            this._ctx.translate((this._origin.x + 0.5) * this.width, (this._origin.y + 0.5) * this.height);
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(JTurtle.prototype, "origin", {
        get: function () {
            return this._origin;
        },
        set: function (point) {
            this._ctx.translate((this._origin.x - 0.5) * this.width, (this._origin.y - 0.5) * this.height);
            this._origin = point;
            this._ctx.translate((this._origin.x + 0.5) * this.width, (this._origin.y + 0.5) * this.height);
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(JTurtle.prototype, "current", {
        get: function () {
            return this.paths[this.paths.length - 1];
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(JTurtle.prototype, "currentPath", {
        get: function () {
            return this.current.path;
        },
        enumerable: false,
        configurable: true
    });
    JTurtle.prototype.penup = function () {
        this.draw = false;
        return this;
    };
    JTurtle.prototype.pendown = function () {
        if (!this.draw) {
            this.draw = true;
            this.setCurrentPath();
        }
        return this;
    };
    JTurtle.prototype.moveTo = function (x, y) {
        this.x = x;
        this.y = y;
        if (!this.draw) {
            this.currentPath.moveTo(this.x, this.y);
        }
        else {
            this.currentPath.lineTo(this.x, this.y);
        }
        return this;
    };
    JTurtle.prototype.jump = function (x, y) {
        var drawing = this.draw;
        this.penup();
        this.x = x;
        this.y = y;
        if (drawing) {
            this.pendown();
        }
    };
    JTurtle.prototype.forward = function (dist) {
        // Vector transformation
        var x = this.x + dist * Math.cos(this.dir);
        var y = this.y + dist * Math.sin(this.dir);
        return this.moveTo(x, y);
    };
    JTurtle.prototype.back = function (dist) {
        var x = this.x + dist * Math.cos(this.dir - Math.PI);
        var y = dist * Math.sin(this.dir - Math.PI);
        return this.moveTo(x, y);
    };
    JTurtle.prototype.left = function (angle) {
        if (angle === void 0) { angle = 90; }
        this.dir -= angle * (Math.PI / 180);
        return this;
    };
    JTurtle.prototype.right = function (angle) {
        if (angle === void 0) { angle = 90; }
        this.dir += angle * (Math.PI / 180);
        return this;
    };
    JTurtle.prototype.save = function () {
        this.states.push({
            x: this.x,
            y: this.y,
            dir: this.dir,
            color: this.color,
            lineWidth: this.lineWidth,
        });
        return this;
    };
    JTurtle.prototype.restore = function () {
        var state = this.states.pop();
        if (state !== undefined) {
            this.setColor(state.color);
            this.setx(state.x);
            this.sety(state.y);
            this.setheading(state.dir);
            this.setlinewidth(state.lineWidth);
        }
        return this;
    };
    JTurtle.prototype.fill = function () {
        this._ctx.fill(this.currentPath);
        return this;
    };
    JTurtle.prototype.stroke = function () {
        this.clear();
        for (var _i = 0, _a = this.paths; _i < _a.length; _i++) {
            var path = _a[_i];
            this._ctx.strokeStyle = path.color;
            this._ctx.lineWidth = path.lineWidth;
            this._ctx.stroke(path.path);
        }
        return this;
    };
    JTurtle.prototype.setcolor = function (color) {
        this._color = color;
        this.current.color = color;
        return this;
    };
    JTurtle.prototype.setlinewidth = function (width) {
        this.lineWidth = width;
        this.current.lineWidth = width;
        return this;
    };
    JTurtle.prototype.setx = function (x) {
        this.x = x;
        return this;
    };
    JTurtle.prototype.sety = function (y) {
        this.y = y;
        return this;
    };
    Object.defineProperty(JTurtle.prototype, "heading", {
        get: function () {
            return this.dir;
        },
        set: function (angle) {
            this.dir = angle;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(JTurtle.prototype, "color", {
        get: function () {
            return this._color;
        },
        enumerable: false,
        configurable: true
    });
    JTurtle.prototype.setheading = function (angle) {
        this.dir = angle;
        return this;
    };
    JTurtle.prototype.clearPaths = function () {
        this.paths = [this.paths[this.paths.length - 1]];
        return this;
    };
    JTurtle.prototype.clear = function (x, y, width, height) {
        if (x === void 0) { x = 0; }
        if (y === void 0) { y = 0; }
        if (width === void 0) { width = this.width; }
        if (height === void 0) { height = this.height; }
        this._ctx.translate(-(this._origin.x + 0.5) * this.width, -(this._origin.y + 0.5) * this.height);
        this._ctx.clearRect(x, y, width, height);
        this._ctx.translate((this._origin.x + 0.5) * this.width, (this._origin.y + 0.5) * this.height);
        return this;
    };
    JTurtle.prototype.home = function () {
        this.x = this.width / 2;
        this.y = this.height / 2;
        this.dir = 0;
        return this;
    };
    JTurtle.prototype.toradians = function (angle) {
        return angle * ((Math.PI * 2) / 360);
    };
    JTurtle.prototype.circle = function (radius, extent, steps) {
        if (extent === void 0) { extent = 360; }
        if (!extent) {
            extent = 360;
        }
        extent = this.toradians(extent);
        if (!steps) {
            steps = Math.round(Math.abs(radius * extent * 8)) | 0;
            steps = Math.max(steps, 4);
        }
        var cx = this.x + radius * Math.cos(this.dir + Math.PI / 2);
        var cy = this.y + radius * Math.sin(this.dir + Math.PI / 2);
        var a1 = Math.atan2(this.y - cy, this.x - cx);
        var a2 = radius >= 0 ? a1 + extent : a1 - extent;
        for (var i = 0; i < steps; i++) {
            var p = i / (steps - 1);
            var a = a1 + (a2 - a1) * p;
            var x = cx + Math.abs(radius) * Math.cos(a);
            var y = cy + Math.abs(radius) * Math.sin(a);
            this.goto(x, y);
        }
        if (radius >= 0) {
            this.dir += extent;
        }
        else {
            this.dir -= extent;
        }
        return this;
    };
    Object.defineProperty(JTurtle.prototype, "width", {
        get: function () {
            return this._width;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(JTurtle.prototype, "height", {
        get: function () {
            return this._height;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(JTurtle.prototype, "dir", {
        get: function () {
            return this._dir;
        },
        set: function (dir) {
            this._dir = dir;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(JTurtle.prototype, "lineWidth", {
        get: function () {
            return this._lineWidth;
        },
        set: function (lineWidth) {
            this._lineWidth = lineWidth;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(JTurtle.prototype, "draw", {
        get: function () {
            return this._draw;
        },
        set: function (draw) {
            this._draw = draw;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(JTurtle.prototype, "x", {
        get: function () {
            return this._x;
        },
        set: function (x) {
            this._x = x;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(JTurtle.prototype, "y", {
        get: function () {
            return this._y;
        },
        set: function (y) {
            this._y = y;
        },
        enumerable: false,
        configurable: true
    });
    return JTurtle;
}());
export { JTurtle };
