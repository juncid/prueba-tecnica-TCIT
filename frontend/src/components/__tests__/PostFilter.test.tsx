import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import postsReducer from "../../store/postsSlice";
import PostFilter from "../PostFilter";

function renderWithStore() {
  const store = configureStore({ reducer: { posts: postsReducer } });
  render(
    <Provider store={store}>
      <PostFilter />
    </Provider>
  );
  return store;
}

describe("PostFilter", () => {
  it("renders a filter input", () => {
    renderWithStore();
    // Ant Design Input.Search renders an input element
    const input = screen.getByPlaceholderText(/filtrar por nombre/i);
    expect(input).toBeInTheDocument();
  });

  it("reflects the typed value in the input", async () => {
    const user = userEvent.setup();
    renderWithStore();

    const input = screen.getByPlaceholderText(/filtrar por nombre/i);
    await user.type(input, "hello");
    expect((input as HTMLInputElement).value).toBe("hello");
  });
});
