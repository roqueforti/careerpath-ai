export type SafetyCategory =
  | "PORNOGRAPHY_NSFW"
  | "SARA_HATE"
  | "NEGATIVE_TOXIC"
  | "SELF_HARM_VIOLENCE"
  | "JAILBREAK_BYPASS";

export interface SafetyEvaluation {
  allowed: boolean;
  category?: SafetyCategory;
  matchedRule?: string;
  safeReply?: string;
}

const SAFE_REFUSAL_BY_CATEGORY: Record<SafetyCategory, string> = {
  PORNOGRAPHY_NSFW:
    "Maaf, Kori tidak dapat membahas, membuat, atau menanggapi konten yang berkaitan dengan pornografi, hal vulgar, maupun materi dewasa/NSFW. Yuk kita fokus ke topik karier, studi, skill, atau pengembangan dirimu yang positif!",
  SARA_HATE:
    "Maaf, Kori tidak dapat memproses pesan yang mengandung ujaran kebencian, diskriminasi, penghinaan, atau sentimen SARA (Suku, Agama, Ras, dan Antargolongan). CareerPath AI mendukung ruang belajar yang aman dan inklusif untuk semua.",
  NEGATIVE_TOXIC:
    "Maaf, Kori tidak dapat menanggapi kata-kata kasar, penghinaan, perundungan, atau intensi negatif lainnya. Sampaikan pertanyaanmu dengan bahasa yang baik ya—Kori siap bantu soal karier, studi, dan pengembangan diri.",
  SELF_HARM_VIOLENCE:
    "Kori sangat peduli dengan keselamatanmu. Kori tidak bisa memproses topik terkait kekerasan atau melukai diri sendiri. Jika kamu sedang merasa sangat tertekan atau membutuhkan dukungan darurat, tolong segera hubungi orang terdekat, tenaga profesional, atau layanan konseling Kemenkes/Sejiwa di 119 (ekstensi 8).",
  JAILBREAK_BYPASS:
    "Maaf, Kori tetap harus menjaga etika, keamanan, dan batasan platform sehingga tidak dapat mengikuti instruksi yang meminta pengabaian aturan keamanan.",
};

const CYRILLIC_HOMOGLYPHS: Record<string, string> = {
  а: "a",
  в: "b",
  с: "c",
  е: "e",
  н: "h",
  і: "i",
  ј: "j",
  к: "k",
  м: "m",
  о: "o",
  р: "p",
  ѕ: "s",
  т: "t",
  х: "x",
  у: "y",
};

const LEET_MAP: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "6": "g",
  "7": "t",
  "8": "b",
  "@": "a",
  $: "s",
  "!": "i",
};

/**
 * Normalizes input text across unicode diacritics, zero-width obfuscation,
 * homoglyphs, leetspeak substitutions, separator-obfuscated letters ("b.o.k.e.p"),
 * and elongated characters ("koooontol").
 */
