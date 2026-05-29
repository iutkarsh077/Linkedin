import { FeedNavbar } from "@/components/feed/FeedNavbar";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileAbout } from "@/components/profile/ProfileAbout";
import { ProfileActivity } from "@/components/profile/ProfileActivity";

export function ProfilePage({ viewer, profile, posts, postCount }) {
  return (
    <div className="linkedin-page">
      <FeedNavbar user={viewer} activePath="profile" />

      <div className="mx-auto max-w-[1128px] px-4 py-4 sm:px-6 sm:py-6">
        <ProfileHeader profile={profile} postCount={postCount} />

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[300px_minmax(0,1fr)]">
          <div className="space-y-4">
            <ProfileAbout profile={profile} />
          </div>
          <ProfileActivity
            profile={profile}
            posts={posts}
            currentUserId={viewer.id}
            currentUser={viewer}
          />
        </div>
      </div>
    </div>
  );
}
