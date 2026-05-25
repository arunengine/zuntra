import Pin from "../models/Pin.model.js";
import User from "../models/User.model.js";

// @desc    Get all pins (paginated feed)
// @route   GET /api/pins
export const getPins = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const category = req.query.category;
    const skip = (page - 1) * limit;

    const filter = {};
    if (category && category !== "all") {
      filter.category = category;
    }

    const pins = await Pin.find(filter)
      .populate("creator", "username avatar fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Pin.countDocuments(filter);

    res.json({
      pins,
      page,
      totalPages: Math.ceil(total / limit),
      total,
      hasMore: page * limit < total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single pin
// @route   GET /api/pins/:id
export const getPin = async (req, res) => {
  try {
    const pin = await Pin.findById(req.params.id)
      .populate("creator", "username avatar fullName bio followers")
      .populate({
        path: "likes",
        select: "username avatar",
      });

    if (!pin) {
      return res.status(404).json({ message: "Pin not found" });
    }

    res.json(pin);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a pin
// @route   POST /api/pins
export const createPin = async (req, res) => {
  try {
    const { title, description, category, tags } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "Please upload an image" });
    }

    const imageUrl = `/uploads/${req.file.filename}`;

    const pin = await Pin.create({
      title,
      description,
      imageUrl,
      category: category || "other",
      creator: req.user._id,
      tags: tags ? tags.split(",").map((tag) => tag.trim()) : [],
    });

    const populatedPin = await Pin.findById(pin._id).populate(
      "creator",
      "username avatar fullName"
    );

    res.status(201).json(populatedPin);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a pin
// @route   DELETE /api/pins/:id
export const deletePin = async (req, res) => {
  try {
    const pin = await Pin.findById(req.params.id);
    if (!pin) {
      return res.status(404).json({ message: "Pin not found" });
    }

    if (pin.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await Pin.findByIdAndDelete(req.params.id);

    // Remove from users' savedPins
    await User.updateMany(
      { savedPins: req.params.id },
      { $pull: { savedPins: req.params.id } }
    );

    res.json({ message: "Pin deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle like on a pin
// @route   PUT /api/pins/:id/like
export const toggleLike = async (req, res) => {
  try {
    const pin = await Pin.findById(req.params.id);
    if (!pin) {
      return res.status(404).json({ message: "Pin not found" });
    }

    const userId = req.user._id;
    const isLiked = pin.likes.some(
      (id) => id.toString() === userId.toString()
    );

    if (isLiked) {
      await Pin.findByIdAndUpdate(req.params.id, {
        $pull: { likes: userId },
      });
    } else {
      await Pin.findByIdAndUpdate(req.params.id, {
        $addToSet: { likes: userId },
      });
    }

    const updatedPin = await Pin.findById(req.params.id);

    res.json({
      likes: updatedPin.likes,
      likesCount: updatedPin.likes.length,
      isLiked: !isLiked,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle save a pin
// @route   PUT /api/pins/:id/save
export const toggleSave = async (req, res) => {
  try {
    const pin = await Pin.findById(req.params.id);
    if (!pin) {
      return res.status(404).json({ message: "Pin not found" });
    }

    const userId = req.user._id;
    const user = await User.findById(userId);
    const isSaved = user.savedPins.some(
      (id) => id.toString() === req.params.id
    );

    if (isSaved) {
      await User.findByIdAndUpdate(userId, {
        $pull: { savedPins: req.params.id },
      });
      await Pin.findByIdAndUpdate(req.params.id, {
        $pull: { savedBy: userId },
      });
    } else {
      await User.findByIdAndUpdate(userId, {
        $addToSet: { savedPins: req.params.id },
      });
      await Pin.findByIdAndUpdate(req.params.id, {
        $addToSet: { savedBy: userId },
      });
    }

    const updatedPin = await Pin.findById(req.params.id);

    res.json({
      isSaved: !isSaved,
      savedCount: updatedPin.savedBy.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Search pins
// @route   GET /api/pins/search
export const searchPins = async (req, res) => {
  try {
    const { q, category } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const filter = {};

    if (q) {
      filter.$text = { $search: q };
    }

    if (category && category !== "all") {
      filter.category = category;
    }

    const pins = await Pin.find(filter)
      .populate("creator", "username avatar fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Pin.countDocuments(filter);

    res.json({
      pins,
      page,
      totalPages: Math.ceil(total / limit),
      total,
      hasMore: page * limit < total,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
