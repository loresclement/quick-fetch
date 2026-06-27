export class TimeoutError extends Error {
    public readonly name = "TimeoutError";

    constructor(timeout: number) {
        super(`Request timed out after ${timeout}ms`);
    }
}