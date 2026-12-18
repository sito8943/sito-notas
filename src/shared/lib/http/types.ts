import type { HttpError } from "@sito/app-core";

/** An HttpError that carries the server's id for the failed request */
export type RequestIdError = HttpError & { readonly requestId: string };
