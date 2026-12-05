import type { FamilyTreeState } from "@/lib/tree/treeTypes";

export interface CitizenshipAncestorDraft {
  id: string;
  lastName: string;
  firstName: string;
  middleName: string;
  birthPlace: string;
  birthYear: string;
}

export const CITIZENSHIP_SINGLE_STORAGE_KEY = "roots_radar_citizenship_single_v1";
export const CITIZENSHIP_MULTI_STORAGE_KEY = "roots_radar_citizenship_multi_v1";
export const GENEALOGY_TREE_STORAGE_KEY = "roots_radar_genealogy_tree_v3";

export function createEmptyAncestorDraft(
  index = 1,
  customId?: string
): CitizenshipAncestorDraft {
  return {
    id: customId ?? `person-${index}`,
    lastName: "",
    firstName: "",
    middleName: "",
    birthPlace: "",
    birthYear: "",
  };
}

export function hasAncestorDraftData(draft: CitizenshipAncestorDraft): boolean {
  return Boolean(
    draft.lastName.trim() ||
      draft.firstName.trim() ||
      draft.middleName.trim() ||
      draft.birthPlace.trim()
  );
}

/**
 * Converts a flat list of citizenship-check ancestors (no tree, no generation/kinship labels)
 * into the FamilyTreeState structure accepted by /api/tree-scan.
 */
export function buildCitizenshipPayloadTree(
  drafts: CitizenshipAncestorDraft[]
): FamilyTreeState {
  const filled = drafts.filter(hasAncestorDraftData).slice(0, 15);
  const payload: FamilyTreeState = {};

  filled.forEach((draft, idx) => {
    const key = `ancestor.${idx + 1}`;
    payload[key] = {
      id: key,
      generation: 2,
      relation: "ancestor",
      firstName: draft.firstName.trim(),
      lastName: draft.lastName.trim(),
      middleName: draft.middleName.trim(),
      birthPlace: draft.birthPlace.trim(),
      birthYear: draft.birthYear.replace(/[^\d]/g, "").slice(0, 4),
    };
  });

  return payload;
}

export function createCitizenshipExampleDrafts(): CitizenshipAncestorDraft[] {
  return [
    {
      id: "demo-1",
      lastName: "Ковальская",
      firstName: "Мария",
      middleName: "Яновна",
      birthPlace: "Львов",
      birthYear: "1932",
    },
    {
      id: "demo-2",
      lastName: "Мельник",
      firstName: "Иван",
      middleName: "Степанович",
      birthPlace: "Черновцы",
      birthYear: "1930",
    },
    {
      id: "demo-3",
      lastName: "Шнайдер",
      firstName: "Анна",
      middleName: "Карловна",
      birthPlace: "Энгельс",
      birthYear: "1934",
    },
  ];
}
