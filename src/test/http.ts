/**
 * @param status - HTTP status
 * @param body - JSON body (or raw string)
 * @returns a fetch Response
 */
export const jsonResponse = (status: number, body?: unknown): Response =>
  new Response(
    body === undefined
      ? null
      : typeof body === "string"
        ? body
        : JSON.stringify(body),
    {
      status,
      headers: { "Content-Type": "application/json" },
    },
  );
