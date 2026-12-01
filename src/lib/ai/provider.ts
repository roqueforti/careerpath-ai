export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimated: boolean;
}

export interface AiResponse {
  content: string;
  provider: "gemini" | "openai" | "simulation-fallback";
  model: string;
  latencyMs: number;
  tokenUsage: TokenUsage;
}

function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs = 25000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function callAiProvider(
  messages: ChatMessage[],
  options?: {
    temperature?: number;
    maxTokens?: number;
  }
): Promise<AiResponse> {
  const startTime = Date.now();
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;
  const promptChars = messages.reduce((sum, m) => sum + m.content.length, 0);

  // 1. Try Google Gemini API if server key is configured
  if (geminiKey) {
    const systemInstruction = messages.find((m) => m.role === "system")?.content;
    const conversation = messages
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    const payload: Record<string, unknown> = {
      contents: conversation,
      generationConfig: {
        temperature: options?.temperature ?? 0.6,
        maxOutputTokens: options?.maxTokens ?? 1400,
      },
    };

    if (systemInstruction) {
      payload.systemInstruction = {
        parts: [{ text: systemInstruction }],
      };
    }

    const configuredModel = process.env.GEMINI_MODEL?.trim();
    const candidateModels = Array.from(
      new Set(
        [
          configuredModel,
          "gemini-2.5-flash",
          "gemini-2.5-flash-lite",
          "gemini-2.0-flash",
        ].filter((m): m is string => Boolean(m))
      )
    );

    for (const model of candidateModels) {
      try {
        const res = await fetchWithTimeout(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-goog-api-key": geminiKey,
            },
            body: JSON.stringify(payload),
          }
        );

        if (res.ok) {
          const data = await res.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (typeof text === "string" && text.trim().length > 0) {
            const usage = data?.usageMetadata;
            const promptTokens = Number(usage?.promptTokenCount ?? estimateTokens(String(promptChars)));
            const completionTokens = Number(usage?.candidatesTokenCount ?? estimateTokens(text));
            return {
              content: text,
              provider: "gemini",
              model,
              latencyMs: Date.now() - startTime,
              tokenUsage: {
                promptTokens,
                completionTokens,
                totalTokens: Number(usage?.totalTokenCount ?? promptTokens + completionTokens),
                estimated: !usage,
              },
            };
          }
        }
      } catch {
        // Fallback to next candidate model safely without exposing secrets
      }
    }
  }

  // 2. Try OpenAI API if server key is configured
  if (openaiKey) {
    const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
    try {
      const res = await fetchWithTimeout("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: options?.temperature ?? 0.6,
          max_tokens: options?.maxTokens ?? 1400,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        if (typeof text === "string" && text.trim().length > 0) {
          const usage = data?.usage;
          const promptTokens = Number(usage?.prompt_tokens ?? estimateTokens(String(promptChars)));
          const completionTokens = Number(usage?.completion_tokens ?? estimateTokens(text));
          return {
            content: text,
            provider: "openai",
            model,
            latencyMs: Date.now() - startTime,
            tokenUsage: {
              promptTokens,
              completionTokens,
              totalTokens: Number(usage?.total_tokens ?? promptTokens + completionTokens),
              estimated: !usage,
            },
          };
        }
      }
    } catch {
      // Fall through to deterministic context-grounded fallback
    }
  }

  // 3. Context-grounded deterministic fallback when external LLM keys are absent or unavailable
  const systemText = messages.find((m) => m.role === "system")?.content || "";
  const lastUserMessage = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const fallbackReply = generateContextGroundedFallback(systemText, lastUserMessage);

  const pTok = estimateTokens(systemText + lastUserMessage);
  const cTok = estimateTokens(fallbackReply);
  return {
    content: fallbackReply,
    provider: "simulation-fallback",
    model: "context-grounded-fallback",
    latencyMs: Date.now() - startTime,
    tokenUsage: {
      promptTokens: pTok,
      completionTokens: cTok,
      totalTokens: pTok + cTok,
      estimated: true,
    },
  };
}

function extractContextLine(systemText: string, prefix: string): string {
  const line = systemText
    .split("\n")
    .find((l) => l.trim().startsWith(prefix));
  return line ? line.replace(prefix, "").trim() : "Belum tersedia pada konteks aktif";
}

