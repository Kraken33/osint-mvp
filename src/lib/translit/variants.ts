import type { SurnameVariantGroup } from "@/lib/types";

const CYR_TO_LAT: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  ґ: "g",
  д: "d",
  е: "e",
  ё: "yo",
  є: "ye",
  ж: "zh",
  з: "z",
  и: "i",
  і: "i",
  ї: "yi",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "shch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};

const LAT_DIGRAPHS: [RegExp, string][] = [
  [/shch/gi, "щ"],
  [/sch/gi, "ш"],
  [/zh/gi, "ж"],
  [/kh/gi, "х"],
  [/ch/gi, "ч"],
  [/sh/gi, "ш"],
  [/ts/gi, "ц"],
  [/tz/gi, "ц"],
  [/sz/gi, "ш"],
  [/cz/gi, "ч"],
  [/rz/gi, "ж"],
  [/yu/gi, "ю"],
  [/ya/gi, "я"],
  [/yo/gi, "ё"],
  [/ye/gi, "е"],
  [/ei/gi, "ай"],
  [/ai/gi, "ай"],
  [/eu/gi, "ой"],
  [/au/gi, "ау"],
  [/ck/gi, "к"],
];

const LAT_SINGLE: Record<string, string> = {
  a: "а",
  b: "б",
  c: "к",
  d: "д",
  e: "е",
  f: "ф",
  g: "г",
  h: "х",
  i: "и",
  j: "й",
  k: "к",
  l: "л",
  m: "м",
  n: "н",
  o: "о",
  p: "п",
  q: "к",
  r: "р",
  s: "с",
  t: "т",
  u: "у",
  v: "в",
  w: "в",
  x: "кс",
  y: "й",
  z: "з",
};

