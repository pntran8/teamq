// define queue type (and its methods)
export class Queue<Type> {
    private queue: Type[] = [];

    // adds item to the end of the queue
    enqueue(item: Type): void {
        this.queue.push(item);
    }

    // removes and returns the item at the front of the queue
    dequeue(): Type | undefined {
        return this.queue.shift();
    }

    // returns the item at the front of the queue
    peek(): Type | undefined {
        return this.queue[0];
    }

    // returns true if the queue contains the item, false otherwise
    contains(item: Type): boolean {
        return this.queue.includes(item);
    }

    // returns true if queue is empty, false otherwise
    isEmpty(): boolean {
        return this.queue.length === 0;
    }

    // returns the current size of the queue
    size(): number {
        return this.queue.length;
    }

    // clears everything from the queue
    clear(): void {
        this.queue = [];
    }

    // prints out each element of the queue
    printStack(): void {
        this.queue.forEach((item) => {
            console.log(item);
        });
    }
}
