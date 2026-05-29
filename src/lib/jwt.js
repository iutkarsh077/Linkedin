import { SignJWT, jwtVerify } from "jose";

function getSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Please define JWT_SECRET in .env or .env.local");
  }
  return new TextEncoder().encode(secret);
}

export function jwtExpiresInSeconds() {
  const raw = process.env.JWT_EXPIRES_IN || "7d";
  const match = /^(\d+)([dhms])$/i.exec(raw.trim());
  if (!match) {
    return 60 * 60 * 24 * 7;
  }
  const value = parseInt(match[1], 10);
  const unit = match[2].toLowerCase();
  if (unit === "d") return value * 86400;
  if (unit === "h") return value * 3600;
  if (unit === "m") return value * 60;
  return value;
}

export async function signToken(userId) {
  return new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_EXPIRES_IN || "7d")
    .sign(getSecretKey());
}

export async function verifyToken(token) {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return payload;
  } catch {
    return null;
  }
}
