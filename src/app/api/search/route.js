import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/session";
import { searchAll } from "@/lib/search";

export async function GET(request) {
  try {
    const user = await getUserFromCookies();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || "";

    if (q.trim().length < 2) {
      return NextResponse.json({ users: [], posts: [] });
    }

    const results = await searchAll(q, { users: 8, posts: 5 });

    return NextResponse.json(results);
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      { error: "Search failed" },
      { status: 500 }
    );
  }
}
