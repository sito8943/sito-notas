import { isHttpError } from "@sito/app-core";

import type { RequestIdError } from "./types";

/**
 * @param error - caught value
 * @returns the server's request id of a failed request, undefined when the
 *   error has none (network failure, error not from the API)
 */
export const errorIdOf = (error: unknown): string | undefined => {
  if (!isHttpError(error)) return undefined;
  const { requestId } = error as { requestId?: unknown };
  return typeof requestId === "string" && requestId ? requestId : undefined;
};

/**
 * Attaches the request id to an error (same object, so `instanceof` and
 * `status` keep working).
 * @returns the same error
 */
export const withRequestId = <E extends Error>(
  error: E,
  requestId: string,
): E & RequestIdError => {
  Object.defineProperty(error, "requestId", {
    value: requestId,
    enumerable: false,
  });
  return error as E & RequestIdError;
};
