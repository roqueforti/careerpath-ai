import { NextResponse } from "next/server";
import {
  getMyMentorProfile,
  MentorCategory,
  updateMyMentorProfile,
} from "@/lib/services/mentoring.service";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

const ALLOWED_CATEGORIES: MentorCategory[] = [
  "GURU_BK",
  "DOSEN",
  "ALUMNI",
  "PRAKTISI_INDUSTRI",
  "KONSELOR",
];

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "MENTOR") {
      return NextResponse.json({ success: false, error: "Hanya mentor yang dapat mengakses profil mentor." }, { status: 403 });
    }

    const profile = await getMyMentorProfile(user.id);
    return NextResponse.json({ success: true, profile });
  } catch (err) {
    console.error("Get mentor profile error:", err);
    return NextResponse.json({ success: false, error: "Gagal memuat profil mentor." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "MENTOR") {
      return NextResponse.json({ success: false, error: "Hanya mentor yang dapat memperbarui profil ini." }, { status: 403 });
    }

    const body = await request.json();
    const {
      mentorCategory,
      headline,
      organization,
      expertise,
      yearsExperience,
      availabilityStatus,
      maxMentees,
    } = body;

    if (!headline || !expertise) {
      return NextResponse.json({ success: false, error: "Headline dan bidang keahlian wajib diisi." }, { status: 400 });
    }

    const resolvedCategory = ALLOWED_CATEGORIES.includes(mentorCategory)
      ? (mentorCategory as MentorCategory)
      : "PRAKTISI_INDUSTRI";
    const resolvedAvail =
      availabilityStatus === "LIMITED" || availabilityStatus === "CLOSED" ? availabilityStatus : "OPEN";

    await updateMyMentorProfile(user.id, {
      mentorCategory: resolvedCategory,
      headline,
      organization,
      expertise,
      yearsExperience,
      availabilityStatus: resolvedAvail,
      maxMentees,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Update mentor profile error:", err);
    return NextResponse.json({ success: false, error: "Gagal memperbarui profil mentor." }, { status: 500 });
  }
}
