import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/session";
import { getFeedPosts, createPost } from "@/lib/posts";
import { parseJsonBody, apiErrorResponse } from "@/lib/api";

export async function GET() {
  try {
    const user = await getUserFromCookies();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const posts = await getFeedPosts(20, user.id);
    return NextResponse.json({ posts });
  } catch (error) {
    console.error("Get posts error:", error);
    return apiErrorResponse(error, "Failed to load posts");
  }
}

export async function POST(request) {
  try {
    const user = await getUserFromCookies();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await parseJsonBody(request);
    const { content, imageUrl } = body;

    if (!content?.trim() && !imageUrl) {
      return NextResponse.json(
        { error: "Post content or image is required" },
        { status: 400 }
      );
    }

    if (content && content.length > 3000) {
      return NextResponse.json(
        { error: "Post must be 3000 characters or less" },
        { status: 400 }
      );
    }

    const post = await createPost(user.id, {
      content,
      imageUrl,
    });

    return NextResponse.json({ post });
  } catch (error) {
    console.error("Create post error:", error);

    if (
      error.message === "Invalid image URL" ||
      error.message === "Image must be uploaded through the app"
    ) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return apiErrorResponse(error, "Failed to create post");
  }
}
