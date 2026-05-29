"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ImageIcon, Video, FileText, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/feed/UserAvatar";

export function CreatePostBox({ user }) {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleImageSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setUploading(true);
    setPreviewUrl(URL.createObjectURL(file));

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "post");

      const res = await fetch("/api/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Upload failed");
        setPreviewUrl(null);
        return;
      }

      setImageUrl(data.url);
      setExpanded(true);
    } catch {
      setError("Failed to upload image");
      setPreviewUrl(null);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function clearImage() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageUrl(null);
    setPreviewUrl(null);
  }

  async function handleSubmit() {
    if (!content.trim() && !imageUrl) return;
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          content: content.trim(),
          imageUrl,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to post");
        return;
      }

      setContent("");
      clearImage();
      setExpanded(false);
      router.refresh();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="linkedin-card">
      <CardContent className="p-3 sm:p-4">
        <div className="flex gap-2">
          <UserAvatar user={user} size="md" />
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="flex h-12 min-h-11 flex-1 items-center rounded-full border border-border px-4 text-left text-sm text-muted-foreground transition-colors hover:bg-muted"
          >
            Start a post
          </button>
        </div>

        {expanded && (
          <div className="mt-3 space-y-3 border-t border-border pt-3">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="What do you want to talk about?"
              className="min-h-[100px] w-full resize-none rounded-sm border border-border bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              autoFocus
            />
            {previewUrl && (
              <div className="relative">
                <div className="relative aspect-video w-full overflow-hidden rounded-sm bg-muted">
                  <Image
                    src={previewUrl}
                    alt="Preview"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
                <button
                  type="button"
                  onClick={clearImage}
                  aria-label="Remove image"
                  className="absolute top-2 right-2 rounded-full bg-black/60 p-1.5 text-white"
                >
                  <X className="size-4" />
                </button>
              </div>
            )}
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setExpanded(false);
                  clearImage();
                  setContent("");
                }}
              >
                Cancel
              </Button>
              <Button
                variant="linkedin"
                onClick={handleSubmit}
                disabled={loading || uploading || (!content.trim() && !imageUrl)}
              >
                {loading ? "Posting..." : "Post"}
              </Button>
            </div>
          </div>
        )}

        {!expanded && (
          <div className="mt-2 flex justify-around border-t border-border pt-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageSelect}
            />
            <button
              type="button"
              disabled
              title="Coming soon"
              aria-label="Add video (coming soon)"
              className="linkedin-tap-target flex items-center gap-2 rounded px-2 py-2 text-sm font-semibold text-muted-foreground opacity-60"
            >
              <Video className="size-5 text-green-600" />
              <span className="hidden sm:inline">Video</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              aria-label="Add photo"
              className="linkedin-tap-target flex items-center gap-2 rounded px-2 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted"
            >
              <ImageIcon className="size-5 text-primary" />
              <span className="hidden sm:inline">
                {uploading ? "Uploading..." : "Photo"}
              </span>
            </button>
            <button
              type="button"
              disabled
              title="Coming soon"
              aria-label="Write article (coming soon)"
              className="linkedin-tap-target flex items-center gap-2 rounded px-2 py-2 text-sm font-semibold text-muted-foreground opacity-60"
            >
              <FileText className="size-5 text-orange-600" />
              <span className="hidden sm:inline">Write article</span>
            </button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
