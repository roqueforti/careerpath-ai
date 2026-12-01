import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getUserProfile,
  ProfileUpdatePayload,
  saveOnboardingProgress,
} from "@/lib/services/auth.service";
import {
  CareerStage,
  EducationLevel,
  getCareerStageRules,
} from "@/lib/services/career-stage.service";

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

function parseOnboardingPayload(body: Record<string, unknown>): ProfileUpdatePayload {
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

  const gradYearRaw = body.graduationYear;
  let graduationYear: number | null | undefined = undefined;
  if (gradYearRaw === null || gradYearRaw === "") {
    graduationYear = null;
  } else if (gradYearRaw !== undefined) {
    const parsed = Number(gradYearRaw);
    if (!Number.isNaN(parsed)) {
      graduationYear = Math.round(parsed);
    }
  }

  return {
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
    institutionCode:
      typeof body.institutionCode === "string" ? body.institutionCode : undefined,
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
    onboardingStep:
      typeof body.onboardingStep === "number" ? body.onboardingStep : undefined,
  };
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { success: false, error: "Sesi tidak ditemukan. Silakan masuk terlebih dahulu." },
      { status: 401 }
    );
  }

  const [profile, stageRules] = await Promise.all([
    getUserProfile(user.id),
    getCareerStageRules(),
  ]);

  if (!profile) {
    return NextResponse.json(
      { success: false, error: "Profil pengguna tidak ditemukan." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    success: true,
    profile,
    stageRules,
  });
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Sesi tidak ditemukan. Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const payload = parseOnboardingPayload(body);

    const result = await saveOnboardingProgress(user.id, payload, false);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Gagal menyimpan progres onboarding." },
        { status: 400 }
      );
    }

    const updatedProfile = await getUserProfile(user.id);
    return NextResponse.json({
      success: true,
      user: result.user,
      careerStage: result.careerStage,
      profileCompletion: result.profileCompletion,
      profile: updatedProfile,
    });
  } catch (err) {
    console.error("Onboarding draft save error:", err);
    return NextResponse.json(
      { success: false, error: "Terjadi gangguan saat menyimpan draf onboarding." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: "Sesi tidak ditemukan. Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const payload = parseOnboardingPayload(body);

    if (!payload.fullName?.trim() || payload.fullName.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: "Nama lengkap minimal 2 karakter wajib diisi." },
        { status: 400 }
      );
    }

    if (!payload.educationLevel) {
      return NextResponse.json(
        { success: false, error: "Jenjang pendidikan wajib dipilih." },
        { status: 400 }
      );
    }

    const result = await saveOnboardingProgress(user.id, payload, true);
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Gagal menyelesaikan onboarding." },
        { status: 400 }
      );
    }

    const updatedProfile = await getUserProfile(user.id);
    return NextResponse.json({
      success: true,
      user: result.user,
      careerStage: result.careerStage,
      profileCompletion: result.profileCompletion,
      profile: updatedProfile,
      redirectTo: result.redirectTo || "/dashboard",
    });
  } catch (err) {
    console.error("Onboarding submit error:", err);
    return NextResponse.json(
      { success: false, error: "Terjadi gangguan saat menyelesaikan onboarding." },
      { status: 500 }
    );
  }
}
