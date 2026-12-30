export const SLUG = "calculateur-cloture-espaces-naturels-2027";

export const PROJECT_OPTS = {
  new: "Clôture neuve",
  existing: "Clôture existante, mise en conformité",
  renovation: "Réfection ou rénovation d'une clôture existante",
} as const;

export const ZONE_OPTS = {
  natural: "Zone naturelle ou forestière, ou espace naturel",
  other: "Hors de ces zones",
  unknown: "Zonage inconnu",
} as const;

export const SITUATION_OPTS = {
  none: "Cas général",
  near: "Abords d'une habitation ou d'un siège d'exploitation agricole ou forestier",
  exception: "Exception de l'article L. 372-1 confirmée",
} as const;

export const YES_NO = {
  yes: "Oui",
  no: "Non",
} as const;

export const YES_NO_UNKNOWN = {
  yes: "Oui",
  no: "Non",
  unknown: "À vérifier",
} as const;

export const VAT_OPTS = {
  "20": "20 %",
  "10": "10 %",
  "5.5": "5,5 %",
  "0": "0 %",
} as const;

export type ProjectId = keyof typeof PROJECT_OPTS;
export type ZoneId = keyof typeof ZONE_OPTS;
export type SituationId = keyof typeof SITUATION_OPTS;
export type YesNoId = keyof typeof YES_NO;
export type YesNoUnknownId = keyof typeof YES_NO_UNKNOWN;
export type VatId = keyof typeof VAT_OPTS;
export type SegmentName = "A" | "B" | "C";

export type SegmentInput = {
  length: string;
  project: ProjectId | string;
  zone: ZoneId | string;
  situation: SituationId | string;
  distance: string;
  year: string;
  proof: YesNoId | string;
  height: string;
  clearance: string;
  material: YesNoUnknownId | string;
  safe: YesNoUnknownId | string;
  price: string;
  removal: string;
  alt: string;
};

export type ProjectInput = {
  date: string;
  fixed: string;
  fixedAlt: string;
  vat: VatId | string;
  segments: [SegmentInput, SegmentInput, SegmentInput];
};

export type CalcError = { error: string };

export type SegmentOk = {
  active: boolean;
  length: number;
  status: string;
  issues: string[];
  messages: string[];
  subject: boolean;
  cost: number;
  altCost: number;
};

export type ProjectOk = {
  error: null;
  segments: [SegmentOk, SegmentOk, SegmentOk];
  total: number;
  tax: number;
  ttc: number;
  altTotal: number;
  altTax: number;
  altTtc: number;
  diff: number;
  length: number;
  timing: string;
  texts: [string, string, string];
};

export type ProjectResult = CalcError | ProjectOk;

const MONTHS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
] as const;

const SEGMENT_NAMES: SegmentName[] = ["A", "B", "C"];
const DATE_LIMIT = "2027-01-01";
const OLD_YEAR_CUTOFF = 1993;

export function emptySegment(extra: Partial<SegmentInput> = {}): SegmentInput {
  return {
    length: "0",
    project: "new",
    zone: "natural",
    situation: "none",
    distance: "",
    year: "",
    proof: "no",
    height: "120",
    clearance: "30",
    material: "yes",
    safe: "yes",
    price: "0",
    removal: "0",
    alt: "0",
    ...extra,
  };
}

export function makeSegment(extra: Partial<SegmentInput> = {}): SegmentInput {
  return emptySegment(extra);
}

export const DEFAULTS: ProjectInput = {
  date: "2026-12-31",
  fixed: "350",
  fixedAlt: "350",
  vat: "20",
  segments: [emptySegment(), emptySegment(), emptySegment()],
};

export const PRESET_DOMAINE: ProjectInput = {
  date: "2026-12-31",
  fixed: "1630",
  fixedAlt: "1630",
  vat: "20",
  segments: [
    makeSegment({
      length: "120",
      situation: "near",
      distance: "40",
      height: "180",
      clearance: "0",
      price: "62.50",
      alt: "62.50",
    }),
    makeSegment({ length: "280", price: "38.75", alt: "38.75" }),
    emptySegment(),
  ],
};

export const PRESET_COMMUNE: ProjectInput = {
  date: "2026-12-31",
  fixed: "350",
  fixedAlt: "350",
  vat: "20",
  segments: [
    makeSegment({ length: "400", height: "120", clearance: "30", material: "yes", price: "34.60", alt: "72" }),
    emptySegment(),
    emptySegment(),
  ],
};

