import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Health check
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service is running
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - status
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 */
router.get("/", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

export default router;