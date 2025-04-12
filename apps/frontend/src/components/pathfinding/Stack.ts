// define all methods and their types for the stack class
interface StackInterface<Type> {
    push(item: Type): void;
    pop(): Type | undefined;
    peek(): Type | undefined;
    isEmpty(): boolean;
    isFull(): boolean;
    size(): number;
    printStack(): void;
}

// define stack type (and implement its methods)
class Stack<Type> implements StackInterface<Type> {
    private stack: Type[] = [];
    private stackSize: number;

    // set size when first created
    constructor(size: number) {
        this.stackSize = size;
    }

    // adds item to the top of the stack
    push(item: Type): void {
        if (this.stack.length === this.stackSize) {
            console.error("Stack overflow");
        }
        this.stack.push(item);
    }

    // removes and returns the item at the top of the stack
    pop(): Type | undefined {
        return this.stack.pop();
    }

    // returns the item at the top of the stack
    peek(): Type | undefined {
        return this.stack[this.stackSize - 1];
    }

    // returns true if stack is empty, false otherwise
    isEmpty(): boolean {
        return this.stack.length === 0;
    }

    // returns true if stack is full or overflowing, false otherwise
    isFull(): boolean {
        return this.stack.length >= this.stackSize;
    }

    // returns the current size of the stack
    size(): number {
        return this.stack.length;
    }

    // prints out each element of the stack
    printStack(): void {
        this.stack.forEach((item) => {
            console.log(item);
        })
    }
}
