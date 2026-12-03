/** Parses an API response object while requiring each caller to declare its payload shape. */
export async function readApiResponse<T extends object>(response: Response): Promise<T> {
  const payload: unknown = await response.json();
  if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
    throw new Error("The server returned an invalid response.");
  }
  return payload as T;
}
