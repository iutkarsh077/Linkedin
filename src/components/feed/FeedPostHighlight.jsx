"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

export function FeedPostHighlight() {
  const searchParams = useSearchParams();
  const postId = searchParams.get("postId");

  useEffect(() => {
    if (!postId) return;

    const el = document.getElementById(`post-${postId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-primary");
      const timer = setTimeout(() => {
        el.classList.remove("ring-2", "ring-primary");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [postId]);

  return null;
}
