import type { NextRequest } from "next/server";
import { AUTH_COOKIE_NAME, AUTH_COOKIE_VALUE, VALID_LOGIN } from "@/lib/constants";
export function isValidLogin(username: string, password: string) {
  return username === VALID_LOGIN.username && password === VALID_LOGIN.password;
}
export function isAuthenticatedRequest(request: NextRequest) {
  return request.cookies.get(AUTH_COOKIE_NAME)?.value === AUTH_COOKIE_VALUE;
}
