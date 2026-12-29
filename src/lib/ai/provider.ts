import { getSafetyRefusalMessage, moderateAiOutput } from "./safety";
import { getCircuitBreaker } from "../resilience/overload-guard";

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
  provider: "gemini" | "openai" | "simulation-fallback" | "safety-guard";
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
  timeoutMs = 7500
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

  // 1. Try Google Gemini API if server key is configured and circuit breaker allows
  const geminiBreaker = getCircuitBreaker("gemini-api", {
    failureThreshold: 4,
    resetTimeoutMs: 30_000,
  });

  if (geminiKey && geminiBreaker.canExecute()) {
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
        temperature: options?.temperature ?? 0.72,
        maxOutputTokens: options?.maxTokens ?? 1400,
      },
      safetySettings: [
        { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_LOW_AND_ABOVE" },
        { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_LOW_AND_ABOVE" },
        { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_LOW_AND_ABOVE" },
        { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_LOW_AND_ABOVE" },
      ],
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
          "gemini-3.5-flash",
          "gemini-3.5-flash-lite",
          "gemini-3.7-flash",
          "gemini-3-flash-preview",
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
          const finishReason = data?.candidates?.[0]?.finishReason;
          const blockReason = data?.promptFeedback?.blockReason;
          if (
            blockReason ||
            finishReason === "SAFETY" ||
            finishReason === "PROHIBITED_CONTENT" ||
            finishReason === "SPII"
          ) {
            geminiBreaker.recordSuccess();
            return {
              content: getSafetyRefusalMessage("NEGATIVE_TOXIC"),
              provider: "safety-guard",
              model: `${model}-safety`,
              latencyMs: Date.now() - startTime,
              tokenUsage: {
                promptTokens: estimateTokens(String(promptChars)),
                completionTokens: 0,
                totalTokens: estimateTokens(String(promptChars)),
                estimated: true,
              },
            };
          }

          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (typeof text === "string" && text.trim().length > 0) {
            geminiBreaker.recordSuccess();
            const outGuard = moderateAiOutput(text);
            const usage = data?.usageMetadata;
            const promptTokens = Number(usage?.promptTokenCount ?? estimateTokens(String(promptChars)));
            const completionTokens = Number(usage?.candidatesTokenCount ?? estimateTokens(text));
            if (!outGuard.allowed && outGuard.safeReply) {
              return {
                content: outGuard.safeReply,
                provider: "safety-guard",
                model: `${model}-output-guard`,
                latencyMs: Date.now() - startTime,
                tokenUsage: {
                  promptTokens,
                  completionTokens,
                  totalTokens: promptTokens + completionTokens,
                  estimated: !usage,
                },
              };
            }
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
        } else if (res.status === 429 || res.status >= 500) {
          // Quota exhaustion or upstream overload: trip breaker path immediately rather than piling retries
          console.warn("[ai-provider] gemini upstream unavailable", { model, status: res.status });
          geminiBreaker.recordFailure();
          break;
        } else if (res.status === 400 || res.status === 401 || res.status === 403) {
          console.warn("[ai-provider] gemini request rejected", { model, status: res.status });
          break;
        } else if (res.status === 404) {
          console.warn("[ai-provider] gemini model not found, trying next candidate", { model, status: res.status });
          continue;
        } else {
          console.warn("[ai-provider] gemini unexpected status", { model, status: res.status });
          break;
        }
      } catch (err) {
        console.warn("[ai-provider] gemini fetch error", {
          model,
          message: err instanceof Error ? err.message : "unknown_error",
        });
        geminiBreaker.recordFailure();
        break;
      }
    }
  }

  // 2. Try Neon AI Gateway or OpenAI API if configured and circuit breaker allows
  const gatewayBreaker = getCircuitBreaker("openai-gateway", {
    failureThreshold: 4,
    resetTimeoutMs: 30_000,
  });
  const neonGatewayUrl = process.env.NEON_AI_GATEWAY_BASE_URL?.trim();
  const normalizedNeonGatewayRoot = neonGatewayUrl
    ? neonGatewayUrl.replace(/\/+$/, "").replace(/\/v1$/i, "")
    : "";
  const neonGatewayToken = process.env.NEON_AI_GATEWAY_TOKEN?.trim();
  const openAiCompatibleEndpoint = openaiKey
    ? { url: "https://api.openai.com/v1/chat/completions", token: openaiKey, model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini" }
    : normalizedNeonGatewayRoot && neonGatewayToken
    ? { url: `${normalizedNeonGatewayRoot}/v1/chat/completions`, token: neonGatewayToken, model: process.env.NEON_AI_MODEL?.trim() || "gpt-5-4-mini" }
    : null;

  if (openAiCompatibleEndpoint && gatewayBreaker.canExecute()) {
    try {
      const res = await fetchWithTimeout(openAiCompatibleEndpoint.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiCompatibleEndpoint.token}`,
        },
        body: JSON.stringify({
          model: openAiCompatibleEndpoint.model,
          messages,
          temperature: options?.temperature ?? 0.72,
          max_tokens: options?.maxTokens ?? 1400,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const choice = data?.choices?.[0];
        if (choice?.finish_reason === "content_filter") {
          gatewayBreaker.recordSuccess();
          return {
            content: getSafetyRefusalMessage("NEGATIVE_TOXIC"),
            provider: "safety-guard",
            model: `${openAiCompatibleEndpoint.model}-safety`,
            latencyMs: Date.now() - startTime,
            tokenUsage: {
              promptTokens: estimateTokens(String(promptChars)),
              completionTokens: 0,
              totalTokens: estimateTokens(String(promptChars)),
              estimated: true,
            },
          };
        }
        const text = choice?.message?.content;
        if (typeof text === "string" && text.trim().length > 0) {
          gatewayBreaker.recordSuccess();
          const outGuard = moderateAiOutput(text);
          const usage = data?.usage;
          const promptTokens = Number(usage?.prompt_tokens ?? estimateTokens(String(promptChars)));
          const completionTokens = Number(usage?.completion_tokens ?? estimateTokens(text));
          if (!outGuard.allowed && outGuard.safeReply) {
            return {
              content: outGuard.safeReply,
              provider: "safety-guard",
              model: `${openAiCompatibleEndpoint.model}-output-guard`,
              latencyMs: Date.now() - startTime,
              tokenUsage: {
                promptTokens,
                completionTokens,
                totalTokens: promptTokens + completionTokens,
                estimated: !usage,
              },
            };
          }
          return {
            content: text,
            provider: "openai",
            model: openAiCompatibleEndpoint.model,
            latencyMs: Date.now() - startTime,
            tokenUsage: {
              promptTokens,
              completionTokens,
              totalTokens: Number(usage?.total_tokens ?? promptTokens + completionTokens),
              estimated: !usage,
            },
          };
        }
      } else {
        console.warn("[ai-provider] openai/gateway upstream non-ok", {
          model: openAiCompatibleEndpoint.model,
          status: res.status,
        });
        if (res.status === 429 || res.status >= 500) {
          gatewayBreaker.recordFailure();
        }
      }
    } catch (err) {
      console.warn("[ai-provider] openai/gateway fetch error", {
        model: openAiCompatibleEndpoint.model,
        message: err instanceof Error ? err.message : "unknown_error",
      });
      gatewayBreaker.recordFailure();
      // Fall through to deterministic context-grounded fallback
    }
  }

  // 3. Context-grounded deterministic fallback when external LLM keys are absent or unavailable
  const systemText = messages.find((m) => m.role === "system")?.content || "";
  const lastUserMessage = [...messages].reverse().find((m) => m.role === "user")?.content || "";
  const rawFallbackReply = generateContextGroundedFallback(systemText, lastUserMessage);
  const fallbackGuard = moderateAiOutput(rawFallbackReply);
  const fallbackReply = !fallbackGuard.allowed && fallbackGuard.safeReply
    ? fallbackGuard.safeReply
    : rawFallbackReply;

  const pTok = estimateTokens(systemText + lastUserMessage);
  const cTok = estimateTokens(fallbackReply);
  return {
    content: fallbackReply,
    provider: !fallbackGuard.allowed ? "safety-guard" : "simulation-fallback",
    model: !fallbackGuard.allowed ? "kori-safety-guard" : "context-grounded-fallback",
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
  const p = prompt.toLowerCase().trim();
  const fullName = extractContextLine(systemText, "- Nama:");
  const firstName = fullName.split(/\s+/)[0] || "kamu";
  const rawTargetCareer = extractContextLine(systemText, "- Target Profesi Pilihan:");
  const hasTargetCareer =
    Boolean(rawTargetCareer) && !/belum ditentukan|belum tersedia/i.test(rawTargetCareer);
  const targetCareer = hasTargetCareer ? rawTargetCareer : "Eksplorasi Karier Awal";
  const assessment = extractContextLine(systemText, "- Hasil Asesmen:");
  const verifiedSkills = extractContextLine(systemText, "- Kompetensi Terbukti (PROVE):");
  const skillGaps = extractContextLine(systemText, "- Gap Kompetensi Target:");
  const idpStatus = extractContextLine(systemText, "- IDP Aktif:");
  const portfolioInfo = extractContextLine(systemText, "- Portofolio PROVE:");

  if (p.includes("draft idp") || (p.includes("json") && p.includes("idp"))) {
    return JSON.stringify({
      title: `Roadmap Pengembangan: ${targetCareer}`,
      rationale: `Fokus menutup gap kompetensi (${skillGaps}) untuk mendukung target ${targetCareer}.`,
      target_end_date: "2027-06-30",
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

  // Natural conversational intents (small talk, greetings, mood check-in, gratitude)
  if (/^(halo|hai|hi|hey|hello|pagi|siang|sore|malam|assalamualaikum|p+|tes|test)\b/.test(p) && p.length < 40) {
    return `Hai ${firstName}! Aku Kori. Lagi santai atau ada hal seru yang pengin kita bahas hari ini?`;
  }

  if (/(skill\s*passport|bukti\s*karya|artefak|validasi\s*mentor)/.test(p)) {
    return `Hai ${firstName}! **Digital Skill Passport (04 PROVE)** berfungsi mencatat bukti nyata kompetensimu agar bisa diverifikasi oleh mentor.\n\n- **Kompetensi Terbukti Saat Ini:** ${verifiedSkills}\n- **Portofolio Tercatat:** ${portfolioInfo}\n\nKamu bisa menambahkan tautan proyek, repositori, atau sertifikat di menu **Skill Passport** agar tingkat kesiapanmu naik bertahap dari Level 1 hingga Level 4.`;
  }

  if (/(riasec|holland|minat\s*bakat|skor\s*asesmen)/.test(p)) {
    return `Hai ${firstName}! Profil minat **Holland RIASEC** membantu memetakan kecenderunganmu pada 6 dimensi (**R**ealistic, **I**nvestigative, **A**rtistic, **S**ocial, **E**nterprising, **C**onventional) ke katalog **O*NET v31.0** dan **KBJI**.\n\n- **Ringkasan Asesmenmu:** ${assessment}\n\nSetelah asesmen tersimpan, buka **Peta Okupasi (02 MAP)** untuk membandingkan skor kecocokan dan menetapkan target kariermu.`;
  }

  if (/(apa\s+itu\s+kutub|tentang\s+kutub|cara\s+kerja\s+kutub|modul\s+kutub)/.test(p)) {
    return `**Kutub** adalah platform bimbingan karier berbasis bukti untuk pelajar dan mahasiswa Indonesia dengan alur 5 modul: **01 ASSESS** (RIASEC), **02 MAP** (Peta Okupasi O*NET & KBJI), **03 DEVELOP** (Rencana Aksi IDP), **04 PROVE** (Skill Passport & validasi mentor), dan **05 MATCH** (Peluang magang, beasiswa, dan kerja).`;
  }

  if (/(arti\s+nama|nama\s+kori|kenapa\s+penguin|kenapa\s+kutub|tentang\s+kori|fakta\s+lucu|trivia)/.test(p)) {
    return `Haha, nanyain asal-usulku ya, ${firstName}? Aku Kori dari platform **Kutub**! Nama **Kutub** diambil dari titik arah tempat kompas menunjuk, sedangkan **Kori** (*Kōri* / 氷) berarti **Es**—makanya aku penguin, biar kepala tetap dingin saat ngelihat daftar skill gap!\n\nFakta lucunya: aku nggak doyan ikan mentah, sarapanku data RIASEC sama Skill Passport jujur—kalau ketemu CV palsu langsung bersin!`;
  }

  if (/(lagi apa|ngapain|apa kabar|kabar|siapa kamu|kamu siapa|kenalan|bosen|gabut)/.test(p) && p.length < 70) {
    return `Lagi jaga kompas sambil nungguin kamu ngobrol nih, ${firstName}! Kabarmu gimana hari ini? Kalau lagi gabut atau pengin cerita apa pun, langsung aja ketik ke Kori.`;
  }

  if (/(capek|cape|lelah|stres|stress|burnout|pusing|galau|overthinking|sedih|malas|mager|takut)/.test(p)) {
    return `Wajar banget ngerasa kayak gitu, ${firstName}. Nggak usah dipaksain ngebut terus—tarik napas dan istirahat bentar juga bagian dari proses kok. Mau cerita yang bikin lagi kepikiran atau santai ngobrol dulu bareng Kori?`;
  }

  if (/^(makasih|terima kasih|thanks|thank you|thx|oke|ok|okey|siap|sip|mantap|keren|bagus|noted|haha|wkwk|hehe)\b/.test(p) && p.length < 50) {
    return `Sip, sama-sama ${firstName}! Santai aja ya—kalau kapan-kapan pengin ngobrol lagi atau ngecek progres karier, tinggal panggil Kori aja.`;
  }

  if (p.includes("wawancara") || p.includes("interview") || p.includes("star")) {
    return `Hai! Aku Kori. Yuk kita latihan wawancara untuk target **${targetCareer}**!\n\n- **Bekal Nyata di Profilmu:** ${verifiedSkills} | Portofolio: ${portfolioInfo}.\n- **Tips Kori:** Ceritakan hanya pengalaman dan karya yang benar-benar kamu kerjakan secara jujur ya.\n\n**Pertanyaan STAR dari Kori:**\n1. *Situation & Task:* Ceritakan salah satu proyekmu (${portfolioInfo}) dan masalah yang ingin diselesaikan.\n2. *Action:* Langkah teknis atau keputusan apa yang kamu ambil sendiri?\n3. *Result:* Hasil terukur apa yang berhasil dicapai?`;
  }

  if (p.includes("cv") || p.includes("portofolio") || p.includes("resume") || p.includes("review")) {
    return `Hai! Aku Kori sudah membaca catatan PROVE-mu untuk target **${targetCareer}**:\n\n- **Portofolio Tercatat:** ${portfolioInfo}\n- **Kompetensi Terbukti:** ${verifiedSkills}\n- **Gap Prioritas:** ${skillGaps}\n\n**Saran Perbaikan dari Kori:**\n1. Pastikan setiap karya di CV mencantumkan **Peran**, **Tools**, dan **Bukti Karya** yang selaras dengan Skill Passport PROVE.\n2. Hindari mencantumkan klaim keahlian tanpa artefak pendukung—unggah proyek di PROVE supaya naik ke Tier 2/3.\n3. Kejar gap (${skillGaps}) lewat aktivitas di modul DEVELOP ya!`;
  }

  if (p.includes("gap") || p.includes("kesenjangan")) {
    return `Hai! Aku Kori sudah membandingkan profilmu dengan target **${targetCareer}**:\n\n- **Kompetensi Terbukti:** ${verifiedSkills}\n- **Gap yang Terdeteksi:** ${skillGaps}\n- **Progres IDP Saat Ini:** ${idpStatus}\n\n**Langkah Prioritas dari Kori:**\n1. Ambil 1–2 aktivitas paling penting di modul **DEVELOP** untuk menutup gap utama.\n2. Setelah selesai, unggah buktinya ke **PROVE** agar Skill Passport-mu makin kuat saat mendaftar peluang di **MATCH**!`;
  }

  if (/(karier|karir|pekerjaan|profesi|kerja|magang|beasiswa|jurusan|prodi|asesmen|riasec|idp|belajar|rencana|target|profil|rekomendasi|saran|bingung pilih)/.test(p)) {
    return `Hai ${firstName}! Aku Kori sudah lihat datamu sekarang:\n- **Target Karier (MAP):** ${targetCareer}\n- **Hasil Asesmen (ASSESS):** ${assessment}\n- **Progres IDP (DEVELOP):** ${idpStatus}\n- **Kompetensi & Karya (PROVE):** ${verifiedSkills} | ${portfolioInfo}\n\nKita bisa bahas mulai dari **skill gap** (${skillGaps}), menyusun rencana belajar IDP, mengulas CV/portofolio, atau latihan wawancara—mana dulu yang paling pengin kamu obrolin?`;
  }

  return hasTargetCareer
    ? `Menarik nih, ${firstName}! Aku dengerin kok—ceritain aja lebih lanjut maksudmu, atau kalau mau, kita juga bisa nyambungin obrolan ini ke rencana belajar atau target karier **${targetCareer}**-mu.`
    : `Menarik nih, ${firstName}! Aku dengerin kok—ceritain aja lebih lanjut maksudmu, atau kalau mau, kita juga bisa nyambungin obrolan ini untuk mulai menentukan target kariermu di **Peta Okupasi**.`;
}
