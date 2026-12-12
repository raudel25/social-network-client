import { afterEach, describe, expect, it, vi } from "vitest";
import { API, fail, http as mock, HttpResponse, ok, server } from "@/test/server";
import { ApiError, http, setUnauthorizedHandler } from "./http";

afterEach(() => setUnauthorizedHandler(undefined));

describe("http", () => {
  it("returns the data of the envelope", async () => {
    server.use(mock.get(`${API}/post/1`, () => ok({ id: 1 })));
    await expect(http.get("post/1")).resolves.toEqual({ id: 1 });
  });

  it("sends the stored token as a bearer token", async () => {
    sessionStorage.setItem("token", "abc");
    let authorization: string | null = null;
    server.use(
      mock.get(`${API}/post`, ({ request }) => {
        authorization = request.headers.get("Authorization");
        return ok();
      }),
    );

    await http.get("post");
    expect(authorization).toBe("Bearer abc");
  });

  it("leaves undefined values out of the query string", async () => {
    let search = "";
    server.use(
      mock.get(`${API}/post`, ({ request }) => {
        search = new URL(request.url).search;
        return ok();
      }),
    );

    await http.get("post", { limit: 10, cursor: undefined });
    expect(search).toBe("?limit=10");
  });

  it("throws the message of the API with the status", async () => {
    server.use(mock.get(`${API}/post/9`, () => fail(404, "Not found post")));

    const error = await http.get("post/9").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ message: "Not found post", status: 404 });
  });

  it("treats `ok: false` as an error even with a 200", async () => {
    server.use(mock.get(`${API}/post`, () => HttpResponse.json({ ok: false, message: "Nope" })));
    await expect(http.get("post")).rejects.toMatchObject({ message: "Nope", status: 200 });
  });

  it("reports an unreachable server with status 0", async () => {
    server.use(mock.get(`${API}/post`, () => HttpResponse.error()));
    await expect(http.get("post")).rejects.toMatchObject({ status: 0 });
  });

  it("calls the unauthorized handler on a 401 to a request with a token", async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    server.use(mock.get(`${API}/post`, () => fail(401, "Invalid token")));

    await http.get("post").catch(() => undefined);
    expect(handler).not.toHaveBeenCalled();

    localStorage.setItem("token", "expired");
    await http.get("post").catch(() => undefined);
    expect(handler).toHaveBeenCalledOnce();
  });
});
