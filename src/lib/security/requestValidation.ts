import type {
  FamilyTreeState,
  PersonRelation,
  TreeGeneration,
  TreePerson,
  UserAttachmentPayload,
} from "@/lib/tree/treeTypes";

export type ReadJsonResult<T> =
  | { ok: true; data: T }
  | { ok: false; status: 400 | 413; error: string };

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const BASE64_REGEX = /^[A-Za-z0-9+/]+={0,2}$/;

const VALID_RELATIONS = new Set<PersonRelation>([
  "self",
  "mother",
  "father",
  "maternal_gm",
  "maternal_gf",
  "paternal_gm",
  "paternal_gf",
  "great_gm",
  "great_gf",
  "parent",
  "grandparent",
  "great_grandparent",
  "ancestor",
]);

const VALID_NODE_ID_REGEX = /^(?:self(?:\.[mf]){0,3}|ancestor\.(?:[1-9]|1[0-5]))$/;

export async function readJsonBodyWithLimit<T>(
  req: Request,
  maxBytes: number
): Promise<ReadJsonResult<T>> {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const declared = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declared) && declared > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: "Request payload exceeds maximum allowed size.",
      };
    }
  }

  let rawText = "";
  try {
    if (req.body) {
      const reader = req.body.getReader();
      const chunks: Uint8Array[] = [];
      let totalBytes = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value) continue;

        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          void reader.cancel().catch(() => {});
          return {
            ok: false,
            status: 413,
            error: "Request payload exceeds maximum allowed size.",
          };
        }
        chunks.push(value);
      }

      const merged = new Uint8Array(totalBytes);
      let offset = 0;
      for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
      }
      rawText = new TextDecoder("utf-8").decode(merged);
    } else {
      rawText = await req.text();
      if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
        return {
          ok: false,
          status: 413,
          error: "Request payload exceeds maximum allowed size.",
        };
      }
    }
  } catch {
    return {
      ok: false,
      status: 400,
      error: "Failed to read request body.",
    };
  }

  if (!rawText.trim()) {
    return {
      ok: false,
      status: 400,
      error: "Request body is empty.",
    };
  }

  try {
    const data = JSON.parse(rawText) as T;
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return {
        ok: false,
        status: 400,
        error: "JSON object payload is required.",
      };
    }
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      status: 400,
      error: "Invalid JSON request body.",
    };
  }
}

function matchesMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 8) return false;

  if (mimeType === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }

  if (mimeType === "image/png") {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }

  if (mimeType === "image/webp") {
    return (
      buf.length >= 12 &&
      buf[0] === 0x52 && // R
      buf[1] === 0x49 && // I
      buf[2] === 0x46 && // F
      buf[3] === 0x46 && // F
      buf[8] === 0x57 && // W
      buf[9] === 0x45 && // E
      buf[10] === 0x42 && // B
      buf[11] === 0x50 // P
    );
  }

  if (mimeType === "application/pdf") {
    const header = buf.subarray(0, Math.min(buf.length, 64)).toString("latin1");
    return header.includes("%PDF-");
  }

  return false;
}

export function sanitizeAttachmentsStrict(
  raw: unknown,
  maxFiles: number,
  options?: { maxFileBytes?: number; maxTotalBytes?: number }
): UserAttachmentPayload[] {
  if (maxFiles <= 0 || !Array.isArray(raw)) return [];

  const maxFileBytes = options?.maxFileBytes ?? 4 * 1024 * 1024; // 4 MB
  const maxTotalBytes = options?.maxTotalBytes ?? 12 * 1024 * 1024; // 12 MB
  const maxBase64Len = Math.ceil((maxFileBytes * 4) / 3) + 16;

  const clean: UserAttachmentPayload[] = [];
  let totalDecodedBytes = 0;

  for (const item of raw) {
    if (clean.length >= maxFiles) break;
    if (!item || typeof item !== "object") continue;

    const obj = item as Partial<UserAttachmentPayload>;
    const mimeType =
      typeof obj.mimeType === "string"
        ? obj.mimeType.trim().toLowerCase()
        : "";
    if (!ALLOWED_MIME_TYPES.has(mimeType)) continue;

    const rawBase64 =
      typeof obj.dataBase64 === "string"
        ? obj.dataBase64
            .replace(/^data:[^;]+;base64,/i, "")
            .replace(/\s+/g, "")
        : "";

    if (
      !rawBase64 ||
      rawBase64.length > maxBase64Len ||
      rawBase64.length % 4 === 1 ||
      !BASE64_REGEX.test(rawBase64)
    ) {
      continue;
    }

    const decoded = Buffer.from(rawBase64, "base64");
    if (decoded.length === 0 || decoded.length > maxFileBytes) continue;
    if (totalDecodedBytes + decoded.length > maxTotalBytes) continue;
    if (!matchesMagicBytes(decoded, mimeType)) continue;

    const cleanName =
      typeof obj.name === "string" && obj.name.trim()
        ? obj.name
            .replace(/[\u0000-\u001f\u007f/\\]+/g, "_")
            .trim()
            .slice(0, 120)
        : `document-${clean.length + 1}`;

    totalDecodedBytes += decoded.length;
    clean.push({
      name: cleanName || `document-${clean.length + 1}`,
      mimeType,
      dataBase64: rawBase64,
      sizeBytes: decoded.length,
    });
  }

  return clean;
}

