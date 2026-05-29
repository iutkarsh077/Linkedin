import Link from "next/link";
import { getUserFromCookies } from "@/lib/session";
import { getUserProfile } from "@/lib/user";
import { getFeedPosts } from "@/lib/posts";
import { FeedPage } from "@/components/feed/FeedPage";
import { Button } from "@/components/ui/button";
import { LinkedInLogo } from "@/components/linkedin/LinkedInLogo";

export default async function Home() {
  const sessionUser = await getUserFromCookies();

  if (sessionUser) {
    const [profile, posts] = await Promise.all([
      getUserProfile(sessionUser.id, { viewerId: sessionUser.id }),
      getFeedPosts(20, sessionUser.id),
    ]);

    const user = {
      ...sessionUser,
      ...profile,
      fullName: profile?.fullName || sessionUser.fullName,
    };

    return <FeedPage user={user} posts={posts} />;
  }

  return (
    <div className="linkedin-page">
      <header className="border-b border-border bg-card px-4 py-3 shadow-sm sm:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <LinkedInLogo />
          <div className="flex shrink-0 flex-wrap justify-end gap-2">
            <Button variant="linkedinOutline" size="sm" asChild className="min-h-11">
              <Link href="/login">Sign in</Link>
            </Button>
            <Button variant="linkedin" size="sm" asChild className="min-h-11">
              <Link href="/signup">Join now</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col items-center px-4 py-12 text-center sm:px-6 sm:py-16 lg:flex-row lg:items-start lg:gap-12 lg:text-left">
        <div className="w-full flex-1 lg:pt-8">
          <h1 className="text-2xl font-semibold leading-tight text-foreground sm:text-3xl lg:text-4xl">
            Welcome to your{" "}
            <span className="text-primary">professional community</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-base text-muted-foreground sm:mt-6 sm:text-lg lg:mx-0">
            Connect with people, grow your network, and discover opportunities
            that matter to your career.
          </p>
          <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Button
              asChild
              variant="linkedin"
              size="lg"
              className="min-h-11 w-full sm:w-auto"
            >
              <Link href="/signup">Join now — it&apos;s free</Link>
            </Button>
            <Button
              asChild
              variant="linkedinOutline"
              size="lg"
              className="min-h-11 w-full sm:w-auto"
            >
              <Link href="/login">Sign in</Link>
            </Button>
          </div>
        </div>

        <div className="mt-10 w-full flex-1 lg:mt-0">
          <div className="rounded-lg bg-primary p-6 text-primary-foreground shadow-md sm:p-8 lg:p-12">
            <p className="text-lg font-semibold sm:text-xl">
              Build your professional identity
            </p>
            <p className="mt-3 text-sm opacity-90 sm:mt-4 sm:text-base">
              Share updates, follow industry leaders, and stay in the loop.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