export const PRESET_COMMUNE2: ProjectInput = {
  date: "2026-12-31",
  fixed: "350",
  fixedAlt: "350",
  vat: "20",
  segments: [
    makeSegment({
      length: "400",
      height: "180",
      clearance: "0",
      material: "no",
      price: "72",
      alt: "34.60",
    }),
    emptySegment(),
    emptySegment(),
  ],
};

export const PRESET_BOIS: ProjectInput = {
  date: "2026-12-31",
  fixed: "420",
  fixedAlt: "420",
  vat: "20",
  segments: [
    makeSegment({
      length: "150",
      project: "existing",
      year: "1988",
      proof: "yes",
      height: "200",
      clearance: "0",
      material: "no",
    }),
    makeSegment({
      length: "360",
      project: "existing",
      year: "2006",
      proof: "yes",
      price: "14.80",
      alt: "14.80",
    }),
    makeSegment({
      length: "240",
      project: "existing",
      year: "2012",
      proof: "yes",
      price: "36.40",
      removal: "6.25",
      alt: "21.50",
    }),
  ],
};

export const PRESET_RENOVATION: ProjectInput = {
  date: "2026-12-31",
  fixed: "420",
  fixedAlt: "420",
  vat: "20",
  segments: [
    makeSegment({
      length: "150",
      project: "renovation",
      year: "1988",
      proof: "yes",
      price: "36.40",
      removal: "6.25",
      alt: "21.50",
    }),
    emptySegment(),
    emptySegment(),
  ],
};

export const PRESET_AGRICOLE: ProjectInput = {
  date: "2026-12-31",
  fixed: "350",
  fixedAlt: "350",
  vat: "20",
  segments: [
    makeSegment({
      length: "200",
      situation: "exception",
      height: "150",
      clearance: "0",
      material: "unknown",
      price: "28",
      alt: "28",
    }),
    emptySegment(),
    emptySegment(),
  ],
};

export const PRESETS = {
  domaine: PRESET_DOMAINE,
  commune: PRESET_COMMUNE,
  commune2: PRESET_COMMUNE2,
  bois: PRESET_BOIS,
  renovation: PRESET_RENOVATION,
  agricole: PRESET_AGRICOLE,
} as const;

export type PresetId = keyof typeof PRESETS;

export function preset(id: PresetId | string): ProjectInput {
  if (id in PRESETS) return structuredClone(PRESETS[id as PresetId]);
  return structuredClone(PRESET_DOMAINE);
}

export function parseNum(value: unknown, label: string, optional = false): number | null {
  const raw = String(value === null || value === undefined ? "" : value)
    .replace(/[\s\u00a0\u202f]/g, "")
    .replace(",", ".");
  if (raw === "" && optional) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) {
    throw new Error(label + " : saisissez un nombre positif ou nul, avec deux décimales au maximum.");
  }
  const n = Number(raw);
  if (!Number.isFinite(n) || n > 1000000) throw new Error(label + " : valeur trop élevée.");
  return n;
}

export function formatCents(cents: number): string {
  const abs = Math.abs(Math.round(cents));
  const sign = cents < 0 ? "-" : "";
  const euros = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return sign + euros + "," + String(abs % 100).padStart(2, "0") + " €";
}

export function fr(n: number): string {
  return String(n).replace(".", ",");
}

export function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function formatDateFr(iso: string): string {
  if (!validDate(iso)) return "";
  const [year, month, day] = iso.split("-").map(Number);
  const dayLabel = day === 1 ? "1er" : String(day);
  return `${dayLabel} ${MONTHS[month - 1]} ${year}`;
}

function choice(value: string, list: readonly string[], label: string) {
  if (!list.includes(value)) throw new Error(label + " : choix non reconnu.");
}

function statusLabel(status: string): string {
  if (status === "conforme aux donnees") return "conforme aux données";
  if (status === "a verifier") return "à vérifier";
  if (status === "ecarts") return "écarts";
  return status;
}

