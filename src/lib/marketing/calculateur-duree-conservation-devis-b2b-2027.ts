export const SLUG = "calculateur-duree-conservation-devis-b2b-2027";

export const TYPE_OPTS = {
  justificatif: "Devis ou pièce qui justifie une opération",
  prospect: "Données d'un prospect pour la prospection, sans commande",
} as const;

export const OUI_NON = {
  oui: "Oui",
  non: "Non",
} as const;

export type TypeId = keyof typeof TYPE_OPTS;
export type OuiNonId = keyof typeof OUI_NON;
export type AlertTone = "ok" | "warn" | "neg";

export const DATE_MIN = "1990-01-01";
export const DATE_MAX = "2100-12-31";
export const DATE_PIVOT = "2027-01-01";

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

export const DEFAULTS_DOC = {
  type: "justificatif" as TypeId,
  date: "2021-01-12",
  review: "2026-12-29",
  accounting: "oui" as OuiNonId,
  close: "2021-12-31",
  contact: "",
  hold: "non" as OuiNonId,
};

export const DEFAULTS_DOSSIER = {
  d1: "2021-01-12",
  d2: "2021-03-04",
  d3: "",
  d4: "2021-04-22",
  close: "2021-12-31",
};

export const PRESET_EX1 = { ...DEFAULTS_DOC };
export const PRESET_OLD = {
  type: "justificatif" as TypeId,
  date: "2020-11-18",
  review: "2026-12-29",
  accounting: "non" as OuiNonId,
  close: "",
  contact: "",
  hold: "non" as OuiNonId,
};
export const PRESET_LIMITE = {
  type: "justificatif" as TypeId,
  date: "2021-01-02",
  review: "2026-12-29",
  accounting: "non" as OuiNonId,
  close: "",
  contact: "",
  hold: "non" as OuiNonId,
};
export const PRESET_EX2 = {
  type: "prospect" as TypeId,
  date: "2024-09-10",
  review: "2026-12-29",
  accounting: "non" as OuiNonId,
  close: "",
  contact: "2025-02-06",
  hold: "non" as OuiNonId,
};
export const PRESET_LOT1 = { ...DEFAULTS_DOSSIER };
export const PRESET_LOT2 = {
  d1: "2026-02-10",
  d2: "",
  d3: "2026-05-18",
  d4: "2026-06-05",
  close: "2026-09-30",
};

export type DocInput = {
  type: TypeId | string;
  date: string;
  review: string;
  accounting: OuiNonId | string;
  close: string;
  contact: string;
  hold: OuiNonId | string;
};

export type DossierInput = {
  d1: string;
  d2: string;
  d3: string;
  d4: string;
  close: string;
};

export type CalcError = { error: string };

export type DocOk = {
  error: null;
  type: TypeId;
  old: string;
  fiscal: string;
  accounting: string;
  final: string;
  years: number;
  held: boolean;
  extended: boolean;
  verdict: string;
  niveau: AlertTone;
};

export type DossierOk = {
  error: null;
  ends: [string, string, string, string];
  labels: [string, string, string, string];
  dates: [string, string, string, string];
  count: number;
  accounting: string;
  final: string;
  verdict: string;
  niveau: AlertTone;
};

export type Texte = { title: string; text: string };

export type ViewOk = {
  error: null;
  doc: DocOk;
  dossier: DossierOk;
  alertes: string[];
  textes: Texte[];
};

export function validDate(value: string): boolean {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (year < 1990 || year > 2100) return false;
  const utc = Date.UTC(year, month - 1, day);
  const check = new Date(utc);
  return check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day;
}

export function addYears(value: string, years: number): string {
  const year = Number(value.slice(0, 4)) + years;
  let md = value.slice(5);
  if (md === "02-29") {
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    if (!leap) md = "02-28";
  }
  return `${year}-${md}`;
}

export function formatDateFr(value: string): string {
  if (!validDate(value)) return "";
  const day = Number(value.slice(8, 10));
  const month = MONTHS[Number(value.slice(5, 7)) - 1];
  const year = value.slice(0, 4);
  const dayLabel = day === 1 ? "1er" : String(day);
  return `${dayLabel} ${month} ${year}`;
}

export function fiscalEnd(date: string): { old: string; extended: boolean; years: 6 | 10; end: string } {
  const old = addYears(date, 6);
  const extended = old > DATE_PIVOT;
  return { old, extended, years: extended ? 10 : 6, end: extended ? addYears(date, 10) : old };
}

function maxDate(values: string[]): string {
  return values.filter(Boolean).sort().at(-1) ?? "";
}

function leapNote(dates: string[]): string {
  return dates.some((item) => item.slice(5) === "02-29")
    ? " Un 29 février a été reporté au 28 février lorsque l'année d'arrivée n'est pas bissextile."
    : "";
}

