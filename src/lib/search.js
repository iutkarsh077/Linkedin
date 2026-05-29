import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Post from "@/models/Post";

const AUTHOR_FIELDS = "fullName headline avatarUrl location company";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function searchUsers(query, limit = 10) {
  const trimmed = query?.trim();
  if (!trimmed || trimmed.length < 2) {
    return [];
  }

  await connectDB();
  const pattern = new RegExp(escapeRegex(trimmed), "i");

  const users = await User.find({
    $or: [
      { fullName: pattern },
      { headline: pattern },
      { company: pattern },
      { location: pattern },
    ],
  })
    .select("fullName headline avatarUrl location company")
    .limit(limit)
    .lean();

  return users.map((u) => ({
    id: u._id.toString(),
    fullName: u.fullName,
    headline: u.headline,
    avatarUrl: u.avatarUrl,
    location: u.location,
    company: u.company,
  }));
}

export async function searchPosts(query, limit = 10) {
  const trimmed = query?.trim();
  if (!trimmed || trimmed.length < 2) {
    return [];
  }

  await connectDB();
  const pattern = new RegExp(escapeRegex(trimmed), "i");

  const posts = await Post.find({ content: pattern })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("author", AUTHOR_FIELDS)
    .lean();

  return posts.map((p) => ({
    id: p._id.toString(),
    content: p.content,
    imageUrl: p.imageUrl,
    createdAt: p.createdAt,
    author: p.author
      ? {
          id: p.author._id.toString(),
          fullName: p.author.fullName,
          headline: p.author.headline,
          avatarUrl: p.author.avatarUrl,
        }
      : null,
  }));
}

export async function searchAll(query, limits = { users: 10, posts: 10 }) {
  const [users, posts] = await Promise.all([
    searchUsers(query, limits.users),
    searchPosts(query, limits.posts),
  ]);
  return { users, posts };
}
