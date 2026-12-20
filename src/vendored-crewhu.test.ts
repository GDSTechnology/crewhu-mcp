/**
 * GDS: smoke tests for the vendored Crewhu client (packages/node-crewhu).
 * The upstream package shipped no tests, so these pin the request shape the
 * MCP tools rely on: base URL, auth header, pagination and the query filter.
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { CrewhuClient, NotFoundError } from "@gdstechnology/node-crewhu";

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubFetch(status: number, body: unknown) {
  const fetchMock = vi.fn(async () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json" },
    })
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("vendored @gdstechnology/node-crewhu", () => {
  it("lists surveys with the token header, pagination and query filter", async () => {
    const fetchMock = stubFetch(200, {
      _links: { next: "x" },
      limit: 5,
      size: 1,
      total: 9,
      results: [{ _id: "s1", rating: "5" }],
    });
    const client = new CrewhuClient({ apiToken: "dummy-token" });
    const page = await client.surveys.list({ limit: 5, rating: "5" });

    expect(page.items).toEqual([{ _id: "s1", rating: "5" }]);
    expect(page.hasMore).toBe(true);
    expect(page.nextStep).toBe(2);
    expect(page.total).toBe(9);

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const u = new URL(url);
    expect(u.origin + u.pathname).toBe("https://api.crewhu.com/api/v1/survey/");
    expect(u.searchParams.get("limit")).toBe("5");
    expect(u.searchParams.get("step")).toBe("1");
    expect(JSON.parse(u.searchParams.get("query") || "{}")).toEqual({ rating: "5" });
    expect((init.headers as Record<string, string>)["X_CREWHU_APITOKEN"]).toBe("dummy-token");
  });

  it("maps a 404 to NotFoundError", async () => {
    stubFetch(404, { message: "nope" });
    const client = new CrewhuClient({ apiToken: "dummy-token", maxRetries: 1 });
    await expect(client.users.list()).rejects.toBeInstanceOf(NotFoundError);
  });
});
