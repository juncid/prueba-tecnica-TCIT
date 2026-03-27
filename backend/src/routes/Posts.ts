import { Router, Request, Response } from "express";
import Post from "../models/Post";
import { AppError } from "../utils/AppError";
import { AsyncHandler } from "../utils/AsyncHandler";

const router = Router();


/**
 * @swagger
 * /api/posts:
 *   get:
 *     summary: List all active posts
 *     description: Returns all posts where isActive is true, ordered by creation date descending.
 *     tags: [Posts]
 *     responses:
 *       200:
 *         description: Array of active posts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Post'
 *       503:
 *         description: Database unavailable
 *         content:
 *           application/problem+json:
 *             schema:
 *               $ref: '#/components/schemas/ProblemDetail'
 */
router.get("/", AsyncHandler(async (req: Request, res: Response) => {
  const posts = await Post.findAll({
    where: { isActive: true },
    order: [["createdAt", "DESC"]],
  });
  res.json(posts);
}));



/**
 * @swagger
 * /api/posts:
 *   post:
 *     summary: Create a post
 *     description: Creates a new post. Both name and description are required and must not be blank.
 *     tags: [Posts]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - description
 *             properties:
 *               name:
 *                 type: string
 *                 example: My first post
 *               description:
 *                 type: string
 *                 example: This is a great post about something interesting.
 *     responses:
 *       201:
 *         description: Post created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Post'
 *       400:
 *         description: Validation error — name or description is missing or blank
 *         content:
 *           application/problem+json:
 *             schema:
 *               $ref: '#/components/schemas/ProblemDetail'
 *             example:
 *               type: /problems/bad-request
 *               title: Bad Request
 *               status: 400
 *               detail: Both name and description are required
 *               instance: /api/posts
 *       503:
 *         description: Database unavailable
 *         content:
 *           application/problem+json:
 *             schema:
 *               $ref: '#/components/schemas/ProblemDetail'
 */
router.post("/", AsyncHandler(async (req: Request, res: Response) => {
  const { name, description } = req.body;
  if (!name?.trim() || !description?.trim()) {
    throw new AppError("Both name and description are required", 400, "/problems/bad-request", "Bad Request");
  }
  const post = await Post.create({
    name, description,
    isActive: true
  });
  res.status(201).json(post);
}));


/**
 * @swagger
 * /api/posts/{id}:
 *   delete:
 *     summary: Soft-delete a post
 *     description: Sets isActive to false. The post is NOT permanently removed and can be restored. Returns 404 if the post is already inactive.
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Post ID
 *     responses:
 *       200:
 *         description: Post soft-deleted (isActive is now false)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Post'
 *       400:
 *         description: Invalid post ID (non-numeric)
 *         content:
 *           application/problem+json:
 *             schema:
 *               $ref: '#/components/schemas/ProblemDetail'
 *       404:
 *         description: Post not found or already inactive
 *         content:
 *           application/problem+json:
 *             schema:
 *               $ref: '#/components/schemas/ProblemDetail'
 *       503:
 *         description: Database unavailable
 *         content:
 *           application/problem+json:
 *             schema:
 *               $ref: '#/components/schemas/ProblemDetail'
 */
router.delete("/:id", 
  AsyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string, 10);

  if (isNaN(id)) {
    throw new AppError("Invalid post ID", 400, "/problems/bad-request", "Bad Request");
  }

  const post = await Post.findByPk(id);
  if (!post || !post.isActive) {
    throw new AppError("Post not found", 404, "/problems/not-found", "Not Found");
  }
  await post.update({ isActive: false });
  res.json(post);
}));

export default router;