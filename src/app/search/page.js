import { redirect } from "next/navigation";
import Link from "next/link";
import { getUserFromCookies } from "@/lib/session";
import { getUserProfile } from "@/lib/user";
import { searchAll } from "@/lib/search";
import { FeedNavbar } from "@/components/feed/FeedNavbar";
import { UserAvatar } from "@/components/feed/UserAvatar";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = {
  title: "Search | LinkedIn",
};

export default async function SearchPage({ searchParams }) {
  const sessionUser = await getUserFromCookies();
  if (!sessionUser) {
    redirect("/login");
  }

  const params = await searchParams;
  const q = (params.q || "").trim();

  const [profile, results] = await Promise.all([
    getUserProfile(sessionUser.id, { viewerId: sessionUser.id }),
    q.length >= 2 ? searchAll(q, { users: 20, posts: 20 }) : { users: [], posts: [] },
  ]);

  const user = { ...sessionUser, ...profile };

  return (
    <div className="linkedin-page">
      <FeedNavbar user={user} activePath="search" />

      <main className="mx-auto max-w-[1128px] px-4 py-4 sm:px-6 sm:py-6">
        <h1 className="text-lg font-semibold text-foreground sm:text-xl">
          {q ? <>Search results for &quot;{q}&quot;</> : "Search"}
        </h1>

        {q.length < 2 && (
          <p className="mt-2 text-sm text-muted-foreground">
            Enter at least 2 characters to search people and posts.
          </p>
        )}

        {q.length >= 2 && (
          <div className="mt-6 space-y-6">
            <section>
              <h2 className="mb-3 text-base font-semibold sm:text-lg">People</h2>
              {results.users.length === 0 ? (
                <p className="text-sm text-muted-foreground">No people found.</p>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {results.users.map((person) => (
                    <Card
                      key={person.id}
                      className="linkedin-card transition-shadow hover:shadow-md"
                    >
                      <CardContent className="flex items-center gap-3 p-4">
                        <UserAvatar user={person} size="md" />
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/profile/${person.id}`}
                            className="font-semibold text-foreground hover:text-primary hover:underline"
                          >
                            {person.fullName}
                          </Link>
                          {person.headline && (
                            <p className="line-clamp-2 text-sm text-muted-foreground">
                              {person.headline}
                            </p>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="mb-3 text-base font-semibold sm:text-lg">Posts</h2>
              {results.posts.length === 0 ? (
                <p className="text-sm text-muted-foreground">No posts found.</p>
              ) : (
                <div className="space-y-2">
                  {results.posts.map((post) => (
                    <Card
                      key={post.id}
                      className="linkedin-card transition-shadow hover:shadow-md"
                    >
                      <CardContent className="p-4">
                        {post.author && (
                          <Link
                            href={`/profile/${post.author.id}`}
                            className="flex items-center gap-2 text-sm font-semibold hover:text-primary"
                          >
                            <UserAvatar user={post.author} size="sm" />
                            {post.author.fullName}
                          </Link>
                        )}
                        <Link
                          href={`/?postId=${post.id}`}
                          className="mt-2 block line-clamp-3 text-sm text-foreground hover:text-primary"
                        >
                          {post.content}
                        </Link>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
