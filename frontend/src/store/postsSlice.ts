import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { getPosts, createPost as apiCreatePost, deletePost as apiDeletePost } from "../services/api";
import type { Post } from "../types";

interface PostsState {
  items: Post[];
  loading: 'idle' | 'pending' | 'succeeded' | 'failed';
  error: string | null;
  filter: string;
}

const initialState: PostsState = {
  items: [],
  loading: 'idle',
  error: null,
  filter: "",
};

export const fetchPosts = createAsyncThunk("posts/fetchPosts", async () => {
  const posts = await getPosts();
  return posts;
});

export const addPost = createAsyncThunk(
  "posts/addPost",
  async (postData: { name: string; description: string }) => {
    const post = await apiCreatePost(postData);
    return post;
  }
);

export const removePost = createAsyncThunk(
  "posts/removePost",
  async (id: number) => {
    const post = await apiDeletePost(id);
    return post;
  }
);

const postsSlice = createSlice({
  name: "posts",
  initialState,
  reducers: {
    setFilter(state, action: PayloadAction<string>) {
      state.filter = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Fetch posts
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.loading = 'pending';
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.loading = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.loading = 'failed';
        state.error = action.error.message || "Failed to fetch posts";
      });

    // Add post
    builder
      .addCase(addPost.pending, (state) => {
        state.loading = 'pending';
        state.error = null;
      })
      .addCase(addPost.fulfilled, (state, action) => {
        state.loading = 'succeeded';
        state.items.unshift(action.payload);
      })
      .addCase(addPost.rejected, (state, action) => {
        state.loading = 'failed';
        state.error = action.error.message || "Failed to create post";
      });

    // Remove post
    builder
      .addCase(removePost.pending, (state) => {
        state.loading = 'pending';
        state.error = null;
      })
      .addCase(removePost.fulfilled, (state, action) => {
        state.loading = 'succeeded';
        state.items = state.items.filter(
          (post) => post.id !== action.payload.id
        );
      })
      .addCase(removePost.rejected, (state, action) => {
        state.loading = 'failed';
        state.error = action.error.message || "Failed to delete post";
      });
  },
});

export const { setFilter } = postsSlice.actions;
export default postsSlice.reducer;
