import crypto from "crypto";
import { getDb } from "../db/client";
import { cachedFetch } from "../cache/server-cache";
import { recalculateCareerMaturity } from "./analytics.service";
import { generateCareerRecommendations } from "./career-map.service";

export interface AssessmentItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  assessmentType: "INTEREST_RIASEC" | "COMPETENCY_GENERAL" | "WORK_VALUES";
  instruction: string;
  minEducationLevel: string;
  questionCount: number;
}

export interface QuestionOption {
  label: string;
  value: string;
  score: number;
}

export interface AssessmentQuestion {
  id: string;
  questionText: string;
  questionType: string;
  dimension: string;
  orderNum: number;
  options: QuestionOption[];
}

export interface AssessmentHistoryItem {
  id: string;
  attemptId: string;
  assessmentId: string;
  assessmentSlug: string;
  assessmentTitle: string;
  assessmentType: string;
  summary: string;
  primaryDimension: string;
  secondaryDimension: string | null;
  completedAt: string;
}

const STANDARD_LIKERT_OPTIONS = JSON.stringify([
  { label: "1 - Sangat Tidak Sesuai / Tidak Tertarik", value: "1", score: 1 },
  { label: "2 - Kurang Sesuai / Kurang Tertarik", value: "2", score: 2 },
  { label: "3 - Netral / Cukup", value: "3", score: 3 },
  { label: "4 - Sesuai / Tertarik", value: "4", score: 4 },
  { label: "5 - Sangat Sesuai / Sangat Tertarik", value: "5", score: 5 },
]);

const globalForAssess = globalThis as unknown as {
  __kutubAssessmentCatalogEnsured?: boolean;
};

/**
 * Ensures documented baseline instruments across all 3 official categories
 * (INTEREST_RIASEC, COMPETENCY_GENERAL, WORK_VALUES) exist idempotently.
 */