function generateContextGroundedFallback(systemText: string, prompt: string): string {
  const p = prompt.toLowerCase();
  const targetCareer = extractContextLine(systemText, "- Target Profesi Pilihan:");
  const assessment = extractContextLine(systemText, "- Hasil Asesmen:");
  const verifiedSkills = extractContextLine(systemText, "- Kompetensi Terbukti (PROVE):");
  const skillGaps = extractContextLine(systemText, "- Gap Kompetensi Target:");
  const idpStatus = extractContextLine(systemText, "- IDP Aktif:");
  const portfolioInfo = extractContextLine(systemText, "- Portofolio PROVE:");

  if (p.includes("draft idp") || (p.includes("json") && p.includes("idp"))) {
    return JSON.stringify({
      title: `Roadmap Pengembangan: ${targetCareer}`,
      rationale: `Fokus menutup gap kompetensi (${skillGaps}) untuk mendukung target ${targetCareer}.`,
      target_end_date: "2026-12-31",
      activities: [
        {
          title: "Kuasai Kompetensi Prioritas dari Gap Analysis",
          description: `Pelajari kompetensi yang masih dibutuhkan (${skillGaps}) menggunakan katalog Learning Resources pada modul DEVELOP.`,
          priority: "HIGH",
          target_weeks: 4,
          success_indicators: "Catatan pembelajaran dan sertifikat modul terunggah di PROVE",
        },
        {
          title: `Bangun Proyek Portofolio Relevan untuk ${targetCareer}`,
          description: "Terapkan studi kasus nyata di repositori terbuka dan dokumentasikan peran serta dampaknya.",
          priority: "HIGH",
          target_weeks: 6,
          success_indicators: "Tautan repositori publik dengan dokumentasi dan bukti terverifikasi",
        },
        {
          title: "Ajukan Validasi Bukti di Skill Passport",
          description: "Kirim bukti karya ke modul PROVE agar ditinjau mentor pembimbing.",
          priority: "MEDIUM",
          target_weeks: 2,
          success_indicators: "Status bukti TERVALIDASI di PROVE Skill Passport",
        },
      ],
    });
  }

  if (p.includes("wawancara") || p.includes("interview") || p.includes("star")) {
    return `[Mode Terstruktur — Berbasis Profil Anda]\n\nUntuk persiapan wawancara **${targetCareer}**:\n\n1. **Evaluasi Jawaban / Kesiapan Anda:**\n   - Data terverifikasi di profil Anda saat ini: **${verifiedSkills}** | Portofolio: **${portfolioInfo}**.\n   - Catatan kejujuran data: Pastikan Anda hanya menceritakan proyek atau kompetensi yang benar-benar sudah Anda kerjakan dan dokumentasikan.\n\n2. **Pertanyaan Latihan STAR (Untuk Anda Jawab):**\n   - *Situation & Task:* Ceritakan konteks salah satu karya Anda (${portfolioInfo}) dan target masalah yang harus diselesaikan.\n   - *Action:* Keputusan teknis atau metode apa yang Anda ambil secara pribadi?\n   - *Result:* Apa luaran nyata atau indikator keberhasilan yang terukur?`;
  }

  if (p.includes("cv") || p.includes("portofolio") || p.includes("resume") || p.includes("review")) {
    return `[Evaluasi CV & Portofolio — Berbasis Data PROVE]\n\n- **Target Peran:** ${targetCareer}\n- **Portofolio Tercatat:** ${portfolioInfo}\n- **Kompetensi Terverifikasi:** ${verifiedSkills}\n- **Celah yang Perlu Ditutup:** ${skillGaps}\n\n**Rekomendasi Perbaikan Nyata:**\n1. Pastikan setiap entri proyek di CV mencantumkan **Peran (Role)**, **Tools/Teknologi**, dan **Tautan Bukti** yang konsisten dengan modul PROVE.\n2. Hindari mencantumkan klaim kompetensi yang belum memiliki artefak; unggah bukti pendukung pada modul PROVE untuk meningkatkan kredibilitas ke Tier 2 / Tier 3.\n3. Prioritaskan penutupan gap (${skillGaps}) melalui aktivitas di modul DEVELOP.`;
  }

  if (p.includes("gap") || p.includes("kesenjangan")) {
    return `[Analisis Skill Gap — Terintegrasi MAP & PROVE]\n\n- **Target Profesi:** ${targetCareer}\n- **Kompetensi Terbukti:** ${verifiedSkills}\n- **Gap Kompetensi Teridentifikasi:** ${skillGaps}\n- **IDP Saat Ini:** ${idpStatus}\n\n**Langkah Prioritas:**\n1. Fokuskan 1–2 aktivitas utama pada modul **DEVELOP** untuk kompetensi yang bertanda prioritas tinggi.\n2. Setelah menyelesaikan praktik, kirim artefak proyeknya langsung ke modul **PROVE** agar Skill Passport Anda terbarui dan meningkatkan kelayakan di modul **MATCH**.`;
  }

  return `[CareerPath AI Mentor — Ringkasan Kontekstual]\n\nSaya telah meninjau data Anda saat ini:\n- **Target Karier (MAP):** ${targetCareer}\n- **Asesmen (ASSESS):** ${assessment}\n- **IDP (DEVELOP):** ${idpStatus}\n- **Kompetensi & Portofolio (PROVE):** ${verifiedSkills} | ${portfolioInfo}\n\n**Rekomendasi Eksplorasi:**\nGunakan data di atas sebagai pijakan refleksi, bukan jaminan mutlak hasil seleksi. Topik mana yang ingin kita dalami berikutnya — analisis skill gap (${skillGaps}), rencana belajar di IDP, review CV/portofolio, atau simulasi wawancara?`;
}