export function computeDoc(input: DocInput): DocOk | CalcError {
  if (input.type !== "justificatif" && input.type !== "prospect") {
    return { error: "Choisissez le type de document." };
  }
  if (!validDate(input.date)) return { error: "Indiquez une date d'établissement valide, entre 1990 et 2100." };
  if (!validDate(input.review)) return { error: "Indiquez une date de tri valide." };
  if (input.hold !== "oui" && input.hold !== "non") {
    return { error: "Indiquez si un contrôle ou un litige est en cours." };
  }

  const held = input.hold === "oui";
  if (input.type === "prospect") {
    if (!validDate(input.contact)) {
      return { error: "Indiquez la date de collecte ou du dernier contact venant du prospect." };
    }
    if (input.review < input.contact) return { error: "La date du tri précède le dernier contact du prospect." };
    const final = addYears(input.contact, 3);
    let verdict =
      "Pour la prospection commerciale, le repère de la CNIL est de trois ans après la collecte ou le dernier contact venant du prospect, soit le " +
      formatDateFr(final) +
      ". L'allongement fiscal ne s'applique pas à ces données si elles ne justifient aucune opération.";
    verdict += leapNote([input.contact]);
    let niveau: AlertTone = "ok";
    if (held) {
      niveau = "neg";
      verdict += " Ne détruisez pas ce document tant que le contrôle, la réclamation ou le litige est en cours.";
    } else if (input.review > final) {
      niveau = "warn";
      verdict += " À la date du tri, cette échéance est passée. Vérifiez les autres obligations avant de supprimer le document.";
    } else {
      verdict += " Conservez le document et réexaminez-le après le " + formatDateFr(final) + ".";
    }
    return {
      error: null,
      type: "prospect",
      old: "",
      fiscal: "",
      accounting: "",
      final,
      years: 3,
      held,
      extended: false,
      verdict,
      niveau,
    };
  }

  if (input.review < input.date) return { error: "La date du tri précède la date du document." };
  if (input.accounting !== "oui" && input.accounting !== "non") {
    return { error: "Indiquez si le document est une pièce comptable." };
  }

  const fiscal = fiscalEnd(input.date);
  let accounting = "";
  if (input.accounting === "oui") {
    if (!validDate(input.close)) return { error: "Indiquez la date de clôture de l'exercice." };
    if (input.close < input.date) {
      return { error: "La clôture de l'exercice ne peut pas précéder la date du document dans ce calcul." };
    }
    accounting = addYears(input.close, 10);
  }
  const final = maxDate([fiscal.end, accounting]);
  let verdict = fiscal.extended
    ? "Délai fiscal porté à dix ans : l'ancienne échéance du " +
      formatDateFr(fiscal.old) +
      " tombe après le 1er janvier 2027. Les dix ans partent de la date du document, soit jusqu'au " +
      formatDateFr(fiscal.end) +
      "."
    : "Délai fiscal de six ans maintenu : il expire le " +
      formatDateFr(fiscal.old) +
      ", au plus tard le 1er janvier 2027.";
  if (accounting) {
    verdict +=
      " Comme pièce justificative comptable, le document se conserve aussi jusqu'au " +
      formatDateFr(accounting) +
      ".";
  }
  verdict += leapNote([input.date, input.accounting === "oui" ? input.close : ""]);
  let niveau: AlertTone = "ok";
  if (held) {
    niveau = "neg";
    verdict += " Ne détruisez pas ce document tant que le contrôle, la réclamation ou le litige est en cours.";
  } else if (input.review > final) {
    niveau = "warn";
    verdict += " À la date du tri, cette échéance est passée. Vérifiez les autres obligations avant de supprimer le document.";
  } else {
    verdict += " Conservez le document et réexaminez-le après le " + formatDateFr(final) + ".";
  }
  return {
    error: null,
    type: "justificatif",
    old: fiscal.old,
    fiscal: fiscal.end,
    accounting,
    final,
    years: fiscal.years,
    held,
    extended: fiscal.extended,
    verdict,
    niveau,
  };
}

const DOSSIER_LABELS = ["Devis accepté", "Avenant", "Livraison ou réalisation", "Facture"] as const;

