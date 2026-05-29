import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/session";
import { getCommentsByPost, createComment } from "@/lib/comments";
import { parseJsonBody, apiErrorResponse } from "@/lib/api";

export async function GET(request, { params }) {
  try {
    const user = await getUserFromCookies();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { postId } = await params;
    const comments = await getCommentsByPost(postId);
    return NextResponse.json({ comments });
  } catch (error) {
    console.error("Get comments error:", error);
    return apiErrorResponse(error, "Failed to load comments");
  }
}

export async function POST(request, { params }) {
  try {
    const user = await getUserFromCookies();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { postId } = await params;
    const body = await parseJsonBody(request);
    const { content } = body;

    const { comment, commentsCount } = await createComment(
      postId,
      user.id,
      content
    );

    return NextResponse.json({ comment, commentsCount });
  } catch (error) {
    console.error("Create comment error:", error);

    if (
      error.message === "Comment cannot be empty" ||
      error.message === "Comment must be 1000 characters or less"
    ) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return apiErrorResponse(error, "Failed to add comment");
  }
}
