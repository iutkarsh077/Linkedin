import { NextResponse } from "next/server";
import { getUserFromCookies } from "@/lib/session";
import { getUserProfile } from "@/lib/user";
import { getChatCompletion, validateChatMessages } from "@/lib/chat";
import { parseJsonBody, apiErrorResponse } from "@/lib/api";

export async function POST(request) {
  try {
    const user = await getUserFromCookies();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await parseJsonBody(request);
    const messages = validateChatMessages(body.messages);

    const profile = await getUserProfile(user.id, { viewerId: user.id });
    if (!profile) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const content = await getChatCompletion(messages, profile);

    return NextResponse.json({
      message: { role: "assistant", content },
    });
  } catch (error) {
    if (error.message === "OpenAI API key is not configured") {
      return NextResponse.json(
        {
          error:
            "OpenAI API key is missing. Add OPENAI_API_KEY to your .env file, save it, and restart the dev server.",
        },
        { status: 503 }
      );
    }

    const clientErrors = [
      "Messages are required",
      "Invalid message format",
      "Invalid message role",
      "Message content cannot be empty",
      "Last message must be from the user",
    ];

    if (
      clientErrors.includes(error.message) ||
      error.message.startsWith("Maximum") ||
      error.message.startsWith("Each message must be")
    ) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    console.error("Chat error:", error);
    return apiErrorResponse(error, "Failed to get a response. Please try again.");
  }
}
