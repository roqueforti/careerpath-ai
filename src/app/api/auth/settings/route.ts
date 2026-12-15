import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getUserAccountSettings,
  updateUserAccountSettings,
  AccountSettingsUpdate,
} from "@/lib/services/account.service";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Sesi autentikasi diperlukan." }, { status: 401 });
  }

  try {
    const settings = await getUserAccountSettings(user.id);
    return NextResponse.json({ success: true, settings });
  } catch (err) {
    console.error("Failed to fetch account settings:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat pengaturan akun." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Sesi autentikasi diperlukan." }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ success: false, error: "Payload pengaturan tidak valid." }, { status: 400 });
    }

    const update: AccountSettingsUpdate = {};
    if (body.preferredLanguage === "id" || body.preferredLanguage === "en") {
      update.preferredLanguage = body.preferredLanguage;
    }
    if (typeof body.dashboardCompact === "boolean") update.dashboardCompact = body.dashboardCompact;
    if (typeof body.isPublicProfile === "boolean") update.isPublicProfile = body.isPublicProfile;
    if (typeof body.aiContextEnabled === "boolean") update.aiContextEnabled = body.aiContextEnabled;
    if (typeof body.mentorAccessEnabled === "boolean") update.mentorAccessEnabled = body.mentorAccessEnabled;
    if (typeof body.notifyAssessment === "boolean") update.notifyAssessment = body.notifyAssessment;
    if (typeof body.notifyIdpDeadline === "boolean") update.notifyIdpDeadline = body.notifyIdpDeadline;
    if (typeof body.notifyMentorFeedback === "boolean") update.notifyMentorFeedback = body.notifyMentorFeedback;
    if (typeof body.notifyEvidence === "boolean") update.notifyEvidence = body.notifyEvidence;
    if (typeof body.notifyOpportunity === "boolean") update.notifyOpportunity = body.notifyOpportunity;

    const settings = await updateUserAccountSettings(user.id, update);
    return NextResponse.json({ success: true, settings });
  } catch (err) {
    console.error("Failed to update account settings:", err);
    return NextResponse.json({ success: false, error: "Gagal menyimpan pengaturan akun." }, { status: 500 });
  }
}

