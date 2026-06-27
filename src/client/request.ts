import { HttpError } from "../errors/http-error";
import { MalformedParamsError } from "../errors/malformed-params-error";
import { TimeoutError } from "../errors/timeout-error";
import { ClientOptions } from "../types/client-options";
import { RequestOptions } from "../types/request-options";
import { buildUrl } from "../utils/build-url";
import { logHttpStatus } from "../utils/log-color";
import { mergeAbortSignals } from "../utils/merge-headers";
import { parseResponseBody } from "../utils/parse-response-body";
import { HttpMethod } from "./http-methods";

export async function request<TResponse>(
    method: HttpMethod, 
    path: string, 
    clientOptions: ClientOptions, 
    requestOptions: RequestOptions = {}
): Promise<TResponse> 
{
    const url = buildUrl(clientOptions.baseUrl, path, requestOptions.query);
    const timeout = requestOptions.timeout ?? clientOptions.timeout;

    const controller = new AbortController();
    const timeoutId = timeout
        ? setTimeout(() => controller.abort(), timeout)
        : undefined;

    const signal = mergeAbortSignals(controller.signal, requestOptions.signal);

    const headers = new Headers(clientOptions.headers);

    if (requestOptions.headers) {
        new Headers(requestOptions.headers).forEach((value, key) => {
            headers.set(key, value);
        });
    }

    switch (clientOptions.logging) {
        case "basic":
            console.log(`${method} ${path} ${requestOptions.json ? "with JSON body" : ""} ${requestOptions.formdata ? "with FormData body" : ""}`);
            break;
        case "detailed":
            console.log(`${method} ${path} ${requestOptions.json ? JSON.stringify(requestOptions.json, null, 3) : ""} ${requestOptions.formdata ? console.log(Object.fromEntries(requestOptions.formdata.entries())) : ""}`);
            break;
        case "full":
            console.log(`${method} ${path} ${requestOptions.json ? JSON.stringify(requestOptions.json, null, 3) : ""} ${requestOptions.formdata ? console.log(Object.fromEntries(requestOptions.formdata.entries())) : ""}`);
            break;
        default:
            break;
    }

    const init: RequestInit = {
        method,
        headers,
        signal
    };

    if (requestOptions.json !== undefined && requestOptions.formdata !== undefined) {
        throw new MalformedParamsError()
    }

    if (requestOptions.json !== undefined) {
        headers.set("content-type", "application/json");
        init.body = JSON.stringify(requestOptions.json);
    }
    else if(requestOptions.formdata !== undefined) {
        init.body = requestOptions.formdata;
    }

    try {
        const startTime = performance.now();

        const response = await fetch(url, init);
        const body = await parseResponseBody(response);

        if (clientOptions.logging === "full") {
            const duration = Math.round(performance.now() - startTime);
            console.log(`Response ${method} ${path} -> ${logHttpStatus(response.status)} in ${duration}ms`);
        }

        if (!response.ok) {
            throw new HttpError({
                status: response.status,
                statusText: response.statusText,
                url,
                method,
                body
            });
        }

        return body as TResponse;
    } catch (error) {
        if (error instanceof HttpError) {
            throw error;
        }

        if (error instanceof DOMException && error.name === "AbortError" && timeout) {
            throw new TimeoutError(timeout);
        }

        throw error;
    } finally {
        if (timeoutId) {
            clearTimeout(timeoutId);
        }
    }
}