import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Posts API",
      version: "1.0.0",
      description: "REST API for managing posts - TCIT Technical Challenge. Posts are soft-deleted using the isActive flag, not permanently removed from the database.",
    },
    servers: [
      {
        url: "http://localhost:3001",
        description: "Development server",
      },
    ],
    tags: [
      { name: "Posts", description: "Post management endpoints" },
      { name: "Health", description: "Service health check" },
    ],
    components: {
      schemas: {
        Post: {
          type: "object",
          required: ["id", "name", "description", "isActive", "createdAt", "updatedAt"],
          properties: {
            id: {
              type: "integer",
              description: "Auto-generated post ID",
              example: 1,
            },
            name: {
              type: "string",
              description: "Post name",
              example: "My First Post",
            },
            description: {
              type: "string",
              description: "Post description",
              example: "This is the post content",
            },
            isActive: {
              type: "boolean",
              description: "Indicates if the post is active (not deleted)",
              example: true,
            },
            createdAt: {
              type: "string",
              format: "date-time",
              description: "Creation timestamp",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
              description: "Last update timestamp",
            },
          },
        },
        ProblemDetail: {
          type: "object",
          description: "RFC 7807 Problem Details for HTTP APIs",
          required: ["type", "title", "status", "detail", "instance"],
          properties: {
            type:     { type: "string",  description: "URI reference identifying the problem type", example: "/problems/not-found" },
            title:    { type: "string",  description: "Human-readable summary of the problem", example: "Not Found" },
            status:   { type: "integer", description: "HTTP status code", example: 404 },
            detail:   { type: "string",  description: "Human-readable explanation specific to this occurrence", example: "Post not found" },
            instance: { type: "string",  description: "URI reference of the specific request that triggered the problem", example: "/api/posts/99" },
          },
        },
      },
    },
  },
  apis: ["./dist/routes/*.js"],
};

export const swaggerSpec = swaggerJsdoc(options);
