export const SUPABASE_REQUEST_TIMEOUT_MS = 15_000;

/** Adds a finite deadline to Supabase requests while preserving caller cancellation. */
export function createSupabaseFetch(
  fetchImplementation: typeof fetch = fetch,
  timeoutMs = SUPABASE_REQUEST_TIMEOUT_MS
): typeof fetch {
  return (input, init) => {
    const timeoutSignal = AbortSignal.timeout(timeoutMs);
    const signal = init?.signal
      ? AbortSignal.any([init.signal, timeoutSignal])
      : timeoutSignal;

    return fetchImplementation(input, { ...init, signal });
  };
}

export const supabaseFetch = createSupabaseFetch();
