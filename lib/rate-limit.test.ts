import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@upstash/redis", () => ({ Redis: class {} }));
vi.mock("@upstash/ratelimit", () => ({
  Ratelimit: Object.assign(
    class {
      limit() {
        return Promise.reject(new Error("WRONGPASS invalid password"));
      }
    },
    { slidingWindow: () => ({}) },
  ),
}));

describe("createRateLimiter", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("falls back to the in-memory limiter when Redis rejects the credentials", async () => {
    vi.stubEnv("KV_REST_API_URL", "https://example.upstash.io");
    vi.stubEnv("KV_REST_API_TOKEN", "stale-token");
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { createRateLimiter } = await import("./rate-limit");
    const isRateLimited = createRateLimiter({ limit: 2, windowMs: 60_000, prefix: "test" });

    expect(await isRateLimited("1.2.3.4")).toBe(false);
    expect(await isRateLimited("1.2.3.4")).toBe(false);
    expect(await isRateLimited("1.2.3.4")).toBe(true);
  });
});
