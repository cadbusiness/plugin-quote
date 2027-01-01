export const SLUG = "calculateur-taxe-publicite-exterieure-2027";

export const TAXED_OPTS = {
  yes: "Oui",
  no: "Non",
  unknown: "Je ne sais pas",
} as const;

export const SCHEME_OPTS = {
  normal: "Tarifs normaux",
  m1: "Tarifs majorés : commune de moins de 50 000 habitants dans un EPCI de 50 000 habitants ou plus",
  m2: "Tarifs majorés : commune de plus de 50 000 habitants dans un EPCI de 200 000 habitants ou plus",
} as const;

export const SIGN_SMALL_OPTS = {
  zero: "Tarif nul, règle par défaut",
  full: "Tarif appliqué par délibération contraire de la collectivité",
} as const;

export const SIGN12_OPTS = {
  none: "Aucune",
  half: "Tarif réduit de moitié",
  zero: "Tarif nul",
} as const;

export const SIGN20_OPTS = {
  none: "Aucune",
  half: "Tarif réduit de moitié",
} as const;

export const TYPE_OPTS = {
  off: "Groupe non utilisé",
  sign: "Enseigne non scellée au sol",
  ground: "Enseigne scellée au sol",
  pre: "Préenseigne non numérique",
  predigital: "Préenseigne numérique",
  ad: "Publicité non numérique",
  addigital: "Publicité numérique",
} as const;

export const SCOPE_OPTS = {
  yes: "Fixe, extérieur et visible d'une voie ouverte à la circulation publique",
  no: "Mobile, intérieur ou non visible d'une telle voie",
} as const;

export const REDUCTION_OPTS = {
  none: "Aucune",
  half: "Tarif réduit de moitié",
  zero: "Tarif nul",
} as const;

export type TaxedId = keyof typeof TAXED_OPTS;
export type SchemeId = keyof typeof SCHEME_OPTS;
export type SignSmallId = keyof typeof SIGN_SMALL_OPTS;
export type Sign12Id = keyof typeof SIGN12_OPTS;
export type Sign20Id = keyof typeof SIGN20_OPTS;
export type TypeId = keyof typeof TYPE_OPTS;
export type ScopeId = keyof typeof SCOPE_OPTS;
export type ReductionId = keyof typeof REDUCTION_OPTS;
export type PresetId = "garage" | "variante" | "numerique" | "deroulant";

export type GroupInput = {
  type: TypeId | string;
  area: string;
  faces: string;
  posters: string;
  scope: ScopeId | string;
  exempt: string;
  reduction: ReductionId | string;
  start: string;
  end: string;
};

export type ProjectInput = {
  taxed: TaxedId | string;
  population: string;
  scheme: SchemeId | string;
  signSmall: SignSmallId | string;
  sign12: Sign12Id | string;
  sign20: Sign20Id | string;
  price: string;
  groups: [GroupInput, GroupInput, GroupInput];
};

export type CalcError = { error: string };

export type LineOk = {
  name: string;
  note: string;
  surface: number;
  rate: number;
  months: number;
  annual: number;
  due: number;
  previous: number;
  start: string;
  end: string;
};

export type QuoteOk = { ht: number; vat: number; ttc: number };

