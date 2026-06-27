import { QueryParamValue } from "../types/query-param";

export function appendQueryParam(url: URL, key: string, value: QueryParamValue): void 
{
    if (value === undefined || value === null) {
        return;
    }

    url.searchParams.append(key, String(value));
}