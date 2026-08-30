import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { isAuthenticatedRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CreateUserSchema, DeleteUsersSchema } from "@/lib/validation";
import { USER_STATUSES, USER_TYPES } from "@/lib/constants";
function unauthorized() { return NextResponse.json({ message: "Unauthorized." }, { status: 401 }); }
export async function GET(request: NextRequest) {
  if (!isAuthenticatedRequest(request)) return unauthorized();
  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name")?.trim() ?? "";
  const type = searchParams.get("type")?.trim() ?? "";
  const status = searchParams.get("status")?.trim() ?? "";
  const where: Prisma.UserWhereInput = {};
  if (name) where.name = { contains: name, mode: "insensitive" };
  if (USER_TYPES.includes(type as (typeof USER_TYPES)[number])) where.type = type as (typeof USER_TYPES)[number];
  if (USER_STATUSES.includes(status as (typeof USER_STATUSES)[number])) where.status = status as (typeof USER_STATUSES)[number];
  const users = await prisma.user.findMany({ where, orderBy: { createdAt: "desc" }, select: { id: true, name: true, type: true, status: true } });
  return NextResponse.json({ users });
}
export async function POST(request: NextRequest) {
  if (!isAuthenticatedRequest(request)) return unauthorized();
  const body = await request.json().catch(() => null);
  const parsed = CreateUserSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  const data = parsed.data;
  const duplicate = await prisma.user.findFirst({ where: { name: { equals: data.name, mode: "insensitive" } }, select: { id: true } });
  if (duplicate) return NextResponse.json({ message: "A user with this name already exists." }, { status: 409 });
  const user = await prisma.user.create({ data, select: { id: true, name: true, type: true, status: true } });
  return NextResponse.json({ user }, { status: 201 });
}
export async function DELETE(request: NextRequest) {
  if (!isAuthenticatedRequest(request)) return unauthorized();
  const body = await request.json().catch(() => null);
  const parsed = DeleteUsersSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid payload." }, { status: 400 });
  const result = await prisma.user.deleteMany({ where: { id: { in: parsed.data.ids } } });
  return NextResponse.json({ deletedCount: result.count });
}
