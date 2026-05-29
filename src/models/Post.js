import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
      type: String,
      required: [true, "Content is required"],
      maxlength: 3000,
    },
    imageUrl: { type: String },
    imagePublicId: { type: String },
    likesCount: { type: Number, default: 0 },
    likedBy: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      ],
      default: [],
    },
    commentsCount: { type: Number, default: 0 },
    repostsCount: { type: Number, default: 0 },
    isPromoted: { type: Boolean, default: false },
    likedByLabel: { type: String },
  },
  { timestamps: true }
);

postSchema.index({ createdAt: -1 });
postSchema.index({ author: 1, createdAt: -1 });

export default mongoose.models.Post || mongoose.model("Post", postSchema);
