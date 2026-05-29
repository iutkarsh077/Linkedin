import Image from "next/image";
import Link from "next/link";
import { MapPin, Building2, Mail } from "lucide-react";
import { UserAvatar } from "@/components/feed/UserAvatar";
import { FollowButton } from "@/components/feed/FollowButton";
import { Button } from "@/components/ui/button";

export function ProfileHeader({ profile, postCount }) {
  const {
    fullName,
    headline,
    location,
    company,
    email,
    isOwnProfile,
    isFollowing,
    followersCount = 0,
    followingCount = 0,
    id,
  } = profile;

  return (
    <div className="linkedin-card overflow-hidden">
      <div className="relative h-[160px] w-full bg-gradient-to-r from-primary to-[var(--linkedin-blue-hover)] sm:h-[200px] lg:h-[220px]">
        {profile.coverImageUrl && (
          <Image
            src={profile.coverImageUrl}
            alt=""
            fill
            className="object-cover"
            priority
            sizes="(max-width: 1128px) 100vw, 1128px"
          />
        )}
      </div>

      <div className="relative px-4 pb-4 sm:px-6">
        <div className="-mt-[60px] mb-3 flex flex-col gap-4 sm:-mt-[72px] sm:flex-row sm:items-end sm:justify-between">
          <UserAvatar
            user={profile}
            size="xl"
            className="border-4 border-card [&_[data-slot=avatar-fallback]]:text-3xl"
          />
          <div className="flex flex-wrap gap-2 sm:mb-2">
            {isOwnProfile ? (
              <Button variant="linkedinOutline" asChild>
                <Link href="/">View feed</Link>
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="linkedinOutline"
                  disabled
                  title="Coming soon"
                >
                  Message
                </Button>
                <FollowButton
                  userId={id}
                  initialFollowing={isFollowing}
                />
              </>
            )}
          </div>
        </div>

        <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
          {fullName}
        </h1>
        {headline && (
          <p className="mt-1 text-base text-foreground">{headline}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {location && (
            <span className="flex items-center gap-1">
              <MapPin className="size-4 shrink-0" />
              {location}
            </span>
          )}
          {company && (
            <span className="flex items-center gap-1">
              <Building2 className="size-4 shrink-0" />
              {company}
            </span>
          )}
        </div>
        {email && isOwnProfile && (
          <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
            <Mail className="size-4" />
            {email}
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <span>
            <span className="font-semibold text-primary">{followersCount}</span>{" "}
            <span className="text-muted-foreground">followers</span>
          </span>
          <span>
            <span className="font-semibold text-primary">{followingCount}</span>{" "}
            <span className="text-muted-foreground">following</span>
          </span>
          <span>
            <span className="font-semibold text-primary">{postCount}</span>{" "}
            <span className="text-muted-foreground">posts</span>
          </span>
        </div>
      </div>
    </div>
  );
}
