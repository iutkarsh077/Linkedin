import OpenAI from "openai";

function formatMemberSince(date) {
  if (!date) return "Unknown";
  try {
    return new Date(date).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  } catch {
    return "Unknown";
  }
}

export function buildCareerSystemPrompt(profile) {
  const name = profile?.fullName || "the user";
  const headline = profile?.headline?.trim() || "(not set)";
  const location = profile?.location?.trim() || "(not set)";
  const company = profile?.company?.trim() || "(not set)";
  const followers = profile?.followersCount ?? 0;
  const following = profile?.followingCount ?? 0;
  const memberSince = formatMemberSince(profile?.memberSince);

  return `You are a professional career coach assistant for a LinkedIn-style professional network.

The signed-in user's profile context (use when they ask about themselves or career growth):
- Name: ${name}
- Headline: ${headline}
- Location: ${location}
- Company: ${company}
- Followers: ${followers}
- Following: ${following}
- Member since: ${memberSince}

Guidelines:
- Use the profile context when answering questions about the user, their strengths, or how to improve their presence. Clearly note when a field is not set.
- Give actionable career advice: skills, networking, profile polish, interview prep, and growth in their current role or industry.
- Share general professional knowledge when asked (workplace communication, leadership, job search best practices).
- Keep answers concise: use Markdown (short paragraphs, bullet lists, **bold** for emphasis) when helpful.
- Decline non-professional topics, legal or medical advice, and any request for other users' private data.
- Do not invent profile details not listed above.`;
}

function getOpenAIApiKey() {
  const key = process.env.OPENAI_API_KEY?.trim();
  return key || null;
}

export async function getChatCompletion(messages, profile) {
  const apiKey = getOpenAIApiKey();
  if (!apiKey) {
    throw new Error("OpenAI API key is not configured");
  }

  const openai = new OpenAI({ apiKey });
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const systemPrompt = buildCareerSystemPrompt(profile);

  const completion = await openai.chat.completions.create({
    model,
    messages: [{ role: "system", content: systemPrompt }, ...messages],
    max_tokens: 800,
    temperature: 0.7,
  });

  const content = completion.choices[0]?.message?.content?.trim();
  if (!content) {
    throw new Error("No response from assistant");
  }

  return content;
}

const MAX_MESSAGES = 30;
const MAX_CONTENT_LENGTH = 2000;

export function validateChatMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new Error("Messages are required");
  }

  if (messages.length > MAX_MESSAGES) {
    throw new Error(`Maximum ${MAX_MESSAGES} messages allowed`);
  }

  const validated = [];

  for (const msg of messages) {
    if (!msg || typeof msg !== "object") {
      throw new Error("Invalid message format");
    }

    const role = msg.role;
    const content = typeof msg.content === "string" ? msg.content.trim() : "";

    if (role !== "user" && role !== "assistant") {
      throw new Error("Invalid message role");
    }

    if (!content) {
      throw new Error("Message content cannot be empty");
    }

    if (content.length > MAX_CONTENT_LENGTH) {
      throw new Error(
        `Each message must be ${MAX_CONTENT_LENGTH} characters or less`
      );
    }

    validated.push({ role, content });
  }

  const last = validated[validated.length - 1];
  if (last.role !== "user") {
    throw new Error("Last message must be from the user");
  }

  return validated;
}
