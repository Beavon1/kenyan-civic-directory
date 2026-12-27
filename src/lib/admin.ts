import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const SALT = "kyk-admin-v1";

export function adminToken(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return null;
  return createHash("sha256").update(`${pw}::${SALT}`).digest("hex");
}

export async function isAdmin(): Promise<boolean> {
  const token = adminToken();
  if (!token) return false;
  const store = await cookies();
  const cookie = store.get("kyk_admin")?.value ?? "";
  if (!cookie || cookie.length !== token.length) return false;
  try {
    return timingSafeEqual(Buffer.from(cookie), Buffer.from(token));
  } catch {
    return false;
  }
}