export function analyzeSegment(segment: SegmentInput, name: string): SegmentOk {
  const length = parseNum(segment.length, name + ", longueur") ?? 0;
  if (length === 0) {
    return { active: false, length: 0, status: "", issues: [], messages: [], subject: false, cost: 0, altCost: 0 };
  }
  choice(String(segment.project), Object.keys(PROJECT_OPTS), name + ", projet");
  choice(String(segment.zone), Object.keys(ZONE_OPTS), name + ", localisation");
  choice(String(segment.situation), Object.keys(SITUATION_OPTS), name + ", situation");
  const result: SegmentOk = {
    active: true,
    length,
    status: "",
    issues: [],
    messages: [],
    subject: false,
    cost: 0,
    altCost: 0,
  };
  const price = Math.round((parseNum(segment.price, name + ", prix principal") ?? 0) * 100);
  const removal = Math.round((parseNum(segment.removal, name + ", dépose") ?? 0) * 100);
  const alt = Math.round((parseNum(segment.alt, name + ", variante") ?? 0) * 100);
  result.cost = Math.round(length * price) + Math.round(length * removal);
  result.altCost = Math.round(length * alt) + Math.round(length * removal);

  if (segment.zone === "other") {
    result.status = "hors champ";
    result.messages.push("Hors du champ de l'article L. 372-1. Vérifiez les règles locales d'urbanisme.");
    return result;
  }
  if (segment.zone === "unknown") {
    result.status = "a verifier";
    result.messages.push("Zonage à vérifier auprès de la mairie avant de fixer le modèle.");
    return result;
  }
  if (segment.situation === "exception") {
    result.status = "exception";
    result.messages.push(
      "Exception prévue par l'article L. 372-1. Conservez la confirmation du client et vérifiez la déclaration.",
    );
    return result;
  }
  if (segment.situation === "near") {
    const distance = parseNum(segment.distance, name + ", distance") ?? 0;
    if (distance < 150) {
      result.status = "abords";
      result.messages.push(
        "À moins de 150 mètres : une clôture étanche est possible autour de cette habitation ou de ce siège d'exploitation. Vérifiez la déclaration et l'urbanisme.",
      );
      return result;
    }
    result.messages.push(
      "Distance de 150 mètres ou plus : ce tronçon ne peut pas recevoir une clôture étanche au titre des abords du bâtiment.",
    );
  }
  if (segment.project !== "new") {
    const year = parseNum(segment.year, name + ", année de pose", true);
    if (year !== null && (!Number.isInteger(year) || year < 1800 || year > 2100)) {
      throw new Error(name + ", année de pose : année non valide.");
    }
    choice(String(segment.proof), Object.keys(YES_NO), name + ", preuve");
    if (segment.project === "existing") {
      if (year !== null && year < OLD_YEAR_CUTOFF && segment.proof === "yes") {
        result.status = "ancienne";
        result.messages.push(
          "Clôture ancienne dont la date est prouvée : elle peut rester en l'état. Toute réfection ou rénovation devra respecter les critères actuels.",
        );
        return result;
      }
      if (year === OLD_YEAR_CUTOFF) {
        result.messages.push(
          "Pose en 1993 : faites confirmer la date exacte. La dispense vise les clôtures réalisées plus de trente ans avant la publication de la loi, le 3 février 2023, soit avant le 3 février 1993.",
        );
      } else if (year !== null && year < OLD_YEAR_CUTOFF) {
        result.messages.push("Date ancienne non prouvée : le tronçon est analysé selon la règle générale.");
      } else if (year === null) {
        result.messages.push("Date de pose inconnue : le tronçon est analysé selon la règle générale.");
      }
    } else if (year !== null && year < OLD_YEAR_CUTOFF) {
      result.messages.push("Même ancienne, une clôture refaite ou rénovée doit respecter les critères actuels.");
    }
  }

  result.subject = true;
  const height = parseNum(segment.height, name + ", hauteur") ?? 0;
  const clearance = parseNum(segment.clearance, name + ", passage sous la clôture") ?? 0;
  choice(String(segment.material), Object.keys(YES_NO_UNKNOWN), name + ", matériau");
  choice(String(segment.safe), Object.keys(YES_NO_UNKNOWN), name + ", sécurité de la faune");
  if (height <= clearance) {
    throw new Error(name + " : la hauteur du sommet doit dépasser la hauteur du passage sous la clôture.");
  }
  if (height > 120) result.issues.push("Hauteur de " + fr(height) + " cm, supérieure à 120 cm.");
  if (clearance < 30) result.issues.push("Passage de " + fr(clearance) + " cm sous la clôture, inférieur à 30 cm.");
  if (segment.material === "no") result.issues.push("Matériau non admis par le document régional.");
  if (segment.material === "unknown") result.issues.push("Matériau à vérifier dans le document régional.");
  if (segment.safe === "no") result.issues.push("Élément blessant ou piégeant pour la faune.");
  if (segment.safe === "unknown") result.issues.push("Sécurité pour la faune à vérifier.");
  if (result.issues.length) {
    result.status = "ecarts";
    result.messages = result.messages.concat(result.issues);
  } else {
    result.status = "conforme aux donnees";
    result.messages.push("Les caractéristiques saisies correspondent à l'article L. 372-1.");
  }
  return result;
}

