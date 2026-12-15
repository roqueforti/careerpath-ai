import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getPostAuthRedirect } from "@/lib/services/auth.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    const url = new URL(request.url);
    if (url.searchParams.get("optional") === "1") {
      return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
    }
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }
  return NextResponse.json({
    authenticated: true,
    user,
    redirectTo: getPostAuthRedirect(user),
  });
}