async function ensureAssessmentCatalogSeeded(): Promise<void> {
  if (globalForAssess.__kutubAssessmentCatalogEnsured) return;
  const db = getDb();

  const extraAssessments = [
    {
      id: "assess-competency-001",
      title: "Self-Assessment Kompetensi & Literasi Digital (SKKNI)",
      slug: "competency-digital",
      description:
        "Evaluasi kesiapan kompetensi teknis dasar, literasi data analitik, komunikasi profesional, dan pemecahan masalah terstruktur.",
      assessmentType: "COMPETENCY_GENERAL",
      instruction:
        "Nilai tingkat penguasaan Anda saat ini dari skala 1 (Belum Pernah Mempelajari) hingga 5 (Mampu Menerapkan Secara Mandiri di Proyek Nyata).",
      minEducationLevel: "SMP",
      questions: [
        ["q-cmp-1", "Mampu mengoperasikan perangkat lunak produktivitas, kolaborasi awan, dan manajemen dokumen digital secara rapi.", "TECHNICAL_LITERACY", 1],
        ["q-cmp-2", "Memahami dasar logika pemrograman, alur kerja sistem digital, atau pembuatan prototipe aplikasi sederhana.", "TECHNICAL_LITERACY", 2],
        ["q-cmp-3", "Terbiasa menjaga keamanan akun digital, privasi data, serta etika berkomunikasi di ruang kerja digital.", "TECHNICAL_LITERACY", 3],
        ["q-cmp-4", "Mampu membaca tabel angka, grafik tren, atau spreadsheet untuk menarik kesimpulan berbasis bukti.", "DATA_ANALYTICAL", 4],
        ["q-cmp-5", "Dapat membersihkan data sederhana dan membandingkan beberapa indikator sebelum mengambil keputusan.", "DATA_ANALYTICAL", 5],
        ["q-cmp-6", "Tertarik mengevaluasi efektivitas sebuah solusi menggunakan data kuantitatif yang terukur.", "DATA_ANALYTICAL", 6],
        ["q-cmp-7", "Mampu mempresentasikan ide atau laporan hasil kerja secara runtut di hadapan teman, guru, atau mentor.", "COMMUNICATION", 7],
        ["q-cmp-8", "Dapat mendengarkan masukan dari anggota tim dan menyusun kesepakatan kerja bersama secara konstruktif.", "COMMUNICATION", 8],
        ["q-cmp-9", "Terbiasa menulis dokumentasi singkat atau ringkasan proyek yang mudah dipahami pembaca.", "COMMUNICATION", 9],
        ["q-cmp-10", "Mampu memecah masalah kompleks menjadi langkah-langkah kecil yang dapat dieksekusi satu per satu.", "PROBLEM_SOLVING", 10],
        ["q-cmp-11", "Berinisiatif mencari referensi teknis atau alternatif solusi ketika menghadapi kendala di tugas proyek.", "PROBLEM_SOLVING", 11],
        ["q-cmp-12", "Mampu mengevaluasi kelebihan dan risiko beberapa opsi sebelum memilih solusi terbaik.", "PROBLEM_SOLVING", 12],
      ],
    },
    {
      id: "assess-potential-001",
      title: "Inventori Potensi & Nilai Kerja (O*NET Work Values)",
      slug: "work-values-potential",
      description:
        "Mengidentifikasi pendorong motivasi intrinsik dan lingkungan kerja ideal Anda (Pencapaian, Kemandirian, Inovasi, dan Kolaborasi).",
      assessmentType: "WORK_VALUES",
      instruction:
        "Tentukan seberapa penting faktor nilai kerja di bawah ini bagi kepuasan dan performa terbaik Anda (1 = Tidak Penting, 5 = Sangat Penting).",
      minEducationLevel: "SMA",
      questions: [
        ["q-val-1", "Melihat hasil nyata dan dampak langsung dari usaha serta keahlian yang saya kerjakan.", "ACHIEVEMENT", 1],
        ["q-val-2", "Menghadapi tantangan target yang jelas sehingga saya terus berkembang menjadi lebih kompeten.", "ACHIEVEMENT", 2],
        ["q-val-3", "Menyelesaikan proyek yang memberikan rasa bangga atas kualitas karya pribadi.", "ACHIEVEMENT", 3],
        ["q-val-4", "Memiliki kebebasan merencanakan cara kerja dan mengambil inisiatif keputusan sendiri.", "INDEPENDENCE", 4],
        ["q-val-5", "Mengeksplorasi ide-ide kreatif baru tanpa terikat pola kerja yang terlalu kaku.", "INDEPENDENCE", 5],
        ["q-val-6", "Bekerja di lingkungan yang menghargai eksperimen dan otonomi penyelesaian tugas.", "INDEPENDENCE", 6],
        ["q-val-7", "Memiliki peluang jelas untuk naik peran, memimpin proyek, atau memperoleh pengakuan profesional.", "RECOGNITION", 7],
        ["q-val-8", "Berkontribusi dalam posisi yang strategis bagi keputusan tim maupun organisasi.", "RECOGNITION", 8],
        ["q-val-9", "Mendapatkan umpan balik terstruktur atas prestasi dan kontribusi saya.", "RECOGNITION", 9],
        ["q-val-10", "Bekerja dalam tim yang suportif, ramah, dan saling membantu mengatasi hambatan.", "SUPPORT", 10],
        ["q-val-11", "Memiliki mentor atau pimpinan yang membimbing perkembangan kompetensi secara adil.", "SUPPORT", 11],
        ["q-val-12", "Merasa pekerjaan saya membantu kesejahteraan siswa, pengguna, atau masyarakat luas.", "SUPPORT", 12],
      ],
    },
  ];

  try {
    for (const item of extraAssessments) {
      await db.execute({
        sql: `INSERT INTO assessments (id, title, slug, description, assessment_type, instruction, min_education_level, version, is_active)
              VALUES (?, ?, ?, ?, ?, ?, ?, 1, 1)
              ON CONFLICT (id) DO NOTHING;`,
        args: [
          item.id,
          item.title,
          item.slug,
          item.description,
          item.assessmentType,
          item.instruction,
          item.minEducationLevel,
        ],
      });

      for (const q of item.questions) {
        await db.execute({
          sql: `INSERT INTO assessment_questions (id, assessment_id, question_text, question_type, dimension, order_num, options_json)
                VALUES (?, ?, ?, 'LIKERT_5', ?, ?, ?)
                ON CONFLICT (id) DO NOTHING;`,
          args: [q[0], item.id, q[1], q[2], q[3], STANDARD_LIKERT_OPTIONS],
        });
      }
    }
    globalForAssess.__kutubAssessmentCatalogEnsured = true;
  } catch (err) {
    console.warn("ensureAssessmentCatalogSeeded notice:", err);
  }
}

