import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { getTokenFromCookies, verifyToken } from "@/lib/auth";

export async function getUserFromCookies() {
  const token = await getTokenFromCookies();
  if (!token) {
    return null;
  }

  const payload = await verifyToken(token);
  if (!payload?.userId) {
    return null;
  }

  await connectDB();
  const user = await User.findById(payload.userId).select("fullName email");

  if (!user) {
    return null;
  }

  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
  };
}
