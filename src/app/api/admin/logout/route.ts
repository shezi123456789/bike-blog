import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/adminAuth";

export async function POST(request: NextRequest) {
  const res = NextResponse.redirect(new URL("/admin-login", request.url), 303);
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
