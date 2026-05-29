import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Follow from "@/models/Follow";
import User from "@/models/User";
import { assertValidObjectId } from "@/lib/objectId";

export async function isFollowing(followerId, followingId) {
  if (!followerId || !followingId || followerId === followingId) {
    return false;
  }

  await connectDB();
  const doc = await Follow.findOne({
    follower: followerId,
    following: followingId,
  });
  return !!doc;
}

export async function getFollowingSet(followerId, userIds) {
  if (!followerId || !userIds?.length) {
    return new Set();
  }

  await connectDB();
  const follows = await Follow.find({
    follower: followerId,
    following: { $in: userIds },
  }).select("following");

  return new Set(follows.map((f) => f.following.toString()));
}

export async function getFollowStats(userId) {
  await connectDB();
  const [followersCount, followingCount] = await Promise.all([
    Follow.countDocuments({ following: userId }),
    Follow.countDocuments({ follower: userId }),
  ]);
  return { followersCount, followingCount };
}

export async function toggleFollow(followerId, followingId) {
  assertValidObjectId(followingId, "user id");

  if (followerId === followingId) {
    throw new Error("You cannot follow yourself");
  }

  await connectDB();

  const targetExists = await User.exists({ _id: followingId });
  if (!targetExists) {
    throw new Error("User not found");
  }

  const existing = await Follow.findOne({
    follower: followerId,
    following: followingId,
  });

  if (existing) {
    await Follow.deleteOne({ _id: existing._id });
  } else {
    try {
      await Follow.create({ follower: followerId, following: followingId });
    } catch (error) {
      if (error?.code !== 11000) {
        throw error;
      }
    }
  }

  const stats = await getFollowStats(followingId);

  return {
    following: !existing,
    followersCount: stats.followersCount,
  };
}