export async function getAssessmentCatalog(): Promise<AssessmentItem[]> {
  return cachedFetch(
    "catalog:assessments",
    120_000,
    async () => {
      await ensureAssessmentCatalogSeeded();
      const db = getDb();
      const res = await db.execute(`
        SELECT a.id, a.title, a.slug, a.description, a.assessment_type, a.instruction, a.min_education_level,
               COUNT(q.id) as question_count
        FROM assessments a
        LEFT JOIN assessment_questions q ON a.id = q.assessment_id
        WHERE a.is_active = 1
        GROUP BY a.id, a.title, a.slug, a.description, a.assessment_type, a.instruction, a.min_education_level, a.created_at
        ORDER BY a.created_at ASC;
      `);

      return res.rows.map((r) => ({
        id: String(r.id),
        title: String(r.title),
        slug: String(r.slug),
        description: String(r.description),
        assessmentType: String(r.assessment_type) as AssessmentItem["assessmentType"],
        instruction: String(r.instruction),
        minEducationLevel: String(r.min_education_level),
        questionCount: Number(r.question_count || 0),
      }));
    },
    { staleTtlMs: 600_000 }
  );
}

export async function getAssessmentDetails(assessmentIdOrSlug: string): Promise<{
  assessment: AssessmentItem;
  questions: AssessmentQuestion[];
} | null> {
  return cachedFetch(
    `catalog:assessment:${assessmentIdOrSlug}`,
    120_000,
    async () => {
      await ensureAssessmentCatalogSeeded();
      const db = getDb();
      const aRes = await db.execute({
        sql: `SELECT a.id, a.title, a.slug, a.description, a.assessment_type, a.instruction, a.min_education_level,
                     COUNT(q.id) as question_count
              FROM assessments a
              LEFT JOIN assessment_questions q ON a.id = q.assessment_id
              WHERE a.id = ? OR a.slug = ?
              GROUP BY a.id, a.title, a.slug, a.description, a.assessment_type, a.instruction, a.min_education_level;`,
        args: [assessmentIdOrSlug, assessmentIdOrSlug],
      });

      if (aRes.rows.length === 0) return null;
      const aRow = aRes.rows[0];

      const assessment: AssessmentItem = {
        id: String(aRow.id),
        title: String(aRow.title),
        slug: String(aRow.slug),
        description: String(aRow.description),
        assessmentType: String(aRow.assessment_type) as AssessmentItem["assessmentType"],
        instruction: String(aRow.instruction),
        minEducationLevel: String(aRow.min_education_level),
        questionCount: Number(aRow.question_count || 0),
      };

      const qRes = await db.execute({
        sql: `SELECT * FROM assessment_questions WHERE assessment_id = ? ORDER BY order_num ASC;`,
        args: [assessment.id],
      });

      const questions: AssessmentQuestion[] = qRes.rows.map((q) => {
        let options: QuestionOption[] = [];
        try {
          options = JSON.parse(String(q.options_json));
        } catch {
          options = [];
        }
        return {
          id: String(q.id),
          questionText: String(q.question_text),
          questionType: String(q.question_type),
          dimension: String(q.dimension),
          orderNum: Number(q.order_num),
          options,
        };
      });

      return { assessment, questions };
    },
    { staleTtlMs: 600_000 }
  );
}

export async function getActiveDraftAttempt(
  userId: string,
  assessmentId: string
): Promise<{
  attemptId: string;
  answers: Record<string, { value: string; score: number }>;
} | null> {
  const db = getDb();
  const attRes = await db.execute({
    sql: `SELECT id FROM assessment_attempts
          WHERE user_id = ? AND assessment_id = ? AND status = 'IN_PROGRESS'
          ORDER BY started_at DESC
          LIMIT 1;`,
    args: [userId, assessmentId],
  });

  if (attRes.rows.length === 0) return null;
  const attemptId = String(attRes.rows[0].id);

  const ansRes = await db.execute({
    sql: `SELECT question_id, selected_value, score_value FROM assessment_answers WHERE attempt_id = ?;`,
    args: [attemptId],
  });

  const answers: Record<string, { value: string; score: number }> = {};
  for (const row of ansRes.rows) {
    answers[String(row.question_id)] = {
      value: String(row.selected_value),
      score: Number(row.score_value),
    };
  }

  return { attemptId, answers };
}

