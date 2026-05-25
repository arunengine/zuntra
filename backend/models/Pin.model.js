import mongoose from "mongoose";

const pinSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title must be at most 100 characters"],
    },
    description: {
      type: String,
      default: "",
      maxlength: [500, "Description must be at most 500 characters"],
    },
    imageUrl: {
      type: String,
      required: [true, "Image is required"],
    },
    category: {
      type: String,
      enum: [
        "art",
        "photography",
        "food",
        "travel",
        "fashion",
        "technology",
        "nature",
        "design",
        "architecture",
        "other",
      ],
      default: "other",
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    savedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  { timestamps: true }
);

// Index for search
pinSchema.index({ title: "text", description: "text", tags: "text" });

const Pin = mongoose.model("Pin", pinSchema);
export default Pin;
