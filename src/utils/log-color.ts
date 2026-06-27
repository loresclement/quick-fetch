export function logHttpStatus(status: number): string 
{
    const reset = "\x1b[0m";

    if (status >= 200 && status < 300) {
        return `\x1b[32m${status}${reset}`;
    }

    if (status >= 300 && status < 400) {
        return `\x1b[36m${status}${reset}`;
    }

    if (status >= 400 && status < 500) {
        return `\x1b[33m${status}${reset}`;
    }

    return `\x1b[31m${status}${reset}`;
}