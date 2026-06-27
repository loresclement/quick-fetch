import { QueryParams } from "../types/query-param";
import { appendQueryParam } from "./append-query-param";

export function buildUrl(baseUrl: string | undefined, path: string, query?: QueryParams): string 
{
    const url = new URL(path, baseUrl);

    if (query) {
        for (const [key, value] of Object.entries(query)) {
            if (Array.isArray(value)) {
                for (const item of value) {
                    appendQueryParam(url, key, item);
                }
            } else {
                appendQueryParam(url, key, value);
            }
        }
    }

    return url.toString();
}