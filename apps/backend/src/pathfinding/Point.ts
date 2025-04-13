// each point has a name, x and y coordinates, and a list of children nodes
export class Point {
    private name: string;
    private x: number;
    private y: number;

    constructor(name: string, x: number, y: number) {
        this.name = name;
        this.x = x;
        this.y = y;
    }

    // get function for name
    getName(): string {
        return this.name;
    }

    getX(): number {
        return this.x;
    }

    getY(): number {
        return this.y;
    }
}
