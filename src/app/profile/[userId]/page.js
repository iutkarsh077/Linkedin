import { notFound, redirect } from "next/navigation";
import mongoose from "mongoose";
import { getUserFromCookies } from "@/lib/session";
import { getUserProfile } from "@/lib/user";
import { getPostsByUser, getPostCountByUser } from "@/lib/posts";
import { ProfilePage } from "@/components/profile/ProfilePage";

export async function generateMetadata({ params }) {
  const { userId } = await params;
  const profile = await getUserProfile(userId);
  return {
    title: profile
      ? `${profile.fullName} | LinkedIn`
      : "Profile | LinkedIn",
  };
}

export default async function UserProfilePage({ params }) {
  const viewer = await getUserFromCookies();

  if (!viewer) {
    redirect("/login");
  }

  const { userId } = await params;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    notFound();
  }

  const profile = await getUserProfile(userId, { viewerId: viewer.id });

  if (!profile) {
    notFound();
  }

  const [posts, postCount] = await Promise.all([
    getPostsByUser(userId, 20, viewer.id),
    getPostCountByUser(userId),
  ]);

  return (
    <ProfilePage
      viewer={viewer}
      profile={profile}
      posts={posts}
      postCount={postCount}
    />
  );
}
