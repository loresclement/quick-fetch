import { ClientOptions } from "../types/client-options";
import { HttpClient } from "../types/http-client";
import { RequestOptions, RequestOptionsWithoutBody } from "../types/request-options";
import { request } from "./request";

export function createClient(options: ClientOptions = {}): HttpClient {

    if(options.logging) {
        console.log("HTTP Client created for url:", options.baseUrl);
    }

    return {
        get: <TResponse>(path: string, requestOptions?: RequestOptionsWithoutBody) => {
            return request<TResponse>("GET", path, options, requestOptions);
        },

        post: <TResponse>(path: string, requestOptions?: RequestOptions) => {
            return request<TResponse>("POST", path, options, requestOptions);
        },

        put: <TResponse>(path: string, requestOptions?: RequestOptions) => {
            return request<TResponse>("PUT", path, options, requestOptions);
        },

        delete: <TResponse>(path: string, requestOptions?: RequestOptions) => {
            return request<TResponse>("DELETE", path, options, requestOptions);
        },

        patch: <TResponse>(path: string, requestOptions?: RequestOptions) => {
            return request<TResponse>("PATCH", path, options, requestOptions);
        },

        head: <TResponse>(path: string, requestOptions?: RequestOptionsWithoutBody) => {
            return request<TResponse>("HEAD", path, options, requestOptions);
        },

        options: <TResponse>(path: string, requestOptions?: RequestOptions) => {
            return request<TResponse>("OPTIONS", path, options, requestOptions);
        }
    };
}