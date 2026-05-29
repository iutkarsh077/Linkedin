import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Post from "@/models/Post";
import { assertValidObjectId } from "@/lib/objectId";

const AUTHOR_FIELDS = "fullName headline avatarUrl location company";

function getLikedByList(post) {
  return Array.isArray(post.likedBy) ? post.likedBy : [];
}

function idsMatch(a, b) {
  return a.toString() === b.toString();
}

export function userLikedPost(post, userId) {
  if (!userId) return false;
  const likedBy = getLikedByList(post);
  if (!likedBy.length) return false;
  return likedBy.some((id) => idsMatch(id, userId));
}

export async function togglePostLike(postId, userId) {
  assertValidObjectId(postId, "post id");

  await connectDB();
  const userObjectId = new mongoose.Types.ObjectId(userId);

  const existing = await Post.findById(postId).select("likedBy");
  if (!existing) {
    throw new Error("Post not found");
  }

  const alreadyLiked = getLikedByList(existing).some((id) =>
    idsMatch(id, userObjectId)
  );

  let post;
  if (alreadyLiked) {
    post = await Post.findOneAndUpdate(
      { _id: postId, likedBy: userObjectId },
      {
        $pull: { likedBy: userObjectId },
        $inc: { likesCount: -1 },
      },
      { new: true }
    );
  } else {
    post = await Post.findOneAndUpdate(
      { _id: postId, likedBy: { $ne: userObjectId } },
      {
        $addToSet: { likedBy: userObjectId },
        $inc: { likesCount: 1 },
      },
      { new: true }
    );
  }

  if (!post) {
    post = await Post.findById(postId);
    if (!post) {
      throw new Error("Post not found");
    }
  }

  if ((post.likesCount ?? 0) < 0) {
    post.likesCount = 0;
    await post.save();
  }

  await post.populate("author", AUTHOR_FIELDS);

  const liked = getLikedByList(post).some((id) => idsMatch(id, userObjectId));

  return {
    post,
    liked,
    likesCount: post.likesCount ?? 0,
  };
}
