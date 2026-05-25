import User from "../models/User.model.js";
import Pin from "../models/Pin.model.js";

// @desc    Get user profile
// @route   GET /api/users/:id
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select("-password")
      .populate("followers", "username avatar")
      .populate("following", "username avatar");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const pinsCount = await Pin.countDocuments({ creator: user._id });

    res.json({ ...user.toObject(), pinsCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
export const updateProfile = async (req, res) => {
  try {
    const { fullName, bio, username } = req.body;
    const updateData = {};

    if (fullName !== undefined) updateData.fullName = fullName;
    if (bio !== undefined) updateData.bio = bio;
    if (username) {
      const existing = await User.findOne({
        username,
        _id: { $ne: req.user._id },
      });
      if (existing) {
        return res.status(400).json({ message: "Username already taken" });
      }
      updateData.username = username;
    }

    // Handle avatar upload
    if (req.file) {
      updateData.avatar = `/uploads/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle follow a user
// @route   PUT /api/users/:id/follow
export const toggleFollow = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const currentUser = await User.findById(req.user._id);
    const isFollowing = currentUser.following.some(
      (id) => id.toString() === req.params.id
    );

    if (isFollowing) {
      await User.findByIdAndUpdate(req.user._id, {
        $pull: { following: req.params.id },
      });
      await User.findByIdAndUpdate(req.params.id, {
        $pull: { followers: req.user._id },
      });
    } else {
      await User.findByIdAndUpdate(req.user._id, {
        $addToSet: { following: req.params.id },
      });
      await User.findByIdAndUpdate(req.params.id, {
        $addToSet: { followers: req.user._id },
      });
    }

    const updatedTarget = await User.findById(req.params.id);

    res.json({
      isFollowing: !isFollowing,
      followersCount: updatedTarget.followers.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's created pins
// @route   GET /api/users/:id/pins
export const getUserPins = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const pins = await Pin.find({ creator: req.params.id })
      .populate("creator", "username avatar fullName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Pin.countDocuments({ creator: req.params.id });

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

// @desc    Get user's saved pins
// @route   GET /api/users/:id/saved
export const getUserSavedPins = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate({
      path: "savedPins",
      populate: {
        path: "creator",
        select: "username avatar fullName",
      },
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ pins: user.savedPins });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
