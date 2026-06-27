import { RequestOptions, RequestOptionsWithoutBody } from "./request-options";

export type HttpClient = {
    get: <TResponse = unknown>(path: string, options?: RequestOptionsWithoutBody) => Promise<TResponse>;

    post: <TResponse = unknown>(path: string, options?: RequestOptions) => Promise<TResponse>; 

    put: <TResponse = unknown>(path: string, options?: RequestOptions) => Promise<TResponse>;

    delete: <TResponse = unknown>(path: string, options?: RequestOptions) => Promise<TResponse>;  
    
    patch: <TResponse = unknown>(path: string, options?: RequestOptions) => Promise<TResponse>;

    head: <TResponse = unknown>(path: string, options?: RequestOptionsWithoutBody) => Promise<TResponse>;

    options: <TResponse = unknown>(path: string, options?: RequestOptions) => Promise<TResponse>;
};

