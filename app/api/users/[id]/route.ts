import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UpdateUserSchema } from "@/lib/validation";
function unauthorized() { return NextResponse.json({ message: "Unauthorized." }, { status: 401 }); }
export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!isAuthenticatedRequest(request)) return unauthorized();
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const parsed = UpdateUserSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  const existing = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return NextResponse.json({ message: "User not found." }, { status: 404 });
  const duplicate = await prisma.user.findFirst({ where: { id: { not: id }, name: { equals: parsed.data.name, mode: "insensitive" } }, select: { id: true } });
  if (duplicate) return NextResponse.json({ message: "A user with this name already exists." }, { status: 409 });
  const user = await prisma.user.update({ where: { id }, data: parsed.data, select: { id: true, name: true, type: true, status: true } });
  return NextResponse.json({ user });
}
