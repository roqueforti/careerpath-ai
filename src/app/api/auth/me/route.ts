import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getPostAuthRedirect } from "@/lib/services/auth.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    user,
    redirectTo: getPostAuthRedirect(user),
  });
}