export function isProjectOk(result: ProjectResult): result is ProjectOk {
  return result.error === null;
}

export function computeProject(input: ProjectInput): ProjectResult {
  try {
    if (!validDate(input.date)) throw new Error("Date prévue des travaux : saisissez une date valide.");
    choice(String(input.vat), Object.keys(VAT_OPTS), "TVA");
    const fixed = Math.round((parseNum(input.fixed, "Frais fixes principaux") ?? 0) * 100);
    const fixedAlt = Math.round((parseNum(input.fixedAlt, "Frais fixes de la variante") ?? 0) * 100);
    const segments = input.segments.map((segment, index) =>
      analyzeSegment(segment, "Tronçon " + SEGMENT_NAMES[index]),
    ) as [SegmentOk, SegmentOk, SegmentOk];
    if (!segments.some((segment) => segment.active)) {
      throw new Error("Indiquez au moins un tronçon avec une longueur supérieure à 0.");
    }
    let total = fixed;
    let altTotal = fixedAlt;
    let length = 0;
    const lines: string[] = [];
    segments.forEach((segment, index) => {
      if (!segment.active) return;
      total += segment.cost;
      altTotal += segment.altCost;
      length += segment.length;
      lines.push("Tronçon " + SEGMENT_NAMES[index] + " (" + fr(segment.length) + " m) : " + segment.messages.join(" "));
    });
    const rate = Number(input.vat);
    const tax = Math.round((total * rate) / 100);
    const altTax = Math.round((altTotal * rate) / 100);
    const unknown = input.segments.some((segment, index) => segments[index].active && segments[index].status === "a verifier");
    const existing = input.segments.some(
      (segment, index) => segments[index].active && segments[index].subject && segment.project !== "new",
    );
    let timing: string;
    if (unknown) {
      timing =
        "Au moins un tronçon a un zonage inconnu. Faites vérifier le zonage auprès de la mairie avant de fixer le modèle et le calendrier des travaux.";
    } else if (!existing) {
      timing =
        "Aucune clôture existante soumise à mise en conformité dans les données saisies. Vérifiez tout de même les déclarations nécessaires avant les travaux.";
    } else if (input.date < DATE_LIMIT) {
      timing =
        "Travaux prévus le " +
        formatDateFr(input.date) +
        ", avant le 1er janvier 2027. Les clôtures existantes concernées doivent être mises en conformité avant cette date.";
    } else {
      timing =
        "Travaux prévus le " +
        formatDateFr(input.date) +
        ". L'échéance de mise en conformité du 1er janvier 2027 est atteinte ou passée : l'article L. 372-1 ne prévoit pas de prolongation générale.";
    }
    const dateFr = formatDateFr(input.date);
    return {
      error: null,
      segments,
      total,
      tax,
      ttc: total + tax,
      altTotal,
      altTax,
      altTtc: altTotal + altTax,
      diff: total - altTotal,
      length,
      timing,
      texts: [
        "Date prévue des travaux : " + dateFr + ".\n" + lines.join("\n"),
        "Solution principale : " +
          formatCents(total) +
          " HT, TVA " +
          formatCents(tax) +
          ", soit " +
          formatCents(total + tax) +
          " TTC.\nVariante : " +
          formatCents(altTotal) +
          " HT, TVA " +
          formatCents(altTax) +
          ", soit " +
          formatCents(altTotal + altTax) +
          " TTC.",
        (unknown
          ? "Le zonage d'au moins un tronçon n'est pas encore confirmé. Le prix reste indicatif tant que la mairie n'a pas confirmé la localisation. "
          : "Prix établi à partir du zonage, de l'usage du terrain et des dates de pose indiqués par le client. ") +
          "Travaux prévus le " +
          dateFr +
          ". Le propriétaire confirme ces informations et vérifie les déclarations nécessaires avant le début des travaux. Toute modification du tracé ou des travaux fera l'objet d'un accord préalable.",
      ],
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Saisie invalide." };
  }
}

export function displayStatus(status: string): string {
  return statusLabel(status);
}
