import { describe, expect, it, vi } from "vitest";
import { HttpError, isHttpError } from "@sito/app-core";

import { jsonResponse } from "@/test/http";

import { RequestIdHttpClient } from "./RequestIdHttpClient";
import { errorIdOf } from "./utils";

const failing = (id?: string) =>
  vi.fn().mockImplementation(async () => {
    const response = jsonResponse(500, "boom");
    if (id) response.headers.set("X-Request-Id", id);
    return response;
  });

describe("RequestIdHttpClient", () => {
  it("attaches the X-Request-Id of a failed response to the error", async () => {
    const client = new RequestIdHttpClient({
      baseUrl: "http://api.test",
      fetchFn: failing("req-123"),
    });

    const error = await client.get("/notes", { auth: false }).catch((e) => e);

    expect(isHttpError(error, 500)).toBe(true);
    expect(error).toBeInstanceOf(HttpError);
    expect(errorIdOf(error)).toBe("req-123");
  });

  it("leaves errors without the header untouched", async () => {
    const client = new RequestIdHttpClient({
      baseUrl: "http://api.test",
      fetchFn: failing(),
    });

    const error = await client.get("/notes", { auth: false }).catch((e) => e);

    expect(errorIdOf(error)).toBeUndefined();
  });

  it("does not mix ids of concurrent failures", async () => {
    let n = 0;
    const fetchFn = vi.fn().mockImplementation(async () => {
      const response = jsonResponse(500, "boom");
      response.headers.set("X-Request-Id", `id-${++n}`);
      return response;
    });
    const client = new RequestIdHttpClient({
      baseUrl: "http://api.test",
      fetchFn,
    });

    const [a, b] = await Promise.all([
      client.get("/a", { auth: false }).catch((e) => e),
      client.get("/b", { auth: false }).catch((e) => e),
    ]);

    expect(new Set([errorIdOf(a), errorIdOf(b)])).toEqual(
      new Set(["id-1", "id-2"]),
    );
  });
});

describe("errorIdOf", () => {
  it("is undefined for anything that is not an API error", () => {
    expect(errorIdOf(new Error("x"))).toBeUndefined();
    expect(errorIdOf(null)).toBeUndefined();
    expect(errorIdOf(new HttpError(0, "offline"))).toBeUndefined();
  });
});
