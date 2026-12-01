import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getUserProfile,
  ProfileUpdatePayload,
  updateUserProfile,
} from "@/lib/services/auth.service";
import { CareerStage, EducationLevel } from "@/lib/services/career-stage.service";

export const dynamic = "force-dynamic";

const VALID_EDU_LEVELS: EducationLevel[] = [
  "SMP",
  "SMA",
  "SMK",
  "MA",
  "MAHASISWA",
  "MAHASISWA_AKHIR",
  "UMUM",
];

const VALID_CAREER_STAGES: CareerStage[] = ["EXPLORE", "PLAN", "DEVELOP", "TRANSITION"];

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  const profile = await getUserProfile(user.id);
  if (!profile) {
    return NextResponse.json(
      { success: false, error: "Profil tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, profile });
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;

    const edu =
      typeof body.educationLevel === "string" &&
      VALID_EDU_LEVELS.includes(body.educationLevel as EducationLevel)
        ? (body.educationLevel as EducationLevel)
        : undefined;

    const stage =
      typeof body.careerStage === "string" &&
      VALID_CAREER_STAGES.includes(body.careerStage as CareerStage)
        ? (body.careerStage as CareerStage)
        : undefined;

    let graduationYear: number | null | undefined = undefined;
    if (body.graduationYear === null || body.graduationYear === "") {
      graduationYear = null;
    } else if (body.graduationYear !== undefined) {
      const parsed = Number(body.graduationYear);
      if (Number.isNaN(parsed)) {
        return NextResponse.json(
          { success: false, error: "Tahun kelulusan harus berupa angka valid." },
          { status: 400 }
        );
      }
      graduationYear = Math.round(parsed);
    }

    const payload: ProfileUpdatePayload = {
      fullName: typeof body.fullName === "string" ? body.fullName : undefined,
      avatarUrl:
        body.avatarUrl === null || typeof body.avatarUrl === "string"
          ? (body.avatarUrl as string | null)
          : undefined,
      phone: typeof body.phone === "string" ? body.phone : undefined,
      location: typeof body.location === "string" ? body.location : undefined,
      bio: typeof body.bio === "string" ? body.bio : undefined,
      educationLevel: edu,
      schoolName: typeof body.schoolName === "string" ? body.schoolName : undefined,
      studyProgram: typeof body.studyProgram === "string" ? body.studyProgram : undefined,
      graduationYear,
      interests: typeof body.interests === "string" ? body.interests : undefined,
      preferredFields:
        typeof body.preferredFields === "string" ? body.preferredFields : undefined,
      initialCareerInterests:
        typeof body.initialCareerInterests === "string"
          ? body.initialCareerInterests
          : undefined,
      targetCareerId:
        body.targetCareerId === null || typeof body.targetCareerId === "string"
          ? (body.targetCareerId as string | null)
          : undefined,
      studyGoal: typeof body.studyGoal === "string" ? body.studyGoal : undefined,
      careerAspiration:
        typeof body.careerAspiration === "string" ? body.careerAspiration : undefined,
      shortTermGoal:
        typeof body.shortTermGoal === "string" ? body.shortTermGoal : undefined,
      longTermGoal: typeof body.longTermGoal === "string" ? body.longTermGoal : undefined,
      existingSkills:
        typeof body.existingSkills === "string" ? body.existingSkills : undefined,
      projectsSummary:
        typeof body.projectsSummary === "string" ? body.projectsSummary : undefined,
      experienceSummary:
        typeof body.experienceSummary === "string" ? body.experienceSummary : undefined,
      certificationsSummary:
        typeof body.certificationsSummary === "string"
          ? body.certificationsSummary
          : undefined,
      careerStage: stage,
      isPublic: typeof body.isPublic === "number" || typeof body.isPublic === "boolean" ? (body.isPublic ? 1 : 0) : undefined,
      institutionCode:
        typeof body.institutionCode === "string" ? body.institutionCode : undefined,
    };

    const result = await updateUserProfile(user.id, payload);
    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    const updatedProfile = await getUserProfile(user.id);
    return NextResponse.json({ success: true, profile: updatedProfile });
  } catch (err) {
    console.error("Profile update error:", err);
    return NextResponse.json(
      { success: false, error: "Gagal memperbarui profil pengguna." },
      { status: 500 }
    );
  }
}
