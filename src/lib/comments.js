import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Comment from "@/models/Comment";
import Post from "@/models/Post";
import { assertValidObjectId } from "@/lib/objectId";

const AUTHOR_FIELDS = "fullName headline avatarUrl";

export function serializeComment(comment) {
  const author = comment.author;
  return {
    id: comment._id.toString(),
    content: comment.content,
    createdAt: comment.createdAt,
    author: author
      ? {
          id: author._id?.toString(),
          fullName: author.fullName,
          headline: author.headline,
          avatarUrl: author.avatarUrl,
        }
      : null,
  };
}

export async function getCommentsByPost(postId, limit = 50) {
  assertValidObjectId(postId, "post id");

  await connectDB();
  const postExists = await Post.exists({ _id: postId });
  if (!postExists) {
    throw new Error("Post not found");
  }

  const comments = await Comment.find({ post: postId })
    .sort({ createdAt: 1 })
    .limit(limit)
    .populate("author", AUTHOR_FIELDS)
    .lean();

  return comments.map(serializeComment);
}

export async function createComment(postId, userId, content) {
  assertValidObjectId(postId, "post id");

  const trimmed = content?.trim();
  if (!trimmed) {
    throw new Error("Comment cannot be empty");
  }
  if (trimmed.length > 1000) {
    throw new Error("Comment must be 1000 characters or less");
  }

  await connectDB();

  const { runWithOptionalTransaction } = await import("@/lib/transactions");
  let comment;
  let commentsCount;

  await runWithOptionalTransaction(async (session) => {
    const findOpts = session ? { session } : {};
    const post = session
      ? await Post.findById(postId).session(session)
      : await Post.findById(postId);

    if (!post) {
      throw new Error("Post not found");
    }

    const createOpts = session ? { session } : {};
    const [created] = await Comment.create(
      [
        {
          post: postId,
          author: userId,
          content: trimmed,
        },
      ],
      createOpts
    );
    comment = created;

    await Post.updateOne(
      { _id: postId },
      { $inc: { commentsCount: 1 } },
      createOpts
    );

    commentsCount = (post.commentsCount || 0) + 1;
  });

  await comment.populate("author", AUTHOR_FIELDS);

  return {
    comment: serializeComment(comment.toObject()),
    commentsCount,
  };
}

export async function syncPostCommentsCount(postId) {
  await connectDB();
  const count = await Comment.countDocuments({ post: postId });
  await Post.findByIdAndUpdate(postId, { commentsCount: count });
  return count;
}