export type ProjectOk = {
  error: null;
  lines: LineOk[];
  total: number;
  annual: number;
  previous: number;
  diff: number;
  signs: number;
  quote: QuoteOk | null;
  warnings: string[];
  texts: [string, string];
  summary: string;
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

type RateTable = {
  standard: number[][];
  digital: number[][];
  sign: number[][];
};

export const RATES: Record<"2026" | "2027", { normal: RateTable; majored: RateTable }> = {
  "2026": {
    normal: {
      standard: [
        [18.9, 24.8, 37.7],
        [37.8, 49.7, 75.4],
      ],
      digital: [
        [56.7, 74.7, 112.9],
        [113.3, 147.5, 220.8],
      ],
      sign: [
        [18.9, 24.8, 37.7],
        [37.7, 49.7, 75.4],
        [75.6, 99.5, 148.9],
      ],
    },
    majored: {
      standard: [
        [24.8, 37.7],
        [49.7, 75.4],
      ],
      digital: [
        [74.4, 112.9],
        [147.5, 220.8],
      ],
      sign: [
        [24.8, 37.7],
        [49.7, 75.4],
        [99.5, 148.9],
      ],
    },
  },
  "2027": {
    normal: {
      standard: [
        [19.1, 25.0, 38.0],
        [38.1, 50.1, 76.1],
      ],
      digital: [
        [57.2, 75.4, 113.9],
        [114.3, 148.8, 222.8],
      ],
      sign: [
        [19.1, 25.0, 38.0],
        [38.1, 50.1, 76.1],
        [76.3, 100.4, 150.2],
      ],
    },
    majored: {
      standard: [
        [25.0, 38.0],
        [50.1, 76.1],
      ],
      digital: [
        [75.4, 113.9],
        [148.8, 222.8],
      ],
      sign: [
        [25.0, 38.0],
        [50.1, 76.1],
        [100.4, 150.2],
      ],
    },
  },
};

const TYPES = ["off", "sign", "ground", "ad", "addigital", "pre", "predigital"] as const;
const LABELS: Record<string, string> = {
  sign: "Enseigne non scellée au sol",
  ground: "Enseigne scellée au sol",
  ad: "Publicité non numérique",
  addigital: "Publicité numérique",
  pre: "Préenseigne non numérique",
  predigital: "Préenseigne numérique",
};

export function makeGroup(extra: Partial<GroupInput> = {}): GroupInput {
  return {
    type: "off",
    area: "0",
    faces: "1",
    posters: "1",
    scope: "yes",
    exempt: "0",
    reduction: "none",
    start: "2026-12-01",
    end: "",
    ...extra,
  };
}

export function emptyProject(): ProjectInput {
  return {
    taxed: "yes",
    population: "80000",
    scheme: "normal",
    signSmall: "zero",
    sign12: "none",
    sign20: "none",
    price: "0",
    groups: [makeGroup(), makeGroup(), makeGroup()],
  };
}

export const PRESET_GARAGE: ProjectInput = {
  ...emptyProject(),
  price: "6670",
  groups: [
    makeGroup({ type: "sign", area: "10", start: "2027-02-10" }),
    makeGroup({ type: "sign", area: "1.5", faces: "2", start: "2027-02-10" }),
    makeGroup({ type: "pre", area: "0.8", faces: "2", start: "2027-02-10" }),
  ],
};

export const PRESET_VARIANTE: ProjectInput = {
  ...emptyProject(),
  price: "6370",
  groups: [
    makeGroup({ type: "sign", area: "9", start: "2027-02-10" }),
    makeGroup({ type: "sign", area: "1.5", faces: "2", start: "2027-02-10" }),
    makeGroup({ type: "pre", area: "0.8", faces: "2", start: "2027-02-10" }),
  ],
};

export const PRESET_NUMERIQUE: ProjectInput = {
  ...emptyProject(),
  population: "250000",
  price: "12520",
  groups: [makeGroup({ type: "addigital", area: "6", start: "2027-07-15" }), makeGroup(), makeGroup()],
};

export const PRESET_DEROULANT: ProjectInput = {
  ...emptyProject(),
  population: "250000",
  price: "",
  groups: [makeGroup({ type: "ad", area: "6", posters: "3" }), makeGroup(), makeGroup()],
};

const PRESETS: Record<PresetId, ProjectInput> = {
  garage: PRESET_GARAGE,
  variante: PRESET_VARIANTE,
  numerique: PRESET_NUMERIQUE,
  deroulant: PRESET_DEROULANT,
};

export function cloneProject(input: ProjectInput): ProjectInput {
  return {
    ...input,
    groups: [{ ...input.groups[0] }, { ...input.groups[1] }, { ...input.groups[2] }],
  };
}

export function preset(id: PresetId | string): ProjectInput {
  if (id in PRESETS) return cloneProject(PRESETS[id as PresetId]);
  return cloneProject(PRESET_GARAGE);
}

export function parseNum(value: unknown, name: string, integer = false): number {
  const s = String(value ?? "")
    .trim()
    .replace(/[\s\u00a0\u202f]/g, "")
    .replace(",", ".");
  if (!/^(?:\d+(?:\.\d+)?)$/.test(s)) throw new Error(name + " : saisissez un nombre positif ou nul.");
  const n = Number(s);
  if (!Number.isFinite(n) || n > 100000000) throw new Error(name + " : valeur trop élevée.");
  if (integer && Math.floor(n) !== n) throw new Error(name + " : saisissez un nombre entier.");
  return n;
}

export function formatCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const a = Math.abs(Math.round(cents));
  const whole = String(Math.floor(a / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return sign + whole + "," + String(a % 100).padStart(2, "0") + " €";
}

export function fr(n: number): string {
  return String(Math.round(n * 1000) / 1000).replace(".", ",");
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

export function countMonths(start: string, end: string, name: string): number[] {
  if (!validDate(start)) throw new Error(name + " : indiquez une date de pose valide.");
  if (end !== "" && (!validDate(end) || end < start)) {
    throw new Error(name + " : la date de dépose doit être valide et postérieure ou égale à la date de pose.");
  }
  let first = start;
  if (start > "2027-01-01") {
    let y = Number(start.slice(0, 4));
    let m = Number(start.slice(5, 7));
    if (m === 12) {
      y += 1;
      m = 1;
    } else {
      m += 1;
    }
    first = String(y).padStart(4, "0") + "-" + String(m).padStart(2, "0") + "-01";
  }
  const months: number[] = [];
  for (let i = 1; i <= 12; i++) {
    const day = "2027-" + String(i).padStart(2, "0") + "-01";
    if (first <= day && (end === "" || day < end)) months.push(i);
  }
  return months;
}

function choice(value: string, list: readonly string[], name: string) {
  if (!list.includes(value)) throw new Error(name + " : choix non reconnu.");
  return value;
}

function rateFor(year: "2026" | "2027", scheme: string, bracket: number, category: keyof RateTable, row: number) {
  if (scheme === "normal") return RATES[year].normal[category][row][bracket];
  return RATES[year].majored[category][row][scheme === "m1" ? 0 : 1];
}

function signFactor(p: ProjectInput, total: number, nonGround: number, g: GroupInput) {
  if (total <= 7 && p.signSmall === "zero") return 0;
  if (g.type === "sign" && nonGround <= 12 && p.sign12 !== "none") return p.sign12 === "zero" ? 0 : 0.5;
  if (total > 12 && total <= 20 && p.sign20 === "half") return 0.5;
  return 1;
}

export function isProjectOk(result: ProjectResult): result is ProjectOk {
  return result.error === null;
}

export function computeProject(input: ProjectInput): ProjectResult {
  try {
    const p = input;
    choice(String(p.taxed), ["yes", "no", "unknown"], "Taxe locale");
    if (p.taxed === "unknown") {
      throw new Error("Vérifiez auprès de la collectivité si la taxe est instaurée, puis renseignez ce champ.");
    }
    choice(String(p.scheme), ["normal", "m1", "m2"], "Barème");
    choice(String(p.signSmall), ["zero", "full"], "Enseignes jusqu'à 7 m²");
    choice(String(p.sign12), ["none", "half", "zero"], "Réduction locale des enseignes jusqu'à 12 m²");
    choice(String(p.sign20), ["none", "half"], "Réduction locale des enseignes de plus de 12 à 20 m²");
    const pop = parseNum(p.population, "Population", true);
    const bracket = pop < 50000 ? 0 : pop < 200000 ? 1 : 2;
    if (p.scheme === "m1" && pop >= 50000) {
      throw new Error("Ce barème majoré concerne une commune de moins de 50 000 habitants appartenant à un EPCI de 50 000 habitants ou plus.");
    }
    if (p.scheme === "m2" && !(pop > 50000 && pop < 200000)) {
      throw new Error(
        "Ce barème majoré concerne une commune de plus de 50 000 habitants appartenant à un EPCI de 200 000 habitants ou plus. Vérifiez la délibération locale.",
      );
    }
    const price = p.price === "" ? null : Math.round(parseNum(p.price, "Prix des prestations") * 100);
    const active: {
      g: GroupInput;
      name: string;
      net: number;
      faces: number;
      months: number[];
      isSign: boolean;
      digital: boolean;
    }[] = [];
    const warnings: string[] = [];
    let signs = 0;
    let nonGround = 0;
    let signMonths: number[] | null = null;
    for (let i = 0; i < p.groups.length; i++) {
      const g = p.groups[i];
      const name = "Groupe " + (i + 1);
      choice(String(g.type), TYPES, name);
      if (g.type === "off") continue;
      choice(String(g.scope), ["yes", "no"], name + ", situation");
      choice(String(g.reduction), ["none", "half", "zero"], name + ", réduction locale");
      const area = parseNum(g.area, name + ", surface par face");
      if (area === 0) throw new Error(name + " : indiquez une surface supérieure à zéro ou choisissez un groupe non utilisé.");
      const faces = parseNum(g.faces, name + ", nombre de faces", true);
      const posters = parseNum(g.posters, name + ", nombre d'affiches", true);
      if (faces < 1 || posters < 1) throw new Error(name + " : le nombre de faces et le nombre d'affiches doivent être au moins égaux à 1.");
      const digital = g.type === "addigital" || g.type === "predigital";
      const isSign = g.type === "sign" || g.type === "ground";
      if (digital && posters > 1) warnings.push(name + " : le nombre d'affiches ne multiplie pas la surface d'un support numérique.");
      const gross = area * (digital ? 1 : posters);
      const exempt = parseNum(g.exempt, name + ", surface exonérée");
      if (exempt > gross) throw new Error(name + " : la surface exonérée dépasse la surface d'une face.");
      if (isSign && g.reduction !== "none") {
        throw new Error(name + " : pour les enseignes, utilisez les réglages locaux communs à l'ensemble des enseignes.");
      }
      const months = countMonths(g.start, g.end, name);
      const net = g.scope === "yes" ? gross - exempt : 0;
      if (isSign && net > 0) {
        signs += net * faces;
        if (g.type === "sign") nonGround += net * faces;
        if (signMonths !== null && signMonths.join(",") !== months.join(",")) {
          throw new Error(
            "Les enseignes d'un même ensemble ont des mois taxables différents. Cet outil ne répartit pas un ensemble d'enseignes qui change en cours d'année : vérifiez ce cas auprès de la collectivité.",
          );
        }
        signMonths = months;
      }
      active.push({ g, name, net, faces, months, isSign, digital });
    }
    if (active.length === 0) throw new Error("Renseignez au moins un groupe de supports.");
    const lines: LineOk[] = [];
    let total = 0;
    let annualTotal = 0;
    let previousTotal = 0;
    for (const a of active) {
      const g = a.g;
      const surface = a.net * a.faces;
      const basis = a.isSign ? signs : a.net;
      let category: keyof RateTable;
      let row: number;
      if (a.isSign) {
        category = "sign";
        row = basis <= 12 ? 0 : basis <= 50 ? 1 : 2;
      } else {
        category = a.digital ? "digital" : "standard";
        row = basis <= 50 ? 0 : 1;
      }
      let factor = a.isSign ? signFactor(p, signs, nonGround, g) : g.reduction === "zero" ? 0 : g.reduction === "half" ? 0.5 : 1;
      let rate = rateFor("2027", String(p.scheme), bracket, category, row);
      let oldRate = rateFor("2026", String(p.scheme), bracket, category, row);
      if (p.taxed === "no" || surface === 0) {
        rate = 0;
        oldRate = 0;
        factor = 1;
      }
      const annual = Math.round(surface * rate * factor * 100 + 1e-8);
      const due = Math.round(surface * rate * factor * 100 * (a.months.length / 12) + 1e-8);
      const previous = Math.round(surface * oldRate * factor * 100 * (a.months.length / 12) + 1e-8);
      let note = LABELS[g.type] ?? String(g.type);
      if (g.scope === "no") note += ". Hors taxe : support mobile, intérieur ou non visible d'une voie ouverte à la circulation publique";
      else if (surface === 0) note += ". Support entièrement exonéré";
      else if (p.taxed === "no") note += ". Taxe non instaurée";
      else if (factor === 0) note += ". Tarif nul";
      else if (factor === 0.5) note += ". Tarif réduit de moitié";
      lines.push({
        name: a.name,
        note,
        surface,
        rate: rate * factor,
        months: a.months.length,
        annual,
        due,
        previous,
        start: g.start,
        end: g.end,
      });
      total += due;
      annualTotal += annual;
      previousTotal += previous;
    }
    if (signs > 0) {
      warnings.push(
        "Les enseignes saisies sont regroupées : elles doivent se trouver sur le même immeuble, dépendances comprises, et concerner la même activité.",
      );
    }
    let quote: QuoteOk | null = null;
    if (price !== null) {
      const vat = Math.round(price * 20 / 100);
      quote = { ht: price, vat, ttc: price + vat };
    }
    const detail = lines
      .map((l) => {
        const pose = formatDateFr(l.start);
        const depose = l.end ? ", déposé le " + formatDateFr(l.end) : "";
        return (
          l.name +
          " (" +
          l.note +
          "), posé le " +
          pose +
          depose +
          " : " +
          fr(l.surface) +
          " m², " +
          fr(l.rate) +
          " € par m², " +
          l.months +
          " mois sur 12, " +
          formatCents(l.due) +
          "."
        );
      })
      .join("\n");
    const texts: [string, string] = [
      detail + "\nEstimation de la taxe pour 2027 : " + formatCents(total) + ".",
      (quote
        ? "Prestations : " + formatCents(quote.ht) + " HT, TVA 20 % : " + formatCents(quote.vat) + ", soit " + formatCents(quote.ttc) + " TTC.\n"
        : "") +
        "La taxe sur la publicité extérieure est indiquée à titre d'estimation (" +
        formatCents(total) +
        " pour 2027) et n'est pas comprise dans le prix des prestations.",
    ];
    const summary =
      p.taxed === "no"
        ? "La collectivité n'a pas instauré la taxe : l'estimation pour 2027 est de " + formatCents(total) + "."
        : "Estimation de la taxe pour 2027 : " + formatCents(total) + ", sur " + lines.length + (lines.length > 1 ? " groupes." : " groupe.");
    return {
      error: null,
      lines,
      total,
      annual: annualTotal,
      previous: previousTotal,
      diff: total - previousTotal,
      signs,
      quote,
      warnings,
      texts,
      summary,
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Corrigez les données pour obtenir une estimation." };
  }
}

export function makeTexts(result: ProjectResult): [string, string] {
  if (!isProjectOk(result)) return ["Corrigez les données pour obtenir un texte.", "Corrigez les données pour obtenir un texte."];
  return result.texts;
}
