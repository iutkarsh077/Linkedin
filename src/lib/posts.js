import { connectDB } from "@/lib/db";
import Post from "@/models/Post";
import Comment from "@/models/Comment";
import {
  isCloudinaryUrl,
  deleteByPublicId,
  publicIdFromCloudinaryUrl,
} from "@/lib/cloudinary";
import { userLikedPost } from "@/lib/likes";
import { getFollowingSet } from "@/lib/follows";
import { assertValidObjectId } from "@/lib/objectId";
import { consumePendingUpload } from "@/lib/pendingUploads";

const AUTHOR_FIELDS = "fullName headline avatarUrl location company";

export async function getPostsByUser(userId, limit = 20, viewerId = null) {
  await connectDB();
  const posts = await Post.find({ author: userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("author", AUTHOR_FIELDS)
    .lean();

  const followingSet = await buildFollowingSet(posts, viewerId);
  return posts.map((post) => serializePost(post, viewerId, followingSet));
}

export async function getPostCountByUser(userId) {
  await connectDB();
  return Post.countDocuments({ author: userId });
}

export async function getFeedPosts(limit = 20, viewerId = null) {
  await connectDB();
  const posts = await Post.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("author", AUTHOR_FIELDS)
    .lean();

  const followingSet = await buildFollowingSet(posts, viewerId);
  return posts.map((post) => serializePost(post, viewerId, followingSet));
}

async function buildFollowingSet(posts, viewerId) {
  if (!viewerId) return new Set();
  const authorIds = [
    ...new Set(
      posts
        .map((p) => p.author?._id?.toString())
        .filter((id) => id && id !== viewerId)
    ),
  ];
  return getFollowingSet(viewerId, authorIds);
}

function resolveImagePublicId(userId, imageUrl) {
  if (!imageUrl) return undefined;

  const fromUpload = consumePendingUpload(userId, imageUrl);
  if (fromUpload) return fromUpload;

  return publicIdFromCloudinaryUrl(imageUrl) || undefined;
}

export async function deletePost(postId, userId) {
  assertValidObjectId(postId, "post id");

  await connectDB();
  const post = await Post.findById(postId);
  if (!post) {
    throw new Error("Post not found");
  }
  if (post.author.toString() !== userId) {
    throw new Error("Forbidden");
  }

  const imagePublicId = post.imagePublicId;
  const { runWithOptionalTransaction } = await import("@/lib/transactions");

  await runWithOptionalTransaction(async (session) => {
    const opts = session ? { session } : {};
    await Comment.deleteMany({ post: postId }, opts);
    const deleted = await Post.findByIdAndDelete(postId, opts);
    if (!deleted) {
      throw new Error("Post not found");
    }
  });

  if (imagePublicId) {
    await deleteByPublicId(imagePublicId);
  }

  return { id: postId };
}

export async function createPost(userId, { content, imageUrl }) {
  if (imageUrl && !isCloudinaryUrl(imageUrl)) {
    throw new Error("Invalid image URL");
  }

  const imagePublicId = imageUrl
    ? resolveImagePublicId(userId, imageUrl)
    : undefined;

  if (imageUrl && !imagePublicId) {
    throw new Error("Image must be uploaded through the app");
  }

  await connectDB();
  const post = await Post.create({
    author: userId,
    content: content?.trim() || "",
    imageUrl: imageUrl || undefined,
    imagePublicId,
  });

  await post.populate("author", AUTHOR_FIELDS);
  return serializePost(post.toObject(), userId, new Set());
}

export function serializePost(post, viewerId = null, followingSet = null) {
  const author = post.author;
  const likedByCurrentUser = userLikedPost(post, viewerId);
  const authorId = author?._id?.toString();
  const isFollowingAuthor =
    authorId &&
    viewerId &&
    authorId !== viewerId &&
    (followingSet ? followingSet.has(authorId) : false);

  return {
    id: post._id.toString(),
    content: post.content,
    imageUrl: post.imageUrl,
    likesCount: post.likesCount ?? 0,
    commentsCount: post.commentsCount ?? 0,
    repostsCount: post.repostsCount ?? 0,
    isPromoted: post.isPromoted ?? false,
    likedByLabel: post.likedByLabel,
    likedByCurrentUser,
    createdAt: post.createdAt,
    author: author
      ? {
          id: authorId,
          fullName: author.fullName,
          headline: author.headline,
          avatarUrl: author.avatarUrl,
          location: author.location,
          company: author.company,
          isFollowingByViewer: isFollowingAuthor,
        }
      : null,
  };
}
