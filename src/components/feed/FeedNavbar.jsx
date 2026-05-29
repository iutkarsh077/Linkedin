import Link from "next/link";
import {
  Home,
  Users,
  Briefcase,
  MessageSquare,
  Bell,
  Grid3x3,
  ChevronDown,
} from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { UserAvatar } from "@/components/feed/UserAvatar";
import { NavbarSearch } from "@/components/feed/NavbarSearch";
import { LinkedInLogo } from "@/components/linkedin/LinkedInLogo";
import { cn } from "@/lib/utils";

const navItems = [
  { icon: Home, label: "Home", href: "/", key: "home" },
  { icon: Users, label: "My Network", key: "network" },
  { icon: Briefcase, label: "Jobs", key: "jobs" },
  { icon: MessageSquare, label: "Messaging", key: "messaging" },
  { icon: Bell, label: "Notifications", key: "notifications" },
];

function navLinkClass(isActive) {
  return cn(
    "linkedin-tap-target flex min-w-[44px] flex-col items-center justify-center px-1 py-1 text-[10px] font-normal transition-colors sm:min-w-[72px] sm:px-2 sm:text-xs",
    isActive
      ? "linkedin-nav-active text-foreground"
      : "text-muted-foreground hover:text-foreground"
  );
}

function NavPlaceholder({ icon: Icon, label, isActive }) {
  return (
    <button
      type="button"
      disabled
      title="Coming soon"
      aria-label={`${label} (coming soon)`}
      className={cn(navLinkClass(isActive), "cursor-not-allowed opacity-60")}
    >
      <Icon className="size-5 sm:size-6" strokeWidth={1.5} />
      <span className="mt-0.5 hidden md:inline">{label}</span>
    </button>
  );
}

export function FeedNavbar({ user, activePath = "home" }) {
  const profileHref = user?.id ? `/profile/${user.id}` : "/profile";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card shadow-sm">
      <div className="mx-auto flex h-[52px] max-w-[1128px] items-center gap-2 px-4 sm:px-6">
        <LinkedInLogo className="mr-1" />

        <NavbarSearch />

        <nav
          className="flex shrink-0 items-center gap-0.5"
          aria-label="Main navigation"
        >
          {navItems.map(({ icon: Icon, label, href, key }) => {
            const isActive = activePath === key;
            if (href) {
              return (
                <Link
                  key={label}
                  href={href}
                  aria-label={label}
                  aria-current={isActive ? "page" : undefined}
                  className={navLinkClass(isActive)}
                >
                  <Icon
                    className="size-5 sm:size-6"
                    strokeWidth={isActive ? 2.5 : 1.5}
                  />
                  <span className="mt-0.5 hidden md:inline">{label}</span>
                </Link>
              );
            }
            return (
              <NavPlaceholder
                key={label}
                icon={Icon}
                label={label}
                isActive={isActive}
              />
            );
          })}

          <Link
            href={profileHref}
            aria-label="Your profile"
            aria-current={activePath === "profile" ? "page" : undefined}
            className={navLinkClass(activePath === "profile")}
          >
            <UserAvatar user={user} size="sm" className="size-6 sm:size-7" />
            <span className="mt-0.5 hidden items-center gap-0.5 md:flex">
              Me <ChevronDown className="size-3" />
            </span>
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-1 lg:border-l lg:border-border lg:pl-2">
          <div className="lg:hidden">
            <LogoutButton size="sm" />
          </div>
          <div className="hidden items-center gap-1 lg:flex">
            <button
              type="button"
              disabled
              title="Coming soon"
              className="flex cursor-not-allowed flex-col items-center px-2 py-1 text-[10px] text-muted-foreground opacity-60"
            >
              <Grid3x3 className="size-5" />
              <span className="mt-0.5 flex items-center gap-0.5">
                For Business <ChevronDown className="size-3" />
              </span>
            </button>
            <LogoutButton />
          </div>
        </div>
      </div>
    </header>
  );
}
