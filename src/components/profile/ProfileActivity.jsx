import { PostCard } from "@/components/feed/PostCard";
import { Card, CardContent } from "@/components/ui/card";

export function ProfileActivity({
  profile,
  posts,
  currentUserId,
  currentUser,
}) {
  return (
    <section className="space-y-2">
      <Card className="linkedin-card">
        <CardContent className="border-b border-border px-4 py-3">
          <h2 className="text-lg font-semibold">Activity</h2>
          <p className="text-sm text-muted-foreground">
            {profile.isOwnProfile ? "Your" : `${profile.fullName}'s`} posts and
            shares
          </p>
        </CardContent>
      </Card>

      {posts.length === 0 ? (
        <Card className="linkedin-card p-8 text-center">
          <p className="text-sm text-muted-foreground">
            {profile.isOwnProfile
              ? "You haven't posted yet. Share an update from your home feed."
              : "No posts to show yet."}
          </p>
        </Card>
      ) : (
        posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            currentUserId={currentUserId}
            currentUser={currentUser}
          />
        ))
      )}
    </section>
  );
}
