import express from "express";
import {
  getComments,
  addComment,
  deleteComment,
} from "../controllers/comment.controller.js";
import protect from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/:pinId", getComments);
router.post("/:pinId", protect, addComment);
router.delete("/:id", protect, deleteComment);

export default router;
