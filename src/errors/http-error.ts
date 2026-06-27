import { HttpMethod } from "../client/http-methods";

export class HttpError<TBody = unknown> extends Error {
    public readonly name = "HttpError";
    public readonly status: number;
    public readonly statusText: string;
    public readonly url: string;
    public readonly method: HttpMethod;
    public readonly body: TBody;

    constructor(params: {
        status: number;
        statusText: string;
        url: string;
        method: HttpMethod;
        body: TBody;
    }) {
        super(`HTTP ${params.status} ${params.statusText}`);

        this.status = params.status;
        this.statusText = params.statusText;
        this.url = params.url;
        this.method = params.method;
        this.body = params.body;
    }
}