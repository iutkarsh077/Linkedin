import { Suspense } from "react";
import { Newspaper } from "lucide-react";
import { FeedNavbar } from "@/components/feed/FeedNavbar";
import { FeedLeftSidebar } from "@/components/feed/FeedLeftSidebar";
import { FeedRightSidebar } from "@/components/feed/FeedRightSidebar";
import { CreatePostBox } from "@/components/feed/CreatePostBox";
import { PostCard } from "@/components/feed/PostCard";
import { FeedPostHighlight } from "@/components/feed/FeedPostHighlight";

export function FeedPage({ user, posts }) {
  return (
    <div className="linkedin-page">
      <FeedNavbar user={user} />

      <Suspense fallback={null}>
        <FeedPostHighlight />
      </Suspense>

      <div className="mx-auto grid max-w-[1128px] grid-cols-1 gap-4 px-4 py-4 sm:px-6 sm:py-6 lg:grid-cols-[225px_minmax(0,555px)_300px]">
        <FeedLeftSidebar user={user} />

        <main className="min-w-0 space-y-2">
          <CreatePostBox user={user} />

          <div className="flex items-center justify-end gap-1 py-1 text-xs text-muted-foreground">
            <span>Sort by:</span>
            <span className="font-semibold text-foreground">Recent</span>
          </div>

          {posts.length === 0 ? (
            <div className="linkedin-card flex flex-col items-center p-8 text-center">
              <Newspaper className="mb-3 size-10 text-primary/60" aria-hidden />
              <p className="text-sm text-muted-foreground">
                No posts yet. Run{" "}
                <code className="rounded bg-muted px-1">npm run seed</code> to
                add sample posts, or create your first post above.
              </p>
            </div>
          ) : (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUserId={user.id}
                currentUser={user}
              />
            ))
          )}
        </main>

        <FeedRightSidebar />
      </div>
    </div>
  );
}
