import { QueryParams } from "./query-param";

export type RequestOptions = {
    headers?: HeadersInit;
    query?: QueryParams;
    json?: unknown;
    formdata?: FormData;
    timeout?: number;
    signal?: AbortSignal;
};

export type RequestOptionsWithoutBody = Omit<RequestOptions, "json" | "formdata">;