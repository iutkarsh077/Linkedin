import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/session";
import { deletePost } from "@/lib/posts";
import { apiErrorResponse } from "@/lib/api";

export async function DELETE(request, { params }) {
  try {
    const user = await getUserFromCookies();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { postId } = await params;
    await deletePost(postId, user.id);

    return NextResponse.json({ success: true, id: postId });
  } catch (error) {
    console.error("Delete post error:", error);
    return apiErrorResponse(error, "Failed to delete post");
  }
}
