import Comment from "../models/Comment.model.js";
import Pin from "../models/Pin.model.js";

// @desc    Get comments for a pin
// @route   GET /api/comments/:pinId
export const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ pin: req.params.pinId })
      .populate("author", "username avatar fullName")
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a comment to a pin
// @route   POST /api/comments/:pinId
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;

    const pin = await Pin.findById(req.params.pinId);
    if (!pin) {
      return res.status(404).json({ message: "Pin not found" });
    }

    const comment = await Comment.create({
      text,
      author: req.user._id,
      pin: req.params.pinId,
    });

    const populatedComment = await Comment.findById(comment._id).populate(
      "author",
      "username avatar fullName"
    );

    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await Comment.findByIdAndDelete(req.params.id);

    res.json({ message: "Comment deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
