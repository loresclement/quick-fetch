export class MalformedParamsError extends Error {
    public readonly name = "MalformedParamsError";

    constructor(message?: string) {
        super('Malformed parameters. You can use either "json" or "formdata" in the request options, but not both. ' + message);
    }
}