export async function saveAssessmentDraft(
  userId: string,
  assessmentIdOrSlug: string,
  answers: Array<{ questionId: string; selectedValue: string }>
): Promise<{ success: boolean; attemptId?: string; savedCount?: number; error?: string }> {
  const db = getDb();
  const details = await getAssessmentDetails(assessmentIdOrSlug);
  if (!details) {
    return { success: false, error: "Instrumen asesmen tidak ditemukan." };
  }

  const questionMap = new Map(details.questions.map((q) => [q.id, q]));

  const draft = await getActiveDraftAttempt(userId, details.assessment.id);
  let attemptId = draft?.attemptId;

  if (!attemptId) {
    attemptId = `att-${crypto.randomUUID()}`;
    await db.execute({
      sql: `INSERT INTO assessment_attempts (id, user_id, assessment_id, version, status)
            VALUES (?, ?, ?, 1, 'IN_PROGRESS');`,
      args: [attemptId, userId, details.assessment.id],
    });
  }

  let savedCount = 0;
  for (const ans of answers) {
    const q = questionMap.get(ans.questionId);
    if (!q) continue;
    const matchedOpt = q.options.find((opt) => opt.value === String(ans.selectedValue));
    if (!matchedOpt) continue;

    await db.execute({
      sql: `INSERT INTO assessment_answers (id, attempt_id, question_id, selected_value, score_value)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT (attempt_id, question_id) DO UPDATE SET
              selected_value = excluded.selected_value,
              score_value = excluded.score_value;`,
      args: [
        `ans-${crypto.randomUUID()}`,
        attemptId,
        q.id,
        matchedOpt.value,
        matchedOpt.score,
      ],
    });
    savedCount++;
  }

  return { success: true, attemptId, savedCount };
}

