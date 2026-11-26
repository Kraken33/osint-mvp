import type { CountryCode, Locale } from "@/lib/types";

export type PersonRelation =
  | "self"
  | "mother"
  | "father"
  | "maternal_gm"
  | "maternal_gf"
  | "paternal_gm"
  | "paternal_gf"
  | "great_gm"
  | "great_gf";

export type TreeGeneration = 0 | 1 | 2 | 3;

export interface TreePerson {
  id: string;
  generation: TreeGeneration;
  relation: PersonRelation;
  firstName: string;
  lastName: string;
  middleName: string;
}

export type FamilyTreeState = Record<string, TreePerson>;

export interface MockRelativeMatch {
  id: string;
  country: CountryCode;
  city: Record<Locale, string>;
  era: string;
  relativeName: string;
  maskedName: string;
  relationLabel: Record<Locale, string>;
  linkedAncestorName: string;
  archiveSource: string;
  summary: Record<Locale, string>;
  citizenshipHint?: Record<Locale, string>;
}

export interface MockScanResult {
  matchedCountries: CountryCode[];
  totalRelatives: number;
  totalRecords: number;
  enteredPeopleCount: number;
  generationsFilled: number;
  surnamesAnalyzed: string[];
  matches: MockRelativeMatch[];
}

export function createInitialTree(): FamilyTreeState {
  return {
    self: {
      id: "self",
      generation: 0,
      relation: "self",
      firstName: "",
      lastName: "",
      middleName: "",
    },
  };
}

export function getParentRelation(
  parentId: string,
  side: "m" | "f"
): PersonRelation {
  if (parentId === "self") {
    return side === "m" ? "mother" : "father";
  }
  if (parentId === "self.m") {
    return side === "m" ? "maternal_gm" : "maternal_gf";
  }
  if (parentId === "self.f") {
    return side === "m" ? "paternal_gm" : "paternal_gf";
  }
  return side === "m" ? "great_gm" : "great_gf";
}

export function addParentsToTree(
  tree: FamilyTreeState,
  nodeId: string
): FamilyTreeState {
  const node = tree[nodeId];
  if (!node || node.generation >= 3) return tree;

  const motherId = `${nodeId}.m`;
  const fatherId = `${nodeId}.f`;
  if (tree[motherId] && tree[fatherId]) return tree;

  const nextGen = (node.generation + 1) as TreeGeneration;

  return {
    ...tree,
    [motherId]: tree[motherId] ?? {
      id: motherId,
      generation: nextGen,
      relation: getParentRelation(nodeId, "m"),
      firstName: "",
      lastName: "",
      middleName: "",
    },
    [fatherId]: tree[fatherId] ?? {
      id: fatherId,
      generation: nextGen,
      relation: getParentRelation(nodeId, "f"),
      firstName: "",
      lastName: "",
      middleName: "",
    },
  };
}

export function removeParentsFromTree(
  tree: FamilyTreeState,
  nodeId: string
): FamilyTreeState {
  const prefix = `${nodeId}.`;
  const next: FamilyTreeState = {};
  for (const [key, person] of Object.entries(tree)) {
    if (!key.startsWith(prefix)) {
      next[key] = person;
    }
  }
  return next;
}

export function hasPersonAnyName(person: TreePerson): boolean {
  return Boolean(
    person.firstName.trim() ||
      person.lastName.trim() ||
      person.middleName.trim()
  );
}

export function formatPersonDisplayName(person: TreePerson): string {
  return [person.firstName.trim(), person.middleName.trim(), person.lastName.trim()]
    .filter(Boolean)
    .join(" ");
}