export function computeDossier(input: DossierInput): DossierOk | CalcError {
  if (!validDate(input.close)) return { error: "Indiquez la date de clôture de l'exercice." };
  const dates: [string, string, string, string] = [input.d1, input.d2, input.d3, input.d4];
  const ends: [string, string, string, string] = ["", "", "", ""];
  let count = 0;
  for (let i = 0; i < 4; i++) {
    const date = dates[i] ?? "";
    if (!date) continue;
    if (!validDate(date)) return { error: DOSSIER_LABELS[i] + " : date invalide." };
    if (date > input.close) return { error: DOSSIER_LABELS[i] + " : la date est postérieure à la clôture indiquée." };
    ends[i] = fiscalEnd(date).end;
    count++;
  }
  if (!count) return { error: "Renseignez au moins un document." };
  const accounting = addYears(input.close, 10);
  const final = maxDate([...ends, accounting]);
  const present = DOSSIER_LABELS.filter((_, i) => Boolean(dates[i]));
  const verdict =
    count +
    (count > 1 ? " documents pris" : " document pris") +
    " en compte (" +
    present.join(", ").toLowerCase() +
    "). Réexaminez le dossier complet après le " +
    formatDateFr(final) +
    ", sauf contrôle ou litige en cours.";
  return {
    error: null,
    ends,
    labels: [...DOSSIER_LABELS],
    dates,
    count,
    accounting,
    final,
    verdict,
    niveau: "ok",
  };
}

export function isDocOk(result: DocOk | CalcError): result is DocOk {
  return result.error === null;
}

export function isDossierOk(result: DossierOk | CalcError): result is DossierOk {
  return result.error === null;
}

export function isToolOk(result: ViewOk | CalcError): result is ViewOk {
  return result.error === null;
}

function pieceLines(dossier: DossierOk): string[] {
  const lines: string[] = [];
  for (let i = 0; i < 4; i++) {
    const date = dossier.dates[i];
    const end = dossier.ends[i];
    if (!date || !end) continue;
    lines.push(dossier.labels[i] + " du " + formatDateFr(date) + ", fin fiscale le " + formatDateFr(end));
  }
  return lines;
}

export function buildView(docInput: DocInput, dossierInput: DossierInput): ViewOk | CalcError {
  const doc = computeDoc(docInput);
  const dossier = computeDossier(dossierInput);
  if (!isDocOk(doc)) return doc;
  if (!isDossierOk(dossier)) return dossier;

  const alertes: string[] = [];
  if (doc.held) {
    alertes.push("Un contrôle, une réclamation ou un litige est en cours : ne détruisez aucun document de ce dossier.");
  }
  if (doc.type === "prospect") {
    alertes.push("Le bloc 1 traite des données de prospect. Le bloc 2 reste réservé aux pièces d'une vente.");
  }
  if (doc.type === "justificatif" && doc.extended) {
    alertes.push("Le délai fiscal de ce document passe à dix ans, parce que l'ancienne échéance tombe après le 1er janvier 2027.");
  }

  const reviewDate = doc.final;
  const pieces = pieceLines(dossier);
  const texte1 =
    "Avant toute destruction, vérifier les dossiers de devis à partir de 2021 : la conservation fiscale passe de six à dix ans pour les documents dont l'ancien délai expire après le 1er janvier 2027. " +
    (doc.type === "prospect"
      ? "Pour ce prospect, le repère de trois ans se termine le " + formatDateFr(doc.final) + "."
      : "Pour le document du " +
        formatDateFr(docInput.date) +
        ", l'échéance fiscale retenue est le " +
        formatDateFr(doc.fiscal) +
        (doc.accounting ? ", et l'échéance comptable le " + formatDateFr(doc.accounting) : "") +
        ". Date de réexamen : " +
        formatDateFr(doc.final) +
        ".");

  const texte2 =
    "Dossier de vente : " +
    pieces.join(" ; ") +
    ". Fin du délai comptable : " +
    formatDateFr(dossier.accounting) +
    ". Date de réexamen du dossier complet : " +
    formatDateFr(dossier.final) +
    ".";

  const texte3 = doc.held
    ? "Ne pas détruire le dossier avant la fin du contrôle ou du litige en cours. Date de réexamen calculée hors blocage : " +
      formatDateFr(reviewDate) +
      ". Suspension décidée le " +
      formatDateFr(docInput.review) +
      "."
    : "Aucun contrôle ni litige n'est indiqué pour ce dossier. Si un contrôle ou un litige commence, ne rien détruire avant sa fin. Date de réexamen : " +
      formatDateFr(reviewDate) +
      ".";

  if (doc.held && texte3.includes("Aucun contrôle")) {
    alertes.push("Incohérence interne");
  }
  if (!doc.held && texte3.includes("Ne pas détruire le dossier avant la fin du contrôle")) {
    alertes.push("Incohérence interne");
  }
  if (doc.type === "prospect" && (texte1.includes("dix ans") && texte1.includes("échéance fiscale retenue"))) {
    alertes.push("Incohérence interne");
  }

  return {
    error: null,
    doc,
    dossier,
    alertes,
    textes: [
      { title: "Consigne interne de fin d'année", text: texte1 },
      { title: "Fiche de clôture d'un dossier", text: texte2 },
      { title: "Dossier concerné par un contrôle ou un litige", text: texte3 },
    ],
  };
}
