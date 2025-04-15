// each point has a name, x and y coordinates, and a list of children nodes
export class Point {
    private name: string;
    private x: number;
    private y: number;
    //private connections: string[]; //??????

    constructor(name: string, x: number, y: number) {
        this.name = name;
        this.x = x;
        this.y = y;
    }

    static async makePointDB(name: string): Promise<Point> {
        const rawResponse = await fetch('/api/nodes', {
            method: 'GET',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name }),
        });

        const data = await rawResponse.json();
        return new Point(data.name, data.lat, data.lng);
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
