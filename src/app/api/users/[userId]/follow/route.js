import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/session";
import { toggleFollow } from "@/lib/follows";
import { apiErrorResponse } from "@/lib/api";

export async function POST(request, { params }) {
  try {
    const viewer = await getUserFromCookies();
    if (!viewer) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { userId } = await params;

    if (viewer.id === userId) {
      return NextResponse.json(
        { error: "You cannot follow yourself" },
        { status: 400 }
      );
    }

    const result = await toggleFollow(viewer.id, userId);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Follow toggle error:", error);

    if (error.message === "You cannot follow yourself") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return apiErrorResponse(error, "Failed to update follow");
  }
}