function buildInterpretation(
  assessmentType: AssessmentItem["assessmentType"],
  sortedDims: Array<[string, number]>
): { summary: string; interpretation: string; nextSteps: string } {
  const primaryDim = sortedDims[0]?.[0] || "GENERAL";
  const secondaryDim = sortedDims[1]?.[0] || null;

  if (assessmentType === "COMPETENCY_GENERAL") {
    const compDesc: Record<string, string> = {
      TECHNICAL_LITERACY: "Kecakapan penggunaan perangkat lunak, sistem kerja digital, dan prinsip keamanan informasi.",
      DATA_ANALYTICAL: "Kemampuan membaca tren numerik, mengolah tabel data, dan mengambil keputusan berbasis bukti.",
      COMMUNICATION: "Artikulasi ide lisan/tulisan, kolaborasi tim, dan penyampaian laporan yang efektif.",
      PROBLEM_SOLVING: "Kemampuan memecah masalah kompleks menjadi langkah solusi yang logis dan mandiri.",
    };
    const summary = `Profil Kesiapan Kompetensi: ${primaryDim}${secondaryDim ? ` & ${secondaryDim}` : ""}`;
    const interpretation = `Kekuatan kompetensi tertinggi Anda saat ini berada pada ${primaryDim}: ${compDesc[primaryDim] || ""}${
      secondaryDim ? ` Didukung oleh ${secondaryDim}: ${compDesc[secondaryDim] || ""}` : ""
    }`;
    const lowDim = sortedDims[sortedDims.length - 1]?.[0];
    const nextSteps = `1. Petakan kesenjangan keahlian pada modul Career Map (MAP) untuk target profesi pilihanmu.\n2. Prioritaskan penguatan dimensi ${lowDim || "kompetensi pendukung"} melalui aktivitas IDP.\n3. Lampirkan bukti proyek pada Digital Skill Passport (PROVE).`;
    return { summary, interpretation, nextSteps };
  }

  if (assessmentType === "WORK_VALUES") {
    const valDesc: Record<string, string> = {
      ACHIEVEMENT: "Termotivasi oleh hasil kerja nyata, tantangan bermakna, dan pencapaian standar tinggi.",
      INDEPENDENCE: "Berkembang optimal saat diberi otonomi merancang ide dan metode penyelesaian tugas.",
      RECOGNITION: "Menghargai kejelasan jalur kepemimpinan, kontribusi strategis, dan pengakuan prestasi.",
      SUPPORT: "Mengutamakan iklim kolaborasi suportif, pendampingan mentor, dan dampak sosial.",
    };
    const summary = `Profil Nilai Kerja: ${primaryDim}${secondaryDim ? ` · ${secondaryDim}` : ""}`;
    const interpretation = `Pendorong potensi utama Anda berasal dari nilai ${primaryDim}: ${valDesc[primaryDim] || ""}${
      secondaryDim ? ` Disertai orientasi ${secondaryDim}: ${valDesc[secondaryDim] || ""}` : ""
    }`;
    const nextSteps = `1. Gunakan profil nilai kerja ini saat membandingkan lingkungan organisasi pada modul MATCH.\n2. Diskusikan preferensi lingkungan kerja Anda dengan AI Career Mentor maupun mentor manusia.`;
    return { summary, interpretation, nextSteps };
  }

  const hollandDescriptions: Record<string, string> = {
    REALISTIC: "Menyukai aktivitas praktis, mekanis, teknis, dan interaksi langsung dengan objek nyata atau perkakas.",
    INVESTIGATIVE: "Memiliki rasa ingin tahu analitis tinggi, pemikir mandiri, menyukai observasi sains dan penyelesaian masalah logis.",
    ARTISTIC: "Ekspresif, kreatif, imajinatif, menyukai inovasi desain, estetika, dan lingkungan kerja fleksibel.",
    SOCIAL: "Empatik, komunikatif, senang mengajar, membimbing, dan bekerja sama membantu orang lain.",
    ENTERPRISING: "Percaya diri, persuasif, memiliki jiwa kepemimpinan, dan tertarik pada inisiatif bisnis atau proyek strategis.",
    CONVENTIONAL: "Teliti, teratur, metodis, menyukai akurasi data, prosedur standar, dan pengelolaan sistem terstruktur.",
  };
  const codeChars = sortedDims.slice(0, 3).map(([d]) => d[0]).join("");
  const summary = `Profil Holland RIASEC: ${codeChars} (${primaryDim}${secondaryDim ? " - " + secondaryDim : ""})`;
  const interpretation = `Berdasarkan skor jawabanmu, kekuatan minat utamamu berada pada dimensi ${primaryDim}: ${hollandDescriptions[primaryDim] || ""} ${
    secondaryDim ? "Didukung oleh dimensi " + secondaryDim + ": " + (hollandDescriptions[secondaryDim] || "") : ""
  }`;
  const nextSteps = `1. Telusuri katalog profesi yang cocok dengan kode minat ${codeChars} pada modul Career Map.\n2. Tetapkan 1 target profesi awal untuk memulai analisis skill gap.\n3. Susun Individual Development Plan (IDP) untuk mengasah kompetensi teknis dan soft skill yang relevan.`;
  return { summary, interpretation, nextSteps };
}