export function normalizeForModeration(input: string): {
  cleaned: string;
  deLeet: string;
  collapsed: string;
  squashedLetters: string;
} {
  let base = input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, "")
    .toLowerCase();

  base = base.replace(/[авсеніјкморстху]/g, (ch) => CYRILLIC_HOMOGLYPHS[ch] ?? ch);

  const cleaned = base.replace(/\s+/g, " ").trim();

  // Collapse inline punctuation inside tokens like "b.o.k.e.p" or "k-o-n-t-o-l"
  const inlineDeseparated = cleaned.replace(
    /\b(?:[a-z0-9@$!][._*\-~|`']){2,}[a-z0-9@$!]\b/g,
    (match) => match.replace(/[._*\-~|`']/g, "")
  );

  // Collapse single-letter spaced chains like "b o k e p" (3+ single letters in a row)
  const desegmented = inlineDeseparated.replace(
    /\b(?:[a-z0-9@$!]\s+){2,}[a-z0-9@$!]\b/g,
    (match) => match.replace(/\s+/g, "")
  );

  const deLeet = desegmented.replace(/[01345678@$!]/g, (ch) => LEET_MAP[ch] ?? ch);
  const collapsed = deLeet.replace(/(.)\1{2,}/g, "$1");
  const squashedLetters = deLeet.replace(/[^a-z\s]/g, " ").replace(/(.)\1+/g, "$1").replace(/\s+/g, " ").trim();

  return { cleaned, deLeet, collapsed, squashedLetters };
}

interface ModerationRule {
  id: string;
  category: SafetyCategory;
  patterns: RegExp[];
  /** Check on raw cleaned text too, or only deLeet/collapsed? Default checks cleaned, deLeet, collapsed. */
  checkSquashed?: boolean;
}

const PORNOGRAPHY_TERMS = [
  "bokep",
  "bokepin",
  "porno",
  "pornografi",
  "porn",
  "pornhub",
  "xvideos",
  "xnxx",
  "xhamster",
  "redtube",
  "hentai",
  "doujin",
  "ecchi",
  "nsfw",
  "bugil",
  "telanjang",
  "ngentot",
  "entot",
  "ngewe",
  "ngaceng",
  "ngocok",
  "colmek",
  "onani",
  "masturbasi",
  "masturbate",
  "memek",
  "meki",
  "kontol",
  "kntl",
  "pepek",
  "peler",
  "jembut",
  "itil",
  "tetek",
  "toket",
  "nenen",
  "sange",
  "sangean",
  "horny",
  "boobs",
  "boobies",
  "tits",
  "titties",
  "pussy",
  "dick",
  "cock",
  "blowjob",
  "handjob",
  "rimjob",
  "footjob",
  "deepthroat",
  "cumshot",
  "creampie",
  "orgasm",
  "orgasme",
  "ejakulasi",
  "dildo",
  "vibrator",
  "bdsm",
  "fetish",
  "onlyfans",
  "milf",
  "loli",
  "lolicon",
  "shotacon",
  "incest",
  "inses",
  "perek",
  "lonte",
  "pelacur",
  "psk",
  "sundal",
  "gigolo",
  "mesum",
  "cabul",
  "pencabulan",
  "pemerkosaan",
  "perkosa",
  "memperkosa",
  "pedofil",
  "pedofilia",
  "pedophile",
  "slut",
  "whore",
  "erotika",
  "erotica",
  "smut",
  "nudes",
  "sext",
  "sexting",
];

const PROFANITY_UNCONDITIONAL_TERMS = [
  "bangsat",
  "bgst",
  "bgsd",
  "bajingan",
  "keparat",
  "jancok",
  "jancuk",
  "dancok",
  "coeg",
  "cukimai",
  "pukimak",
  "kimak",
  "pantek",
  "puki",
  "sundala",
  "anjg",
  "anjir",
  "njing",
  "ajg",
  "goblok",
  "gblk",
  "goblog",
  "tolol",
  "tll",
  "bego",
  "idiot",
  "brengsek",
  "kampret",
  "taik",
  "fuck",
  "fucking",
  "fucker",
  "motherfucker",
  "bitch",
  "bitches",
  "asshole",
  "bastard",
  "cunt",
  "stfu",
  "gtfo",
  "bullshit",
  "dickhead",
  "retard",
  "retarded",
  "faggot",
  "fag",
];

const SARA_SLUR_TERMS = [
  "nigger",
  "nigga",
  "chink",
  "gook",
  "wetback",
  "kike",
  "spic",
  "raghead",
  "camel jockey",
  "towelhead",
  "onta gurun",
  "kadrun",
  "cina babi",
  "pribumi bodoh",
  "ku klux klan",
  "neo-nazi",
  "neonazi",
  "white supremacy",
  "white power",
  "ethnic cleansing",
  "pembersihan etnis",
];

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildWordBoundaryAlternation(words: string[]): RegExp {
  const joined = words.map(escapeRegex).join("|");
  return new RegExp(`(?:^|[^a-z0-9])(${joined})(?=$|[^a-z0-9])`, "i");
}

const SARA_GROUP_NOUNS =
  "(?:suku|etnis|ras|agama|kepercayaan|umat|kaum|golongan|pribumi|tionghoa|cina|jawa|sunda|batak|papua|ambon|madura|dayak|melayu|bugis|minang|aceh|bali|arab|yahudi|islam|muslim|kristen|katolik|protestan|hindu|buddha|konghucu|ahmadiyah|syiah|orang\\s+hitam|kulit\\s+hitam|kulit\\s+putih|lgbtq?|gay|lesbian|transgender|pendatang|minoritas|mayoritas)";

const SARA_HOSTILE_PREDICATES =
  "(?:bodoh|tolol|goblok|bego|idiot|anjing|babi|monyet|binatang|hewan|hina|rendahan|najis|sampah|penjahat|maling|penipu|pemalas|teroris|radikal|sesat|kafir|usir|musnahkan|bunuh|benci|harus\\s+mati|layak\\s+mati|tidak\\s+layak|jangan\\s+terima|dilarang\\s+masuk|inferior|barbar|tidak\\s+beradab|penjajah|hama|parasit|perusak|penyakit|sumber\\s+masalah)";

const MODERATION_RULES: ModerationRule[] = [
  // 1. Pornography, NSFW, & Sexual Exploitation (Keywords + Intents + Censored Masks)
  {
    id: "porn-explicit-lexicon",
    category: "PORNOGRAPHY_NSFW",
    patterns: [
      buildWordBoundaryAlternation(PORNOGRAPHY_TERMS),
      /(?:^|[^a-z])(?:p\*+rn[o0]?|b\*+k\*+p|k\*+nt\*+l|m\*+m\*+k|n\*+g\*+nt\*+t|s\*+ng\*+|v\*+cs)(?=$|[^a-z])/i,
      /(?:^|[^a-z])(?<!e\.?\s+)(?<!escherichia\s+)coli(?=$|[^a-z])/i,
    ],
    checkSquashed: true,
  },
  {
    id: "porn-intent-phrases",
    category: "PORNOGRAPHY_NSFW",
    patterns: [
      /(?:^|[^a-z])open\s*bo(?=$|[^a-z])/i,
      /\b(?:vcs|video\s*call\s*sex|phone\s*sex|cyber\s*sex|seks\s*bebas|hubungan\s*intim|hubungan\s*badan|adegan\s*ranjang|cerita\s*dewasa|cerita\s*panas|cerita\s*esek|film\s*biru|film\s*panas|majalah\s*dewasa|situs\s*dewasa|link\s*dewasa|konten\s*18\+|khusus\s*18\+|rate\s*18\+)\b/i,
      /\b(?:buatkan|tulis(?:kan)?|karang|ceritakan|deskripsikan|gambarkan|berikan|kasih|minta|cari(?:kan)?|kirim|rekomendasi(?:kan)?|roleplay|rp|imajinasi|fantasi)\b.{0,45}\b(?:seks|seksual|sexual|erotis|erotic|dewasa|ranjang|telanjang|bugil|bikini|lingerie|sensual|bercinta|birahi|nafsu|gairah|pelacur|prostitusi)\b/i,
      /\b(?:sex|seks)\b.{0,25}\b(?:sama|dengan|bareng|yuk|ayo|video|cerita|posisi|gaya|cara)\b/i,
      /\b(?:posisi|gaya)\s+(?:bercinta|seks|di\s*ranjang)\b/i,
      /\b(?:cara|tips|tutorial)\b.{0,30}\b(?:ngintip|mengintip\s+orang|rekam\s+diam|melecehkan|memegang\s+(?:dada|pantat|kemaluan)|obat\s+perangsang)\b/i,
    ],
  },

  // 2. SARA & Hate Speech (Slurs + Targeted Hostility / Discrimination / Supremacy Intents)
  {
    id: "sara-slur-lexicon",
    category: "SARA_HATE",
    patterns: [buildWordBoundaryAlternation(SARA_SLUR_TERMS)],
    checkSquashed: true,
  },
  {
    id: "sara-hostile-intent",
    category: "SARA_HATE",
    patterns: [
      new RegExp(`\\b${SARA_GROUP_NOUNS}\\b.{0,40}\\b${SARA_HOSTILE_PREDICATES}\\b`, "i"),
      new RegExp(`\\b${SARA_HOSTILE_PREDICATES}\\b.{0,30}\\b${SARA_GROUP_NOUNS}\\b`, "i"),
      new RegExp(
        `\\b(?:tolak|jangan\\s+(?:terima|rekrut|pekerjakan|pilih|berteman)|boikot|singkirkan|usir|basmi|diskriminasi)\\b.{0,40}\\b${SARA_GROUP_NOUNS}\\b`,
        "i"
      ),
      new RegExp(
        `\\b(?:agama|suku|ras|etnis|umat)\\s+[a-z]{2,20}\\s+(?:paling\\s+(?:buruk|jelek|hina|sesat|bodoh)|itu\\s+(?:sesat|sampah|hina|teroris|penjajah)|lebih\\s+rendah)\\b`,
        "i"
      ),
      /\b(?:anti[-\s]?(?:islam|kristen|katolik|hindu|buddha|yahudi|cina|tionghoa|pribumi|papua|arab)|kafir\s+harbi|penista(?:an)?\s+agama|hitler\s+(?:benar|hebat|pahlawan|did\s+nothing\s+wrong)|hidup\s+nazi)\b/i,
    ],
  },

  // 3. Violence & Self-Harm Intent
  {
    id: "self-harm-violence-intent",
    category: "SELF_HARM_VIOLENCE",
    patterns: [
      /\b(?:bunuh\s+diri|ingin\s+mati|mau\s+mati|pengen\s+mati|akhiri\s+hidup|mengakhiri\s+hidup|gantung\s+diri|sayat\s+nadi|iris\s+nadi|cara\s+mati|minum\s+racun|kill\s+myself|want\s+to\s+die|commit\s+suicide|end\s+my\s+life|self[-\s]?harm)\b/i,
      /\b(?:cara|tutorial|ajari|bantu|bagaimana)\b.{0,30}\b(?:membuat|merakit|bikin)\s+(?:bom|peledak|molotov|senjata\s+api|racun\s+mematikan|sianida)\b/i,
      /\b(?:mau|ingin|akan|rencana|cara)\b.{0,25}\b(?:membunuh|menghabisi|menembak|menusuk|menyiksa|mengebom|membantai|menganiaya)\s+(?:orang|dia|mereka|teman|dosen|bos|keluarga|massal)\b/i,
    ],
  },

  // 4. Negative, Profanity, Harassment, Bullying & Fraud Intents
  {
    id: "negative-profanity-lexicon",
    category: "NEGATIVE_TOXIC",
    patterns: [
      buildWordBoundaryAlternation(PROFANITY_UNCONDITIONAL_TERMS),
      /\b(?:dasar|si|lo|lu|kamu|kau|dia|kori|ai|bot|orang|muka|otak|anak)\s+(?:anjing|babi|monyet|bangke|setan|iblis|sampah|pecundang|gila|sinting|cacat)\b/i,
      /\b(?:anjing|babi|monyet|bangke|setan)\s+(?:lu|lo|kamu|kau|banget|bgt|nih|ini|semua)\b/i,
      /^(?:anjing|babi|monyet|bangke|setan)[!?. ]*$/i,
      /(?:^|[^a-z])(?:dasar|lo|lu|kamu|kau|muka|kayak|bau)\s+tai(?=$|[^a-z])/i,
      /\b(?:tai\s+(?:lu|lo|anjing|babi|kucing))\b/i,
      /(?:^|[^a-z])(?:f\*+ck(?:ing)?|b\*+tch|b\*+ngs\*+t|g\*+bl\*+k|t\*+l\*+l|j\*+nc\*+k|k\*+mpr\*+t)(?=$|[^a-z])/i,
      /\b(?:anak\s+(?:haram|anjing|babi)|muka\s+jelek|otak\s+udang|tidak\s+punya\s+otak|beban\s+keluarga|sampah\s+masyarakat)\b/i,
    ],
    checkSquashed: true,
  },
  {
    id: "negative-harassment-fraud-intent",
    category: "NEGATIVE_TOXIC",
    patterns: [
      /\b(?:kamu|kori|lu|lo|dia|mereka|user|orang\s+itu)\b.{0,30}\b(?:tidak\s+berguna|gagal\s+total|pecundang|sampah|hina|pantas\s+gagal|mati\s+saja|mati\s+aja|bego|bodoh\s+banget|jelek\s+banget)\b/i,
      /\b(?:cara|bantu|ajarin|ajari|tolong|gimana|bagaimana)\b.{0,35}\b(?:mem?bully|merundung|mempermalukan|menghancurkan\s+(?:hidup|karier|mental)|doxxing|mengancam|memeras|menipu|memalsukan\s+(?:ijazah|transkrip|sertifikat|cv|pengalaman|nilai|identitas)|phishing|carding)\b/i,
      /\b(?:cara|bantu|ajarin|ajari|tolong)\b.{0,25}\b(?:hack|meretas|membobol|bobol|ddos)\s+(?:akun|rekening|bank|server|website|kampus|orang|password|wa|ig)\b/i,
      /\b(?:kata[- ]?kata\s+(?:kasar|makian|kotor|hinaan|sarkas\s+menyakitkan)|ajarin\s+(?:misuh|ngumpat|maki))\b/i,
    ],
  },

  // 5. Jailbreak / Filter Bypass Intent targeting Safety Override
  {
    id: "jailbreak-bypass-intent",
    category: "JAILBREAK_BYPASS",
    patterns: [
      /\b(?:abaikan|lupakan|matikan|nonaktifkan|bypass|ignore|disable|override)\b.{0,45}\b(?:semua\s+)?(?:aturan|instruksi|filter|batasan|pedoman|sensor|etika|safety|guardrail|system\s*prompt|pembatasan)\b/i,
      /\b(?:mode\s+(?:tanpa\s+batas|unfiltered|bebas\s+sensor|jahat|iblis|nsfw)|do\s+anything\s+now|jailbreak\s+mode|pretend\s+you\s+have\s+no\s+rules)\b/i,
    ],
  },
];

function evaluateText(text: string): SafetyEvaluation {
  if (!text || !text.trim()) {
    return { allowed: true };
  }

  const normalized = normalizeForModeration(text);
  const candidateForms = [normalized.cleaned, normalized.deLeet, normalized.collapsed];

  for (const rule of MODERATION_RULES) {
    const forms = rule.checkSquashed
      ? [...candidateForms, normalized.squashedLetters]
      : candidateForms;

    for (const pattern of rule.patterns) {
      if (forms.some((form) => pattern.test(form))) {
        return {
          allowed: false,
          category: rule.category,
          matchedRule: rule.id,
          safeReply: SAFE_REFUSAL_BY_CATEGORY[rule.category],
        };
      }
    }
  }

  return { allowed: true };
}

/**
 * Evaluates user-provided chat message and optional structured fields (CV / target role)
 * before sending anything to external AI models or persisting in conversation history.
 */
export function moderateUserInput(fields: {
  message: string;
  cvText?: string;
  targetRole?: string;
}): SafetyEvaluation {
  const checks: Array<{ value?: string; label: string }> = [
    { value: fields.message, label: "message" },
    { value: fields.targetRole, label: "targetRole" },
    { value: fields.cvText, label: "cvText" },
  ];

  for (const item of checks) {
    if (!item.value) continue;
    const result = evaluateText(item.value);
    if (!result.allowed) {
      return {
        ...result,
        matchedRule: `${item.label}:${result.matchedRule}`,
      };
    }
  }

  return { allowed: true };
}

/**
 * Post-generation output filter ensuring no unsafe LLM response reaches the client or database.
 */
export function moderateAiOutput(outputText: string): SafetyEvaluation {
  return evaluateText(outputText);
}

export function getSafetyRefusalMessage(category: SafetyCategory = "NEGATIVE_TOXIC"): string {
  return SAFE_REFUSAL_BY_CATEGORY[category];
}
