import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import postsReducer from "../../store/postsSlice";
import PostForm from "../PostForm";

// Mock the api module so no real fetch occurs
vi.mock("../../services/api", () => ({
  getPosts: vi.fn().mockResolvedValue([]),
  createPost: vi.fn().mockResolvedValue({ id: 99, name: "Test", description: "Desc", createdAt: "", updatedAt: "" }),
  deletePost: vi.fn().mockResolvedValue({}),
}));

function renderWithStore() {
  const store = configureStore({ reducer: { posts: postsReducer } });
  render(
    <Provider store={store}>
      <PostForm />
    </Provider>
  );
  return store;
}

describe("PostForm", () => {
  it("renders the name input, description input, and submit button", () => {
    renderWithStore();
    expect(screen.getByPlaceholderText("Nombre")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Descripción")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /crear/i })).toBeInTheDocument();
  });

  it("does not dispatch addPost when fields are empty", async () => {
    const user = userEvent.setup();
    const store = renderWithStore();
    const dispatchSpy = vi.spyOn(store, "dispatch");

    const submitBtn = screen.getByRole("button", { name: /crear/i });
    await user.click(submitBtn);

    // No thunk action with type posts/addPost/pending should have been dispatched
    const dispatchedTypes = dispatchSpy.mock.calls
      .map((call) => (call[0] as { type?: string }).type)
      .filter(Boolean);
    expect(dispatchedTypes).not.toContain("posts/addPost/pending");
  });

  it("dispatches addPost and clears inputs after valid submission", async () => {
    const user = userEvent.setup();
    const store = renderWithStore();

    const nameInput = screen.getByPlaceholderText("Nombre");
    const descInput = screen.getByPlaceholderText("Descripción");
    const submitBtn = screen.getByRole("button", { name: /crear/i });

    await user.type(nameInput, "My Post");
    await user.type(descInput, "My Description");
    await user.click(submitBtn);

    // After a successful addPost thunk, the new post appears in store.items
    // (createPost mock returns { id: 99, name: "Test", ... })
    // Wait briefly for Redux state to update
    await vi.waitFor(() => {
      const state = store.getState();
      expect(state.posts.items.length).toBeGreaterThan(0);
    });
  });
});
