import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { getPosts, createPost, deletePost } from "../api";

const mockFetch = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", mockFetch);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function makeOkResponse(data: unknown) {
  return Promise.resolve(
    new Response(JSON.stringify(data), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    })
  );
}

function makeErrorResponse(status: number, body: unknown) {
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/problem+json" },
    })
  );
}

describe("getPosts", () => {
  it("returns parsed posts array on 200", async () => {
    const posts = [{ id: 1, name: "Post", description: "Desc", createdAt: "", updatedAt: "" }];
    mockFetch.mockReturnValue(makeOkResponse(posts));

    const result = await getPosts();
    expect(result).toEqual(posts);
  });

  it("throws using detail field from RFC 7807 error body", async () => {
    mockFetch.mockReturnValue(makeErrorResponse(500, { detail: "Server exploded" }));
    await expect(getPosts()).rejects.toThrow("Server exploded");
  });

  it("throws generic message when detail is absent", async () => {
    mockFetch.mockReturnValue(makeErrorResponse(500, {}));
    await expect(getPosts()).rejects.toThrow(/Request failed/);
  });

  it("throws offline message on network failure", async () => {
    mockFetch.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(getPosts()).rejects.toThrow(/No se puede conectar/);
  });
});

describe("createPost", () => {
  it("returns created post on 201", async () => {
    const post = { id: 3, name: "New", description: "Desc", createdAt: "", updatedAt: "" };
    mockFetch.mockReturnValue(
      Promise.resolve(
        new Response(JSON.stringify(post), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        })
      )
    );

    const result = await createPost({ name: "New", description: "Desc" });
    expect(result).toEqual(post);
  });

  it("throws using detail field on 400 error", async () => {
    mockFetch.mockReturnValue(
      makeErrorResponse(400, { detail: "Title is required" })
    );
    await expect(createPost({ name: "", description: "" })).rejects.toThrow("Title is required");
  });
});

describe("deletePost", () => {
  it("returns deleted post on 200", async () => {
    const post = { id: 1, name: "Post", description: "Desc", createdAt: "", updatedAt: "" };
    mockFetch.mockReturnValue(makeOkResponse(post));

    const result = await deletePost(1);
    expect(result).toEqual(post);
  });

  it("throws offline message on network failure", async () => {
    mockFetch.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(deletePost(1)).rejects.toThrow(/No se puede conectar/);
  });
});
