import { describe, it, expect } from "vitest";
import postsReducer, {
  setFilter,
  fetchPosts,
  addPost,
  removePost,
} from "../postsSlice";
import type { Post } from "../../types";

const mockPost: Post = {
  id: 1,
  name: "Test Post",
  description: "Test Description",
  createdAt: "2026-01-01T00:00:00.000Z",
  isActive: true,
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const mockPost2: Post = {
  id: 2,
  name: "Another Post",
  description: "Another Description",
  createdAt: "2026-01-02T00:00:00.000Z",
  isActive: true,
  updatedAt: "2026-01-02T00:00:00.000Z",
};

const initialState = {
  items: [],
  loading: 'idle',
  error: null,
  filter: "",
};

const stateWithPosts = {
  items: [mockPost, mockPost2],
  loading: 'idle',
  error: null,
  filter: "",
};

describe("postsSlice", () => {
  describe("reducers", () => {
    it("should return the initial state", () => {
      expect(postsReducer(undefined, { type: "unknown" })).toEqual(initialState);
    });

    it("should handle setFilter", () => {
      const result = postsReducer(initialState, setFilter("test"));
      expect(result.filter).toBe("test");
    });

    it("should handle setFilter with empty string", () => {
      const stateWithFilter = { ...initialState, filter: "something" };
      const result = postsReducer(stateWithFilter, setFilter(""));
      expect(result.filter).toBe("");
    });
  });

  describe("fetchPosts", () => {
    it("should set loading to true on pending", () => {
      const result = postsReducer(initialState, fetchPosts.pending("", undefined));
      expect(result.loading).toBe('pending');
      expect(result.error).toBeNull();
    });

    it("should set items and loading to false on fulfilled", () => {
      const posts = [mockPost, mockPost2];
      const result = postsReducer(
        { ...initialState, loading: 'pending' },
        fetchPosts.fulfilled(posts, "", undefined)
      );
      expect(result.loading).toBe('succeeded');
      expect(result.items).toEqual(posts);
    });

    it("should set error on rejected", () => {
      const error = new Error("Network error");
      const result = postsReducer(
        { ...initialState, loading: 'pending' },
        fetchPosts.rejected(error, "", undefined)
      );
      expect(result.loading).toBe('failed');
      expect(result.error).toBe("Network error");
    });
  });

  describe("addPost", () => {
    it("should prepend the new post on fulfilled", () => {
      const newPost: Post = {
        id: 3,
        name: "New Post",
        description: "New Desc",
        createdAt: "2026-01-03T00:00:00.000Z",
        isActive: true,
        updatedAt: "2026-01-03T00:00:00.000Z",
      };
      const result = postsReducer(
        stateWithPosts,
        addPost.fulfilled(newPost, "", { name: "New Post", description: "New Desc" })
      );
      expect(result.items).toHaveLength(3);
      expect(result.items[0]).toEqual(newPost);
    });

    it("should set error on rejected", () => {
      const error = new Error("Failed to create");
      const result = postsReducer(
        stateWithPosts,
        addPost.rejected(error, "", { name: "x", description: "y" })
      );
      expect(result.error).toBe("Failed to create");
    });
  });

  describe("removePost", () => {
    it("should remove the post from items on fulfilled", () => {
      const result = postsReducer(
        stateWithPosts,
        removePost.fulfilled(mockPost, "", 1)
      );
      expect(result.items).toHaveLength(1);
      expect(result.items[0].id).toBe(2);
    });

    it("should set error on rejected", () => {
      const error = new Error("Failed to delete");
      const result = postsReducer(
        stateWithPosts,
        removePost.rejected(error, "", 1)
      );
      expect(result.error).toBe("Failed to delete");
    });
  });
});
