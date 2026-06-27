export function mergeAbortSignals(internalSignal: AbortSignal, externalSignal?: AbortSignal): AbortSignal 
{
    if (!externalSignal) {
        return internalSignal;
    }

    if (externalSignal.aborted) {
        return externalSignal;
    }

    const controller = new AbortController();

    const abort = () => controller.abort();

    internalSignal.addEventListener("abort", abort, { once: true });
    externalSignal.addEventListener("abort", abort, { once: true });

    return controller.signal;
}