export async function submitAssessmentAttempt(
  userId: string,
  assessmentIdOrSlug: string,
  answers: Array<{ questionId: string; selectedValue: string }>,
  requestedAttemptId?: string
): Promise<{ success: boolean; attemptId?: string; duplicate?: boolean; error?: string }> {
  const db = getDb();

  const details = await getAssessmentDetails(assessmentIdOrSlug);
  if (!details) {
    return { success: false, error: "Asesmen tidak ditemukan." };
  }

  // Prevent duplicate submission if attemptId was already evaluated
  if (requestedAttemptId) {
    const existingRes = await db.execute({
      sql: `SELECT id, status FROM assessment_attempts WHERE id = ? AND user_id = ? LIMIT 1;`,
      args: [requestedAttemptId, userId],
    });
    if (existingRes.rows[0]?.status === "EVALUATED") {
      return { success: true, attemptId: requestedAttemptId, duplicate: true };
    }
  }

  // Authoritatively match each question option on the server (never trust client-submitted scores)
  const questionMap = new Map(details.questions.map((q) => [q.id, q]));
  const normalizedAnswers: Array<{ questionId: string; selectedValue: string; scoreValue: number; dimension: string }> = [];
  const seenQuestions = new Set<string>();

  for (const a of answers) {
    if (seenQuestions.has(a.questionId)) continue;
    const q = questionMap.get(a.questionId);
    if (!q) continue;
    const matchedOption = q.options.find((opt) => opt.value === String(a.selectedValue));
    if (!matchedOption) {
      return {
        success: false,
        error: `Pilihan jawaban tidak valid pada pertanyaan #${q.orderNum}.`,
      };
    }
    seenQuestions.add(a.questionId);
    normalizedAnswers.push({
      questionId: q.id,
      selectedValue: matchedOption.value,
      scoreValue: matchedOption.score,
      dimension: q.dimension,
    });
  }

  if (normalizedAnswers.length < details.questions.length) {
    return {
      success: false,
      error: `Harap jawab seluruh ${details.questions.length} pertanyaan sebelum mengirim.`,
    };
  }

  // Deterministic dimension scoring
  const dimensionsMap: Record<string, number> = {};
  for (const q of details.questions) {
    if (!(q.dimension in dimensionsMap)) {
      dimensionsMap[q.dimension] = 0;
    }
  }
  for (const ans of normalizedAnswers) {
    dimensionsMap[ans.dimension] = (dimensionsMap[ans.dimension] || 0) + ans.scoreValue;
  }

  const sortedDims = Object.entries(dimensionsMap).sort((a, b) => b[1] - a[1]);
  const primaryDim = sortedDims[0]?.[0] || "GENERAL";
  const secondaryDim = sortedDims[1]?.[0] || null;

  const { summary, interpretation, nextSteps } = buildInterpretation(
    details.assessment.assessmentType,
    sortedDims
  );

  // Reuse active draft attempt if one exists, otherwise create a fresh evaluated attempt
  let attemptId = requestedAttemptId;
  if (!attemptId) {
    const activeDraft = await getActiveDraftAttempt(userId, details.assessment.id);
    attemptId = activeDraft?.attemptId || `att-${crypto.randomUUID()}`;
  }

  const existingAttempt = await db.execute({
    sql: `SELECT id, status FROM assessment_attempts WHERE id = ? AND user_id = ? LIMIT 1;`,
    args: [attemptId, userId],
  });

  if (existingAttempt.rows[0]?.status === "EVALUATED") {
    return { success: true, attemptId, duplicate: true };
  }

  if (existingAttempt.rows.length > 0) {
    await db.execute({
      sql: `UPDATE assessment_attempts SET status = 'EVALUATED', completed_at = CURRENT_TIMESTAMP WHERE id = ?;`,
      args: [attemptId],
    });
  } else {
    await db.execute({
      sql: `INSERT INTO assessment_attempts (id, user_id, assessment_id, version, status, completed_at)
            VALUES (?, ?, ?, 1, 'EVALUATED', CURRENT_TIMESTAMP);`,
      args: [attemptId, userId, details.assessment.id],
    });
  }

  for (const ans of normalizedAnswers) {
    await db.execute({
      sql: `INSERT INTO assessment_answers (id, attempt_id, question_id, selected_value, score_value)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT (attempt_id, question_id) DO UPDATE SET
              selected_value = excluded.selected_value,
              score_value = excluded.score_value;`,
      args: [
        `ans-${crypto.randomUUID()}`,
        attemptId,
        ans.questionId,
        ans.selectedValue,
        ans.scoreValue,
      ],
    });
  }

  const resultId = `res-${crypto.randomUUID()}`;
  await db.execute({
    sql: `INSERT INTO assessment_results (id, attempt_id, user_id, assessment_id, summary, primary_dimension, secondary_dimension, dimensions_json, interpretation, next_steps)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT (attempt_id) DO NOTHING;`,
    args: [
      resultId,
      attemptId,
      userId,
      details.assessment.id,
      summary,
      primaryDim,
      secondaryDim,
      JSON.stringify(dimensionsMap),
      interpretation,
      nextSteps,
    ],
  });

  // Trigger downstream MAP recommendations & evidence-based maturity recalculation
  await generateCareerRecommendations(userId);
  await recalculateCareerMaturity(userId);

  const { createPreferenceAwareNotification } = await import("./notification.service");
  await createPreferenceAwareNotification({
    userId,
    type: "SYSTEM",
    preferenceKey: "notifyAssessment",
    title: "Hasil Asesmen Karier Tersedia",
    message: `Asesmen ${details.assessment.title} telah selesai dinilai (${primaryDim}${
      secondaryDim ? `/${secondaryDim}` : ""
    }) dan pemetaan karier MAP Anda diperbarui.`,
    linkUrl: `/assessment-results/${attemptId}`,
  });

  return { success: true, attemptId, duplicate: false };
}

