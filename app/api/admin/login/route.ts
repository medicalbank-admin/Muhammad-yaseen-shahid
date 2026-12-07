import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { createAdminSession } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const configured = process.env.AUTHOR_ADMIN_PASSWORD;
  if (!configured || configured.length < 14 || !process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET.length < 32) {
    return NextResponse.json({ error: "Admin security is not configured yet. Set the required server environment variables." }, { status: 503 });
  }
  let body: { password?: string };
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }
  const submitted = typeof body.password === "string" ? Buffer.from(body.password) : Buffer.alloc(0);
  const expected = Buffer.from(configured);
  const valid = submitted.length === expected.length && timingSafeEqual(submitted, expected);
  if (!valid) return NextResponse.json({ error: "The password is incorrect." }, { status: 401 });
  await createAdminSession();
  return NextResponse.json({ ok: true });
}