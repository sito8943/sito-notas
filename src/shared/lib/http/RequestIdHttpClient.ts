import { HttpClient, isHttpError } from "@sito/app-core";
import type { HttpClientOptions, RequestOptions } from "@sito/app-core";

import { REQUEST_ID_HEADER } from "./constants";
import { withRequestId } from "./utils";

/**
 * HttpClient that remembers the `X-Request-Id` header of failed responses and
 * attaches it to the HttpError as `requestId` (read it with `errorIdOf`).
 */
export class RequestIdHttpClient extends HttpClient {
  /** Request id of the last failed response, by request signal */
  private readonly failedIds: WeakMap<AbortSignal, string>;

  constructor(options: HttpClientOptions) {
    const failedIds = new WeakMap<AbortSignal, string>();
    const send = options.fetchFn ?? ((input, init) => fetch(input, init));
    super({
      ...options,
      fetchFn: async (input, init) => {
        const response = await send(input, init);
        const id = response.headers.get(REQUEST_ID_HEADER);
        if (!response.ok && id && init?.signal) failedIds.set(init.signal, id);
        return response;
      },
    });
    this.failedIds = failedIds;
  }

  override async request<T>(
    path: string,
    options: RequestOptions = {},
  ): Promise<T> {
    // The signal identifies this request (even when the caller has none)
    const signal = options.signal ?? new AbortController().signal;
    try {
      return await super.request<T>(path, { ...options, signal });
    } catch (error) {
      const id = this.failedIds.get(signal);
      if (id && isHttpError(error)) throw withRequestId(error, id);
      throw error;
    }
  }
}
