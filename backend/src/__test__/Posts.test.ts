import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../App";

// Mock the Post model
vi.mock("../models/Post", () => {
  const mockPosts = [
    {
      id: 1,
      name: "Test Post",
      description: "Test Description",
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      toJSON() {
        return { id: this.id, name: this.name, description: this.description, isActive: this.isActive, createdAt: this.createdAt, updatedAt: this.updatedAt };
      },
    },
    {
      id: 2,
      name: "Another Post",
      description: "Another Description",
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      toJSON() {
        return { id: this.id, name: this.name, description: this.description, isActive: this.isActive, createdAt: this.createdAt, updatedAt: this.updatedAt };
      },
    },
  ];

  return {
    default: {
      findAll: vi.fn().mockImplementation((options: any) => {
        const posts = mockPosts.filter(p => p.isActive === true);
        return Promise.resolve(posts);
      }),
      create: vi.fn().mockImplementation((data: { name: string; description: string }) =>
        Promise.resolve({
          id: 3,
          ...data,
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          toJSON() {
            return { id: 3, ...data, isActive: true, createdAt: this.createdAt, updatedAt: this.updatedAt };
          },
        })
      ),
      findByPk: vi.fn().mockImplementation((id: number) => {
        const post = mockPosts.find((p) => p.id === id);
        if (!post) return Promise.resolve(null);
        return Promise.resolve({
          ...post,
          update: vi.fn().mockImplementation((data: any) => {
            if (data.isActive !== undefined) {
              post.isActive = data.isActive;
            }
            return Promise.resolve(post);
          }),
          toJSON() {
            return { id: post.id, name: post.name, description: post.description, isActive: post.isActive, createdAt: post.createdAt, updatedAt: post.updatedAt };
          },
        });
      }),
    },
  };
});

// Mock swagger-jsdoc to avoid file system issues in tests
vi.mock("swagger-jsdoc", () => ({
  default: vi.fn().mockReturnValue({ openapi: "3.0.0", info: {}, paths: {} }),
}));

describe("Posts API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /api/posts", () => {
    it("should return all active posts with status 200", async () => {
      const res = await request(app).get("/api/posts");

      expect(res.status).toBe(200);
      expect(res.body).toBeInstanceOf(Array);
      expect(res.body).toHaveLength(2);
      expect(res.body[0]).toHaveProperty("name", "Test Post");
      expect(res.body[0]).toHaveProperty("isActive", true);
    });
  });

  describe("POST /api/posts", () => {
    it("should create a post and return 201", async () => {
      const newPost = { name: "New Post", description: "New Description" };
      const res = await request(app).post("/api/posts").send(newPost);

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty("id", 3);
      expect(res.body).toHaveProperty("name", "New Post");
      expect(res.body).toHaveProperty("description", "New Description");
      expect(res.body).toHaveProperty("isActive", true);
    });

    it("should return 400 when name is missing", async () => {
      const res = await request(app)
        .post("/api/posts")
        .send({ description: "No name" });

      expect(res.status).toBe(400);
      expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
      expect(res.body).toHaveProperty("detail");
      expect(res.body).toHaveProperty("type");
      expect(res.body).toHaveProperty("status", 400);
    });

    it("should return 400 when description is missing", async () => {
      const res = await request(app)
        .post("/api/posts")
        .send({ name: "No description" });

      expect(res.status).toBe(400);
      expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
      expect(res.body).toHaveProperty("detail");
    });

    it("should return 400 when body is empty", async () => {
      const res = await request(app).post("/api/posts").send({});

      expect(res.status).toBe(400);
      expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
      expect(res.body).toHaveProperty("detail");
    });

    it("should return 400 when name is blank (whitespace only)", async () => {
      const res = await request(app)
        .post("/api/posts")
        .send({ name: "   ", description: "valid description" });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("detail");
    });

    it("should return 400 when description is blank (whitespace only)", async () => {
      const res = await request(app)
        .post("/api/posts")
        .send({ name: "valid name", description: "   " });

      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty("detail");
    });
  });

  describe("DELETE /api/posts/:id", () => {
    it("should soft delete an existing post and return 200", async () => {
      const res = await request(app).delete("/api/posts/1");

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("id", 1);
      expect(res.body).toHaveProperty("name", "Test Post");
      expect(res.body).toHaveProperty("isActive", false);
    });

    it("should return 404 for non-existent post", async () => {
      const res = await request(app).delete("/api/posts/999");

      expect(res.status).toBe(404);
      expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
      expect(res.body).toHaveProperty("type", "/problems/not-found");
      expect(res.body).toHaveProperty("detail");
    });

    it("should return 400 for invalid ID", async () => {
      const res = await request(app).delete("/api/posts/abc");

      expect(res.status).toBe(400);
      expect(res.headers["content-type"]).toMatch(/application\/problem\+json/);
      expect(res.body).toHaveProperty("detail");
    });
  });

});
