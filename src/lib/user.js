import { connectDB } from "@/lib/db";
import User from "@/models/User";
import {
  isFollowing,
  getFollowStats,
} from "@/lib/follows";

export async function getUserProfile(userId, { viewerId } = {}) {
  await connectDB();
  const user = await User.findById(userId).select(
    "fullName email headline location company avatarUrl coverImageUrl createdAt"
  );

  if (!user) return null;

  const id = user._id.toString();
  const isOwnProfile = viewerId && viewerId === id;

  const [stats, following] = await Promise.all([
    getFollowStats(id),
    !isOwnProfile && viewerId
      ? isFollowing(viewerId, id)
      : Promise.resolve(false),
  ]);

  return {
    id,
    fullName: user.fullName,
    email: isOwnProfile ? user.email : undefined,
    headline: user.headline,
    location: user.location,
    company: user.company,
    avatarUrl: user.avatarUrl,
    coverImageUrl: user.coverImageUrl,
    memberSince: user.createdAt,
    isOwnProfile,
    isFollowing: following,
    followersCount: stats.followersCount,
    followingCount: stats.followingCount,
  };
}
