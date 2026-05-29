import Link from "next/link";
import Image from "next/image";
import {
  Bookmark,
  Users,
  Newspaper,
  Calendar,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { UserAvatar } from "@/components/feed/UserAvatar";

export function FeedLeftSidebar({ user }) {
  const shortcuts = [
    { icon: Bookmark, label: "Saved items" },
    { icon: Users, label: "Groups" },
    { icon: Newspaper, label: "Newsletters" },
    { icon: Calendar, label: "Events" },
  ];

  return (
    <aside className="hidden space-y-2 lg:block">
      <Card className="linkedin-card overflow-hidden py-0">
        {user.coverImageUrl ? (
          <div className="relative h-14 w-full">
            <Image
              src={user.coverImageUrl}
              alt=""
              fill
              className="object-cover"
              sizes="225px"
            />
          </div>
        ) : (
          <div className="h-14 bg-gradient-to-r from-primary to-[var(--linkedin-blue-hover)]" />
        )}
        <CardContent className="px-3 pb-3">
          <div className="-mt-7 mb-2">
            <UserAvatar user={user} size="lg" className="border-2 border-card" />
          </div>
          <Link
            href={`/profile/${user.id}`}
            className="block hover:text-primary hover:underline"
          >
            <p className="text-sm font-semibold text-foreground">
              {user.fullName}
            </p>
          </Link>
          {user.headline && (
            <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
              {user.headline}
            </p>
          )}
          {user.location && (
            <p className="mt-1 text-xs text-muted-foreground">{user.location}</p>
          )}
          {user.company && (
            <p className="text-xs text-muted-foreground">{user.company}</p>
          )}
        </CardContent>
      </Card>

      <Card className="linkedin-card py-2">
        <CardContent className="px-1 py-0">
          {shortcuts.map(({ icon: Icon, label }) => (
            <button
              key={label}
              type="button"
              disabled
              title="Coming soon"
              className="flex w-full cursor-not-allowed items-center gap-3 rounded px-2 py-2 text-left text-sm font-semibold text-muted-foreground opacity-70"
            >
              <Icon className="size-4" />
              {label}
            </button>
          ))}
        </CardContent>
      </Card>
    </aside>
  );
}
