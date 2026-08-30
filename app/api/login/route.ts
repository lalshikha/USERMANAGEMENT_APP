import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, AUTH_COOKIE_VALUE } from "@/lib/constants";
import { isValidLogin } from "@/lib/auth";
import { LoginSchema } from "@/lib/validation";
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = LoginSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: "Invalid request payload." }, { status: 400 });
  const { username, password } = parsed.data;
  if (!isValidLogin(username, password)) {
    return NextResponse.json({ message: "Invalid username or password." }, { status: 401 });
  }
  const response = NextResponse.json({ success: true });
  response.cookies.set({ name: AUTH_COOKIE_NAME, value: AUTH_COOKIE_VALUE, httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" });
  return response;
}
