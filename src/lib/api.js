import { NextResponse } from "next/server";
import { isCastError } from "@/lib/objectId";

export async function parseJsonBody(request) {
  try {
    return await request.json();
  } catch {
    throw new Error("Invalid JSON body");
  }
}

const ERROR_STATUS = {
  "Invalid JSON body": 400,
  "Invalid post id": 400,
  "Invalid user id": 400,
  "Post not found": 404,
  "User not found": 404,
  Forbidden: 403,
  Unauthorized: 401,
};

export function apiErrorResponse(error, fallbackMessage = "Request failed") {
  if (isCastError(error)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const status = ERROR_STATUS[error?.message];
  if (status) {
    return NextResponse.json({ error: error.message }, { status });
  }

  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}
