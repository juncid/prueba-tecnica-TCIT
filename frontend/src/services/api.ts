import type { Post } from '../types';

const API_BASE = "/api/posts";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let detail: string | undefined;
    try {
      const body = await response.json();
      detail = body?.detail;
    } catch {
      // ignore parse errors
    }
    throw new Error(detail ?? `Request failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

async function safeFetch(input: RequestInfo, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error("No se puede conectar con el servidor. Verifica tu conexión.");
    }
    throw err;
  }
}

export const getPosts = async (): Promise<Post[]> => {
  const response = await safeFetch(API_BASE);
  return handleResponse<Post[]>(response);
};

export const createPost = async (postData: {
  name: string;
  description: string;
}): Promise<Post> => {
  const response = await safeFetch(API_BASE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(postData),
  });
  return handleResponse<Post>(response);
};

export const deletePost = async (id: number): Promise<Post> => {
  const response = await safeFetch(`${API_BASE}/${id}`, {
    method: "DELETE",
  });
  return handleResponse<Post>(response);
};