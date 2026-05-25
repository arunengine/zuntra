import express from "express";
import {
  getUserProfile,
  updateProfile,
  toggleFollow,
  getUserPins,
  getUserSavedPins,
} from "../controllers/user.controller.js";
import protect from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";

const router = express.Router();

router.get("/:id", getUserProfile);
router.put("/profile", protect, upload.single("avatar"), updateProfile);
router.put("/:id/follow", protect, toggleFollow);
router.get("/:id/pins", getUserPins);
router.get("/:id/saved", getUserSavedPins);

export default router;
