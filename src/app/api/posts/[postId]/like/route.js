import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/session";
import { togglePostLike } from "@/lib/likes";
import { serializePost } from "@/lib/posts";
import { apiErrorResponse } from "@/lib/api";

export async function POST(request, { params }) {
  try {
    const user = await getUserFromCookies();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { postId } = await params;
    const { post, liked, likesCount } = await togglePostLike(postId, user.id);

    return NextResponse.json({
      liked,
      likesCount,
      post: serializePost(post.toObject(), user.id),
    });
  } catch (error) {
    console.error("Like toggle error:", error);
    return apiErrorResponse(error, "Failed to update like");
  }
}