export function createExampleTree(locale: Locale): FamilyTreeState {
  if (locale === "ru") {
    return {
      self: {
        id: "self",
        generation: 0,
        relation: "self",
        firstName: "Алексей",
        lastName: "Соколов",
        middleName: "Сергеевич",
      },
      "self.m": {
        id: "self.m",
        generation: 1,
        relation: "mother",
        firstName: "Елена",
        lastName: "Ковальская",
        middleName: "Ивановна",
      },
      "self.f": {
        id: "self.f",
        generation: 1,
        relation: "father",
        firstName: "Сергей",
        lastName: "Соколов",
        middleName: "Петрович",
      },
      "self.m.m": {
        id: "self.m.m",
        generation: 2,
        relation: "maternal_gm",
        firstName: "Мария",
        lastName: "Ковальская",
        middleName: "Яновна",
      },
      "self.m.f": {
        id: "self.m.f",
        generation: 2,
        relation: "maternal_gf",
        firstName: "Иван",
        lastName: "Мельник",
        middleName: "Степанович",
      },
      "self.f.m": {
        id: "self.f.m",
        generation: 2,
        relation: "paternal_gm",
        firstName: "Анна",
        lastName: "Берзиня",
        middleName: "Карловна",
      },
      "self.f.f": {
        id: "self.f.f",
        generation: 2,
        relation: "paternal_gf",
        firstName: "Пётр",
        lastName: "Соколов",
        middleName: "Николаевич",
      },
    };
  }

  if (locale === "uk") {
    return {
      self: {
        id: "self",
        generation: 0,
        relation: "self",
        firstName: "Олексій",
        lastName: "Соколов",
        middleName: "Сергійович",
      },
      "self.m": {
        id: "self.m",
        generation: 1,
        relation: "mother",
        firstName: "Олена",
        lastName: "Ковальська",
        middleName: "Іванівна",
      },
      "self.f": {
        id: "self.f",
        generation: 1,
        relation: "father",
        firstName: "Сергій",
        lastName: "Соколов",
        middleName: "Петрович",
      },
      "self.m.m": {
        id: "self.m.m",
        generation: 2,
        relation: "maternal_gm",
        firstName: "Марія",
        lastName: "Ковальська",
        middleName: "Янівна",
      },
      "self.m.f": {
        id: "self.m.f",
        generation: 2,
        relation: "maternal_gf",
        firstName: "Іван",
        lastName: "Мельник",
        middleName: "Степанович",
      },
      "self.f.m": {
        id: "self.f.m",
        generation: 2,
        relation: "paternal_gm",
        firstName: "Ганна",
        lastName: "Берзіня",
        middleName: "Карлівна",
      },
      "self.f.f": {
        id: "self.f.f",
        generation: 2,
        relation: "paternal_gf",
        firstName: "Петро",
        lastName: "Соколов",
        middleName: "Миколайович",
      },
    };
  }

  return {
    self: {
      id: "self",
      generation: 0,
      relation: "self",
      firstName: "Alex",
      lastName: "Sokolov",
      middleName: "Sergeyevich",
    },
    "self.m": {
      id: "self.m",
      generation: 1,
      relation: "mother",
      firstName: "Elena",
      lastName: "Kowalska",
      middleName: "Ivanovna",
    },
    "self.f": {
      id: "self.f",
      generation: 1,
      relation: "father",
      firstName: "Sergey",
      lastName: "Sokolov",
      middleName: "Petrovich",
    },
    "self.m.m": {
      id: "self.m.m",
      generation: 2,
      relation: "maternal_gm",
      firstName: "Maria",
      lastName: "Kowalska",
      middleName: "Janovna",
    },
    "self.m.f": {
      id: "self.m.f",
      generation: 2,
      relation: "maternal_gf",
      firstName: "Ivan",
      lastName: "Melnik",
      middleName: "Stepanovich",
    },
    "self.f.m": {
      id: "self.f.m",
      generation: 2,
      relation: "paternal_gm",
      firstName: "Anna",
      lastName: "Berzina",
      middleName: "Karlovna",
    },
    "self.f.f": {
      id: "self.f.f",
      generation: 2,
      relation: "paternal_gf",
      firstName: "Pyotr",
      lastName: "Sokolov",
      middleName: "Nikolayevich",
    },
  };
}
