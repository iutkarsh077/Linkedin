"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LinkedInSearchInput } from "@/components/linkedin/LinkedInSearchInput";
import { UserAvatar } from "@/components/feed/UserAvatar";

export function NavbarSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ users: [], posts: [] });
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef(null);

  const fetchResults = useCallback(async (q) => {
    if (q.trim().length < 2) {
      setResults({ users: [], posts: [] });
      setOpen(false);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        `/api/search?q=${encodeURIComponent(q.trim())}`,
        { credentials: "include" }
      );
      const data = await res.json();
      if (res.ok) {
        setResults(data);
        setOpen(true);
      }
    } catch {
      setResults({ users: [], posts: [] });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchResults(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query, fetchResults]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function goToSearchPage(q) {
    const term = q.trim();
    if (!term) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(term)}`);
  }

  function handleSubmit(e) {
    e.preventDefault();
    goToSearchPage(query);
  }

  const hasResults =
    results.users.length > 0 || results.posts.length > 0;
  const showDropdown = open && query.trim().length >= 2;

  return (
    <div ref={wrapperRef} className="relative min-w-0 flex-1 lg:max-w-[280px]">
      <form onSubmit={handleSubmit} className="relative">
        <LinkedInSearchInput
          placeholder="Search"
          aria-label="Search people and posts"
          aria-expanded={showDropdown}
          aria-controls="navbar-search-results"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim().length >= 2 && setOpen(true)}
          autoComplete="off"
        />
      </form>

      {showDropdown && (
        <div
          id="navbar-search-results"
          role="listbox"
          className="absolute top-full right-0 left-0 z-50 mt-1 max-h-[70vh] overflow-y-auto rounded-lg border border-border bg-card py-2 shadow-lg sm:left-0 sm:w-[360px]"
        >
          {loading && (
            <p className="px-4 py-3 text-sm text-muted-foreground">
              Searching...
            </p>
          )}

          {!loading && !hasResults && (
            <p className="px-4 py-3 text-sm text-muted-foreground">
              No results for &quot;{query}&quot;
            </p>
          )}

          {!loading && results.users.length > 0 && (
            <div>
              <p className="px-4 py-1 text-xs font-semibold uppercase text-muted-foreground">
                People
              </p>
              {results.users.map((person) => (
                <Link
                  key={person.id}
                  href={`/profile/${person.id}`}
                  role="option"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-2 transition-colors hover:bg-muted"
                >
                  <UserAvatar user={person} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {person.fullName}
                    </p>
                    {person.headline && (
                      <p className="truncate text-xs text-muted-foreground">
                        {person.headline}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}

          {!loading && results.posts.length > 0 && (
            <div className="border-t border-border">
              <p className="px-4 py-1 text-xs font-semibold uppercase text-muted-foreground">
                Posts
              </p>
              {results.posts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  role="option"
                  onClick={() => {
                    setOpen(false);
                    router.push(`/?postId=${post.id}`);
                  }}
                  className="block w-full px-4 py-2 text-left transition-colors hover:bg-muted"
                >
                  {post.author && (
                    <p className="text-xs font-semibold text-foreground">
                      {post.author.fullName}
                    </p>
                  )}
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {post.content}
                  </p>
                </button>
              ))}
            </div>
          )}

          {!loading && hasResults && (
            <button
              type="button"
              onClick={() => goToSearchPage(query)}
              className="w-full border-t border-border px-4 py-3 text-left text-sm font-semibold text-primary transition-colors hover:bg-muted"
            >
              See all results for &quot;{query}&quot;
            </button>
          )}
        </div>
      )}
    </div>
  );
}
