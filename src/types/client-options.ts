import { LoggingLevel } from "./logging";

export type ClientOptions = {
    baseUrl?: string;
    headers?: HeadersInit;
    timeout?: number;
    logging?: LoggingLevel;
};