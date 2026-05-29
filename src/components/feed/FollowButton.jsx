"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FollowButton({
  userId,
  initialFollowing = false,
  size = "default",
  className,
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    if (!userId || loading) return;

    const prev = following;
    setFollowing(!prev);
    setLoading(true);

    try {
      const res = await fetch(`/api/users/${userId}/follow`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();

      if (!res.ok) {
        setFollowing(prev);
        return;
      }

      setFollowing(data.following);
    } catch {
      setFollowing(prev);
    } finally {
      setLoading(false);
    }
  }

  const isSmall = size === "sm";

  return (
    <Button
      type="button"
      variant={following ? "linkedinOutline" : "linkedin"}
      size={isSmall ? "sm" : "default"}
      disabled={loading}
      onClick={handleClick}
      className={cn(
        "min-h-9 font-semibold",
        isSmall && "h-8 px-3 text-xs",
        following && "border-muted-foreground/40 text-muted-foreground",
        className
      )}
    >
      {loading ? "..." : following ? "Following" : "+ Follow"}
    </Button>
  );
}
