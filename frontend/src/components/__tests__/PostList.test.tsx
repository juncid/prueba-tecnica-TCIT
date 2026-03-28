import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import postsReducer from "../../store/postsSlice";
import type { Post } from "../../types";
import PostList from "../PostList";

vi.mock("../../services/api", () => ({
  getPosts: vi.fn().mockResolvedValue([]),
  createPost: vi.fn(),
  deletePost: vi.fn(),
}));

const mockPosts: Post[] = [
  { id: 1, name: "First Post", description: "Desc 1", isActive: true, createdAt: "", updatedAt: "" },
  { id: 2, name: "Second Post", description: "Desc 2", isActive: true, createdAt: "", updatedAt: "" },
];

function renderWithState(preloadedPosts: Post[] = [], loading: 'idle' | 'pending' | 'succeeded' | 'failed' = 'idle', error: string | null = null) {
  const store = configureStore({
    reducer: { posts: postsReducer },
    preloadedState: {
      posts: { items: preloadedPosts, loading, error, filter: "" },
    },
  });
  render(
    <Provider store={store}>
      <PostList />
    </Provider>
  );
  return store;
}

describe("PostList", () => {
  it("renders post titles from the store", () => {
    renderWithState(mockPosts);
    expect(screen.getByText("First Post")).toBeInTheDocument();
    expect(screen.getByText("Second Post")).toBeInTheDocument();
  });

  it("shows empty state message when there are no posts", () => {
    renderWithState([]);
    // Ant Design Table renders an empty result; also our mobile branch renders "No hay posts."
    // The component conditionally shows "No hay posts." for mobile, but jsdom has no breakpoints —
    // Ant Design Grid useBreakpoint returns undefined values → isMobile is truthy
    expect(screen.getByText(/no hay posts/i)).toBeInTheDocument();
  });

  it("renders a delete button for each post", () => {
    renderWithState(mockPosts);
    const deleteButtons = screen.getAllByRole("button", { name: /eliminar/i });
    expect(deleteButtons).toHaveLength(mockPosts.length);
  });
});
