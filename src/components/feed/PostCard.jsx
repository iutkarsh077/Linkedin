"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ThumbsUp,
  MessageCircle,
  MoreHorizontal,
  Trash2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FollowButton } from "@/components/feed/FollowButton";
import { UserAvatar } from "@/components/feed/UserAvatar";
import { PostComments } from "@/components/feed/PostComments";
import { formatTimeAgo } from "@/lib/formatTime";
import { cn } from "@/lib/utils";

const TRUNCATE_LENGTH = 280;

function formatReactions(count) {
  if (count === 0) return "0 reactions";
  if (count === 1) return "1 reaction";
  return `${count} reactions`;
}

function formatComments(count) {
  if (count === 0) return "0 comments";
  if (count === 1) return "1 comment";
  return `${count} comments`;
}

export function PostCard({ post, currentUserId, currentUser, onDeleted }) {
  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [liked, setLiked] = useState(post.likedByCurrentUser ?? false);
  const [likesCount, setLikesCount] = useState(post.likesCount ?? 0);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount ?? 0);
  const [liking, setLiking] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [removed, setRemoved] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const menuRef = useRef(null);
  const deleteDialogRef = useRef(null);

  const author = post.author;
  const isAuthor =
    Boolean(currentUserId && author?.id && author.id === currentUserId);
  const isLong = post.content.length > TRUNCATE_LENGTH;
  const displayContent =
    expanded || !isLong
      ? post.content
      : post.content.slice(0, TRUNCATE_LENGTH);

  const viewer =
    currentUser ||
    (currentUserId
      ? { id: currentUserId, fullName: "You", avatarUrl: null }
      : null);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  function openDeleteDialog() {
    setMenuOpen(false);
    setDeleteError("");
    deleteDialogRef.current?.showModal();
  }

  function closeDeleteDialog() {
    deleteDialogRef.current?.close();
  }

  async function confirmDelete() {
    if (!isAuthor || deleting) return;

    setDeleting(true);
    setDeleteError("");

    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setDeleteError(data.error || "Failed to delete post");
        return;
      }

      closeDeleteDialog();
      setRemoved(true);
      onDeleted?.(post.id);
    } catch {
      setDeleteError("Failed to delete post");
    } finally {
      setDeleting(false);
    }
  }

  async function handleLike() {
    if (!currentUserId || liking) return;

    const prevLiked = liked;
    const prevCount = likesCount;

    setLiked(!prevLiked);
    setLikesCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);
    setLiking(true);

    try {
      const res = await fetch(`/api/posts/${post.id}/like`, {
        method: "POST",
        credentials: "include",
      });
      const data = await res.json();

      if (!res.ok) {
        setLiked(prevLiked);
        setLikesCount(prevCount);
        return;
      }

      setLiked(data.liked);
      setLikesCount(data.likesCount);
    } catch {
      setLiked(prevLiked);
      setLikesCount(prevCount);
    } finally {
      setLiking(false);
    }
  }

  if (removed) {
    return null;
  }

  return (
    <>
    <Card
      id={`post-${post.id}`}
      className="linkedin-card scroll-mt-24 overflow-hidden"
    >
      {post.likedByLabel && !liked && (
        <div className="flex items-center gap-2 border-b border-border px-4 py-2 text-xs text-muted-foreground">
          <ThumbsUp className="size-3 fill-primary text-primary" />
          {post.likedByLabel}
        </div>
      )}
      {liked && (
        <div className="flex items-center gap-2 border-b border-border px-4 py-2 text-xs text-muted-foreground">
          <ThumbsUp className="size-3 fill-primary text-primary" />
          You liked this
        </div>
      )}

      <CardContent className="p-4 pb-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex gap-2">
            {author?.id ? (
              <Link href={`/profile/${author.id}`}>
                <UserAvatar user={author} size="md" />
              </Link>
            ) : (
              <UserAvatar user={author} size="md" />
            )}
            <div>
              {author?.id ? (
                <Link
                  href={`/profile/${author.id}`}
                  className="text-sm font-semibold leading-tight text-foreground hover:underline hover:text-primary"
                >
                  {author.fullName}
                </Link>
              ) : (
                <p className="text-sm font-semibold leading-tight text-foreground">
                  {author?.fullName}
                </p>
              )}
              {author?.headline && (
                <p className="line-clamp-1 text-xs text-muted-foreground">
                  {author.headline}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                {formatTimeAgo(post.createdAt)}
                {post.isPromoted && " · Promoted"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {!post.isPromoted &&
              author?.id &&
              currentUserId &&
              author.id !== currentUserId && (
                <FollowButton
                  userId={author.id}
                  initialFollowing={author.isFollowingByViewer ?? false}
                  size="sm"
                />
              )}
            {isAuthor && (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  disabled={deleting}
                  className="rounded p-1 hover:bg-muted"
                  aria-label="Post options"
                  aria-expanded={menuOpen}
                >
                  <MoreHorizontal className="size-5 text-muted-foreground" />
                </button>
                {menuOpen && (
                  <div className="absolute top-full right-0 z-10 mt-1 min-w-[140px] rounded-md border border-border bg-card py-1 shadow-lg">
                    <button
                      type="button"
                      onClick={openDeleteDialog}
                      disabled={deleting}
                      className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-destructive hover:bg-muted"
                    >
                      <Trash2 className="size-4" />
                      {deleting ? "Deleting..." : "Delete post"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 whitespace-pre-wrap text-sm text-foreground">
          {displayContent}
          {isLong && !expanded && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="ml-1 font-semibold text-muted-foreground hover:text-foreground"
            >
              ...more
            </button>
          )}
        </div>

        {post.imageUrl && (
          <div className="relative mt-3 aspect-[16/10] w-full overflow-hidden rounded-sm bg-muted">
            <Image
              src={post.imageUrl}
              alt="Post image"
              fill
              className="object-cover"
              sizes="(max-width: 555px) 100vw, 555px"
            />
          </div>
        )}

        <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
          {likesCount > 0 && (
            <>
              <ThumbsUp className="size-3 fill-primary text-primary" />
              <span>{formatReactions(likesCount)}</span>
              <span>·</span>
            </>
          )}
          <button
            type="button"
            onClick={() => setShowComments((v) => !v)}
            className="hover:text-primary hover:underline"
          >
            {formatComments(commentsCount)}
          </button>
          <span>·</span>
          <span>{post.repostsCount} reposts</span>
        </div>

        <div className="mt-1 flex justify-between border-t border-border pt-1">
          <button
            type="button"
            onClick={handleLike}
            disabled={!currentUserId || liking}
            aria-label={liked ? "Unlike post" : "Like post"}
            aria-pressed={liked}
            className={cn(
              "linkedin-tap-target flex flex-1 items-center justify-center gap-1.5 rounded text-sm font-semibold hover:bg-muted",
              liked
                ? "text-primary"
                : "text-muted-foreground"
            )}
          >
            <ThumbsUp
              className={cn("size-5", liked && "fill-primary")}
            />
            <span className="hidden sm:inline">
              {liked ? "Liked" : "Like"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setShowComments((v) => !v)}
            aria-label="Comment on post"
            className={cn(
              "linkedin-tap-target flex flex-1 items-center justify-center gap-1.5 rounded text-sm font-semibold hover:bg-muted",
              showComments
                ? "text-primary"
                : "text-muted-foreground"
            )}
          >
            <MessageCircle className="size-5" />
            <span className="hidden sm:inline">Comment</span>
          </button>
        </div>
      </CardContent>

      {showComments && currentUserId && (
        <PostComments
          postId={post.id}
          currentUser={viewer}
          onCountChange={setCommentsCount}
        />
      )}
    </Card>

    <dialog
      ref={deleteDialogRef}
      className="fixed top-1/2 left-1/2 w-[min(100%,24rem)] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card p-0 shadow-xl backdrop:bg-black/40"
      onClose={() => setDeleteError("")}
    >
      <form method="dialog" className="p-6">
        <h2 className="text-lg font-semibold text-foreground">Delete post?</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          This cannot be undone. The post and its comments will be removed
          permanently.
        </p>
        {deleteError && (
          <p className="mt-2 text-sm text-destructive" role="alert">
            {deleteError}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={closeDeleteDialog}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={deleting}
            onClick={(e) => {
              e.preventDefault();
              confirmDelete();
            }}
          >
            {deleting ? "Deleting..." : "Delete"}
          </Button>
        </div>
      </form>
    </dialog>
    </>
  );
}
