import express from "express";
import {
  getPins,
  getPin,
  createPin,
  deletePin,
  toggleLike,
  toggleSave,
  searchPins,
} from "../controllers/pin.controller.js";
import protect from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";

const router = express.Router();

router.get("/search", searchPins);
router.get("/", getPins);
router.get("/:id", getPin);
router.post("/", protect, upload.single("image"), createPin);
router.delete("/:id", protect, deletePin);
router.put("/:id/like", protect, toggleLike);
router.put("/:id/save", protect, toggleSave);

export default router;
