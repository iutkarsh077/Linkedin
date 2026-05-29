"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { UserAvatar } from "@/components/feed/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatTimeAgo } from "@/lib/formatTime";

export function PostComments({ postId, currentUser, onCountChange }) {
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadComments();
  }, [postId]);

  async function loadComments() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load comments");
        return;
      }
      setComments(data.comments);
    } catch {
      setError("Failed to load comments");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!content.trim() || submitting) return;

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content: content.trim() }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to post comment");
        return;
      }

      setComments((prev) => [...prev, data.comment]);
      setContent("");
      onCountChange?.(data.commentsCount);
    } catch {
      setError("Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="border-t border-border bg-muted/50 px-4 py-3">
      {loading && (
        <p className="py-2 text-center text-xs text-muted-foreground">
          Loading comments...
        </p>
      )}

      {error && (
        <p className="mb-2 text-xs text-destructive" role="alert">
          {error}
        </p>
      )}

      {!loading && comments.length === 0 && (
        <p className="py-2 text-center text-xs text-muted-foreground">
          No comments yet. Be the first to comment.
        </p>
      )}

      <ul className="space-y-3">
        {comments.map((comment) => (
          <li key={comment.id} className="flex gap-2">
            {comment.author?.id ? (
              <Link href={`/profile/${comment.author.id}`}>
                <UserAvatar user={comment.author} size="sm" />
              </Link>
            ) : (
              <UserAvatar user={comment.author} size="sm" />
            )}
            <div className="min-w-0 flex-1 rounded-lg bg-card px-3 py-2 shadow-sm">
              {comment.author?.id ? (
                <Link
                  href={`/profile/${comment.author.id}`}
                  className="text-xs font-semibold text-foreground hover:text-primary hover:underline"
                >
                  {comment.author.fullName}
                </Link>
              ) : (
                <p className="text-xs font-semibold">{comment.author?.fullName}</p>
              )}
              {comment.author?.headline && (
                <p className="line-clamp-1 text-[10px] text-muted-foreground">
                  {comment.author.headline}
                </p>
              )}
              <p className="mt-1 text-sm text-foreground">{comment.content}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {formatTimeAgo(comment.createdAt)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      {currentUser && (
        <form
          onSubmit={handleSubmit}
          className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center"
        >
          <UserAvatar user={currentUser} size="sm" className="hidden sm:block" />
          <div className="flex min-w-0 flex-1 gap-2">
            <Input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Add a comment..."
              maxLength={1000}
              className="h-10 min-h-11 flex-1 rounded-full bg-card text-sm focus-visible:ring-primary/50"
            />
            <Button
              type="submit"
              variant="linkedin"
              disabled={!content.trim() || submitting}
              size="sm"
              className="min-h-11 shrink-0"
            >
              {submitting ? "..." : "Post"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