export async function getAssessmentResultByAttempt(
  attemptId: string
): Promise<Record<string, unknown> | null> {
  const db = getDb();
  const res = await db.execute({
    sql: `SELECT r.*, a.title as assessment_title, a.assessment_type, a.slug as assessment_slug
          FROM assessment_results r
          JOIN assessments a ON r.assessment_id = a.id
          WHERE r.attempt_id = ?
          LIMIT 1;`,
    args: [attemptId],
  });

  if (res.rows.length === 0) return null;
  const row = res.rows[0];

  let dimensions: Record<string, number> = {};
  try {
    dimensions = JSON.parse(String(row.dimensions_json));
  } catch {
    dimensions = {};
  }

  // Compute exact maximum score per dimension from stored questions & option weights
  const qRes = await db.execute({
    sql: `SELECT dimension, options_json FROM assessment_questions WHERE assessment_id = ?;`,
    args: [String(row.assessment_id)],
  });

  const dimensionMaxScores: Record<string, number> = {};
  for (const q of qRes.rows) {
    const dim = String(q.dimension);
    let maxOptScore = 5;
    try {
      const opts = JSON.parse(String(q.options_json)) as QuestionOption[];
      if (Array.isArray(opts) && opts.length > 0) {
        maxOptScore = Math.max(...opts.map((o) => Number(o.score || 0)));
      }
    } catch {
      maxOptScore = 5;
    }
    dimensionMaxScores[dim] = (dimensionMaxScores[dim] || 0) + maxOptScore;
  }

  return {
    id: String(row.id),
    attemptId: String(row.attempt_id),
    userId: String(row.user_id),
    assessmentId: String(row.assessment_id),
    assessmentSlug: String(row.assessment_slug),
    assessmentTitle: String(row.assessment_title),
    assessmentType: String(row.assessment_type),
    summary: String(row.summary),
    primaryDimension: String(row.primary_dimension),
    secondaryDimension: row.secondary_dimension ? String(row.secondary_dimension) : null,
    dimensions,
    dimensionMaxScores,
    interpretation: String(row.interpretation),
    nextSteps: String(row.next_steps),
    createdAt: String(row.created_at),
  };
}

export async function getUserAssessmentHistory(userId: string): Promise<AssessmentHistoryItem[]> {
  const db = getDb();
  const res = await db.execute({
    sql: `SELECT r.id, r.attempt_id, r.assessment_id, r.summary, r.primary_dimension, r.secondary_dimension,
                 a.title as assessment_title, a.slug as assessment_slug, a.assessment_type,
                 att.completed_at, r.created_at
          FROM assessment_results r
          JOIN assessments a ON r.assessment_id = a.id
          JOIN assessment_attempts att ON r.attempt_id = att.id
          WHERE r.user_id = ?
          ORDER BY COALESCE(att.completed_at, r.created_at) DESC;`,
    args: [userId],
  });

  return res.rows.map((row) => ({
    id: String(row.id),
    attemptId: String(row.attempt_id),
    assessmentId: String(row.assessment_id),
    assessmentSlug: String(row.assessment_slug),
    assessmentTitle: String(row.assessment_title),
    assessmentType: String(row.assessment_type),
    summary: String(row.summary),
    primaryDimension: String(row.primary_dimension),
    secondaryDimension: row.secondary_dimension ? String(row.secondary_dimension) : null,
    completedAt: String(row.completed_at || row.created_at),
  }));
}