function capitalize(word: string): string {
  if (!word) return "";
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

export function isCyrillic(text: string): boolean {
  return /[а-яёіїєґ]/i.test(text);
}

export function cyrillicToLatin(input: string): string {
  let out = "";
  for (const ch of input.toLowerCase()) {
    if (ch in CYR_TO_LAT) {
      out += CYR_TO_LAT[ch];
    } else if (/[a-z0-9\- ]/i.test(ch)) {
      out += ch;
    }
  }
  return capitalize(out);
}

export function latinToCyrillic(input: string): string {
  let s = input.toLowerCase().trim();
  for (const [pattern, rep] of LAT_DIGRAPHS) {
    s = s.replace(pattern, rep);
  }
  let out = "";
  for (const ch of s) {
    if (ch in LAT_SINGLE) {
      out += LAT_SINGLE[ch];
    } else if (/[а-яёіїєґ\- ]/i.test(ch)) {
      out += ch;
    }
  }
  return capitalize(out);
}

/**
 * Standard Daitch-Mokotoff Soundex (6 digits) tuned for Ashkenazi, German & Slavic surnames.
 */
export function daitchMokotoffSoundex(rawLatin: string): string {
  const s = rawLatin
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .replace(/SCH/g, "SH")
    .replace(/SZ/g, "SH")
    .replace(/CZ/g, "CH")
    .replace(/TZ/g, "TS")
    .replace(/CK/g, "K")
    .replace(/PH/g, "F");

  if (!s) return "000000";

  const codeAt = (str: string, i: number): { code: string; step: number } => {
    const rest = str.slice(i);
    const isStart = i === 0;
    const nextIsVowel = i + 1 < str.length && "AEIOUY".includes(str[i + 1]);

    if (rest.startsWith("SH") || rest.startsWith("CH") || rest.startsWith("ZH")) {
      return { code: "4", step: 2 };
    }
    if (rest.startsWith("TS") || rest.startsWith("KH")) {
      return { code: rest.startsWith("TS") ? "4" : "5", step: 2 };
    }
    const ch = str[i];
    if ("AEIOUY".includes(ch)) return { code: isStart ? "0" : "", step: 1 };
    if ("BP".includes(ch)) return { code: "7", step: 1 };
    if ("DT".includes(ch)) return { code: "3", step: 1 };
    if ("FV".includes(ch)) return { code: "7", step: 1 };
    if (ch === "W") return { code: isStart || nextIsVowel ? "7" : "", step: 1 };
    if ("GKQ".includes(ch)) return { code: "5", step: 1 };
    if (ch === "C") return { code: "5", step: 1 };
    if (ch === "H") return { code: isStart || nextIsVowel ? "5" : "", step: 1 };
    if (ch === "J") return { code: isStart ? "1" : "4", step: 1 };
    if (ch === "L") return { code: "8", step: 1 };
    if ("MN".includes(ch)) return { code: "6", step: 1 };
    if (ch === "R") return { code: "9", step: 1 };
    if ("SZ".includes(ch)) return { code: "4", step: 1 };
    if (ch === "X") return { code: "54", step: 1 };
    return { code: "", step: 1 };
  };

  let digits = "";
  let prev = "";
  let i = 0;
  while (i < s.length && digits.length < 6) {
    const { code, step } = codeAt(s, i);
    if (code && code !== prev) {
      digits += code;
      prev = code;
    } else if (!code) {
      prev = "";
    }
    i += step;
  }

  return digits.slice(0, 6).padEnd(6, "0");
}

function generateGermanVariants(latin: string): string[] {
  const lower = latin.toLowerCase();
  const res = new Set<string>([capitalize(lower)]);

  // Common Cyrillic-to-German / Polish / Romanian mappings
  const replacements: [RegExp, string][] = [
    [/shn/g, "schn"],
    [/shm/g, "schm"],
    [/sht/g, "scht"],
    [/sh/g, "sch"],
    [/sh/g, "sz"],
    [/ay/g, "ei"],
    [/ai/g, "ei"],
    [/ey/g, "ei"],
    [/oy/g, "eu"],
    [/ts/g, "z"],
    [/ts/g, "tz"],
    [/v/g, "w"],
    [/k/g, "c"],
    [/f/g, "ff"],
    [/man$/g, "mann"],
    [/stein$/g, "steyn"],
    [/sky$/g, "ski"],
    [/skiy$/g, "ski"],
    [/skyi$/g, "ski"],
    [/chuk$/g, "czuk"],
    [/esku$/g, "escu"],
    [/yanu$/g, "eanu"],
    [/y$/g, "i"],
  ];

  for (const [rx, rep] of replacements) {
    if (rx.test(lower)) {
      res.add(capitalize(lower.replace(rx, rep)));
    }
  }

  // Compound German classic equivalents
  if (lower === "shnayder" || lower === "shneider") {
    res.add("Schneider");
    res.add("Sznajder");
    res.add("Snider");
  }
  if (lower === "kogan" || lower === "kohen") {
    res.add("Kogan");
    res.add("Cohen");
    res.add("Kohan");
    res.add("Cohn");
  }
  if (lower === "kovalchuk") {
    res.add("Kowalczuk");
    res.add("Kovalchuk");
  }
  if (lower === "muller" || lower === "myuller") {
    res.add("Müller");
    res.add("Mueller");
    res.add("Miller");
  }
  if (lower === "vays" || lower === "vais") {
    res.add("Weiss");
    res.add("Weiß");
    res.add("Weis");
  }

  return Array.from(res).slice(0, 7);
}

export function generateSurnameVariants(raw: string): SurnameVariantGroup {
  const cleaned = raw.trim();
  const cyrillic = isCyrillic(cleaned)
    ? capitalize(cleaned)
    : latinToCyrillic(cleaned);
  const latinRaw = isCyrillic(cleaned)
    ? cyrillicToLatin(cleaned)
    : capitalize(cleaned);

  const variants = generateGermanVariants(latinRaw);
  const latinPrimary =
    variants.find((v) => v === "Schneider" || v === "Müller" || v === "Weiss") ??
    variants[0] ??
    latinRaw;

  return {
    original: cleaned,
    cyrillic,
    latinPrimary,
    variants,
    dmSoundex: daitchMokotoffSoundex(latinPrimary),
  };
}