export function sanitizePromptText(
  raw: unknown,
  maxLen: number,
  options?: { multiline?: boolean }
): string {
  if (typeof raw !== "string") return "";
  let cleaned = options?.multiline
    ? raw.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ")
    : raw.replace(/[\u0000-\u001f\u007f]+/g, " ");

  // Prevent breaking out of XML-style untrusted data delimiters in LLM prompts
  cleaned = cleaned.replace(/<\/?untrusted_[a-z0-9_-]*>/gi, "");

  return cleaned.trim().slice(0, maxLen);
}

export function sanitizeSearchTerm(raw: unknown, maxLen = 80): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001f\u007f"'`<>\\|]/g, " ")
    .replace(
      /\b(?:site|inurl|allinurl|intitle|allintitle|intext|allintext|filetype|ext|cache|related|link|info):/gi,
      ""
    )
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function sanitizeFamilyTreeInput(raw: unknown): FamilyTreeState | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

  const entries = Object.entries(raw as Record<string, unknown>);
  if (entries.length === 0) return null;

  const clean: FamilyTreeState = {};
  let count = 0;

  for (const [key, value] of entries) {
    if (count >= 15) break;
    if (!VALID_NODE_ID_REGEX.test(key)) continue;
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;

    const p = value as Partial<TreePerson>;
    const isFlatAncestor = key.startsWith("ancestor.");
    const rawGeneration =
      typeof p.generation === "number" && Number.isFinite(p.generation)
        ? Math.min(3, Math.max(1, Math.round(p.generation)))
        : p.relation === "parent"
          ? 1
          : p.relation === "great_grandparent"
            ? 3
            : 2;

    const derivedGen = (
      isFlatAncestor
        ? rawGeneration
        : Math.min(3, Math.max(0, key === "self" ? 0 : key.split(".").length - 1))
    ) as TreeGeneration;

    const relation: PersonRelation =
      typeof p.relation === "string" &&
      VALID_RELATIONS.has(p.relation as PersonRelation)
        ? (p.relation as PersonRelation)
        : isFlatAncestor
          ? derivedGen === 1
            ? "parent"
            : derivedGen === 3
              ? "great_grandparent"
              : "ancestor"
          : derivedGen === 0
            ? "self"
            : derivedGen === 1
              ? key.endsWith(".m")
                ? "mother"
                : "father"
              : derivedGen === 2
                ? key === "self.m.m"
                  ? "maternal_gm"
                  : key === "self.m.f"
                    ? "maternal_gf"
                    : key === "self.f.m"
                      ? "paternal_gm"
                      : "paternal_gf"
                : key.endsWith(".m")
                  ? "great_gm"
                  : "great_gf";

    const rawYear =
      typeof p.birthYear === "string"
        ? p.birthYear.replace(/[^\d]/g, "").slice(0, 4)
        : "";

    clean[key] = {
      id: key,
      generation: derivedGen,
      relation,
      firstName: sanitizePromptText(p.firstName, 60),
      lastName: sanitizePromptText(p.lastName, 80),
      middleName: sanitizePromptText(p.middleName, 60),
      birthPlace: sanitizePromptText(p.birthPlace, 100),
      birthYear: rawYear,
    };
    count += 1;
  }

  return count > 0 ? clean : null;
}

export function setBoundedMapEntry<K, V>(
  map: Map<K, V>,
  key: K,
  value: V,
  maxEntries: number
): void {
  if (map.has(key)) {
    map.delete(key);
  }
  while (map.size >= maxEntries) {
    const oldest = map.keys().next().value;
    if (oldest === undefined) break;
    map.delete(oldest);
  }
  map.set(key, value);
}
