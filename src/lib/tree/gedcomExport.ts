/**
 * Standards-compliant UTF-8 GEDCOM 5.5.1 exporter for Roots Radar family trees.
 * Importable into MyHeritage, FamilySearch, Ancestry, Gramps, and MacFamilyTree.
 */
import {
  hasPersonAnyName,
  type FamilyTreeState,
  type PersonRelation,
  type TreePerson,
} from "@/lib/tree/treeTypes";

function sanitizeGedcomText(raw?: string): string {
  return (raw ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function inferSex(relation: PersonRelation): "M" | "F" | "U" {
  if (
    relation === "mother" ||
    relation === "maternal_gm" ||
    relation === "paternal_gm" ||
    relation === "great_gm"
  ) {
    return "F";
  }
  if (
    relation === "father" ||
    relation === "maternal_gf" ||
    relation === "paternal_gf" ||
    relation === "great_gf"
  ) {
    return "M";
  }
  return "U";
}

function formatGedcomDate(): string {
  const now = new Date();
  const months = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];
  return `${now.getUTCDate()} ${months[now.getUTCMonth()]} ${now.getUTCFullYear()}`;
}

/**
 * Exports all filled nodes (plus structural bridge nodes needed to connect grandparents to self)
 * into a clean UTF-8 GEDCOM 5.5.1 document.
 */
export function buildGedcomFromTree(tree: FamilyTreeState): string {
  const includedIds = new Set<string>();

  for (const person of Object.values(tree)) {
    if (!hasPersonAnyName(person)) continue;
    includedIds.add(person.id);
    // Include intermediate ancestor chain so parent-child FAM records stay connected
    let cursor = person.id;
    while (cursor.includes(".")) {
      cursor = cursor.slice(0, cursor.lastIndexOf("."));
      if (tree[cursor]) includedIds.add(cursor);
    }
  }

  if (includedIds.size === 0 && tree.self) {
    includedIds.add("self");
  }

  const orderedNodes: TreePerson[] = Array.from(includedIds)
    .map((id) => tree[id])
    .filter((p): p is TreePerson => Boolean(p))
    .sort((a, b) => a.generation - b.generation || a.id.localeCompare(b.id));

  const indiIdByNodeId = new Map<string, string>();
  orderedNodes.forEach((node, idx) => {
    indiIdByNodeId.set(node.id, `@I${idx + 1}@`);
  });

  // Build FAM records for every child that has at least one included parent
  interface FamRecord {
    famId: string;
    husb?: string;
    wife?: string;
    child: string;
  }

  const families: FamRecord[] = [];
  const famcByNode = new Map<string, string>();
  const famsByNode = new Map<string, string[]>();

  for (const child of orderedNodes) {
    const fatherNodeId = `${child.id}.f`;
    const motherNodeId = `${child.id}.m`;
    const husb = indiIdByNodeId.get(fatherNodeId);
    const wife = indiIdByNodeId.get(motherNodeId);
    const childIndi = indiIdByNodeId.get(child.id);
    if (!childIndi || (!husb && !wife)) continue;

    const famId = `@F${families.length + 1}@`;
    families.push({ famId, husb, wife, child: childIndi });
    famcByNode.set(child.id, famId);

    if (husb) {
      famsByNode.set(fatherNodeId, [
        ...(famsByNode.get(fatherNodeId) ?? []),
        famId,
      ]);
    }
    if (wife) {
      famsByNode.set(motherNodeId, [
        ...(famsByNode.get(motherNodeId) ?? []),
        famId,
      ]);
    }
  }

  const lines: string[] = [
    "0 HEAD",
    "1 SOUR ROOTS_RADAR",
    "2 NAME Roots Radar",
    "2 VERS 2.0",
    "2 CORP Roots Radar (https://rootsradar.cc)",
    `1 DATE ${formatGedcomDate()}`,
    "1 GEDC",
    "2 VERS 5.5.1",
    "2 FORM LINEAGE-LINKED",
    "1 CHAR UTF-8",
    "1 SUBM @SUBM1@",
    "0 @SUBM1@ SUBM",
    "1 NAME Roots Radar User",
  ];

  for (const node of orderedNodes) {
    const indiId = indiIdByNodeId.get(node.id);
    if (!indiId) continue;

    const given = sanitizeGedcomText(
      [node.firstName, node.middleName].filter(Boolean).join(" ")
    );
    const surname = sanitizeGedcomText(node.lastName);
    const gedName = surname
      ? `${given ? `${given} ` : ""}/${surname}/`
      : given || "Unknown";

    lines.push(`0 ${indiId} INDI`);
    lines.push(`1 NAME ${gedName}`);
    if (given) lines.push(`2 GIVN ${given}`);
    if (surname) lines.push(`2 SURN ${surname}`);

    const sex = inferSex(node.relation);
    if (sex !== "U") {
      lines.push(`1 SEX ${sex}`);
    }

    const birthYear = sanitizeGedcomText(node.birthYear);
    const birthPlace = sanitizeGedcomText(node.birthPlace);
    if (birthYear || birthPlace) {
      lines.push("1 BIRT");
      if (birthYear) lines.push(`2 DATE ${birthYear}`);
      if (birthPlace) lines.push(`2 PLAC ${birthPlace}`);
    }

    const famc = famcByNode.get(node.id);
    if (famc) {
      lines.push(`1 FAMC ${famc}`);
    }
    for (const fams of famsByNode.get(node.id) ?? []) {
      lines.push(`1 FAMS ${fams}`);
    }
  }

  for (const fam of families) {
    lines.push(`0 ${fam.famId} FAM`);
    if (fam.husb) lines.push(`1 HUSB ${fam.husb}`);
    if (fam.wife) lines.push(`1 WIFE ${fam.wife}`);
    lines.push(`1 CHIL ${fam.child}`);
  }

  lines.push("0 TRLR");
  return `${lines.join("\r\n")}\r\n`;
}

export function downloadTreeAsGedcom(
  tree: FamilyTreeState,
  filename = "roots-radar-family-tree.ged"
): void {
  if (typeof window === "undefined") return;
  const content = buildGedcomFromTree(tree);
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
