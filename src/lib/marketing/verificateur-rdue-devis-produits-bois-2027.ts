export const SLUG = "verificateur-rdue-devis-produits-bois-2027";

export const PRODUCTS = {
  none: "Ligne non utilisée",
  wood: "Bois scié, panneaux, menuiserie ou meubles déjà couverts par le RBUE",
  palletSale: "Palettes ou caisses vendues comme marchandises (RBUE)",
  other: "Autre produit concerné, hors ancien RBUE",
  added: "Produit ajouté par le règlement délégué de 2026",
  packing: "Emballage utilisé exclusivement avec un autre produit",
  out: "Produit hors annexe I ou prestation de service",
  unknown: "Classement à vérifier",
} as const;

export const STATES = {
  normal: "Produit neuf, aucune exclusion",
  used: "Produit usagé ou d'occasion exclu par l'annexe I",
  sample: "Échantillon répondant aux conditions d'exclusion",
  bamboo: "Produit entièrement en bambou ou en rotin",
  old: "Bois produit avant le 29 juin 2023",
  unknown: "État du produit à vérifier",
} as const;

export const ROLES = {
  operator: "Opérateur : première mise sur le marché ou importation",
  primary: "Micro ou petit opérateur primaire",
  downstream: "Opérateur en aval : achat dans l'Union et transformation",
  trader: "Commerçant : revente d'un produit acheté dans l'Union",
  unknown: "Rôle à vérifier",
} as const;

export const SIZES = {
  large: "Grande entreprise, hors PME",
  mediumOnly: "Moyenne entreprise (PME)",
  small: "Micro ou petite entreprise établie comme telle au 31 décembre 2024",
  smallNew: "Micro ou petite entreprise ne remplissant pas cette condition",
  unknown: "Taille à vérifier",
} as const;

export const INFO_OPTS = {
  yes: "Oui",
  no: "Non, ou pas encore",
} as const;

export const VAT_OPTS = {
  "0": "0 %",
  "5.5": "5,5 %",
  "10": "10 %",
  "20": "20 %",
} as const;

export type ProductId = keyof typeof PRODUCTS;
export type StateId = keyof typeof STATES;
export type RoleId = keyof typeof ROLES;
export type SizeId = keyof typeof SIZES;
export type InfoId = keyof typeof INFO_OPTS;
export type VatId = keyof typeof VAT_OPTS;
export type Level = "ok" | "warn" | "neg" | "off";

export type LineInput = {
  product: ProductId | string;
  state: StateId | string;
  role: RoleId | string;
  info: InfoId | string;
};

export type CostInput = {
  qty: string;
  price: string;
  alt: string;
  delivery: string;
  hours: string;
  rate: string;
  vat: VatId | string;
};

export type QuoteInput = {
  date: string;
  size: SizeId | string;
  lines: [LineInput, LineInput, LineInput];
  cost: CostInput;
};

export type LineOk = {
  active: boolean;
  level: Level;
  status: string;
  details: string[];
  start: string;
  keep: string;
  role: string;
};

export type CostOk = {
  error: null;
  trace: number;
  delivery: number;
  main: { goods: number; ht: number; tax: number; ttc: number };
  alt: { goods: number; ht: number; tax: number; ttc: number };
};

export type QuoteOk = {
  error: null;
  lines: [LineOk, LineOk, LineOk];
  active: number;
  alerts: number;
  level: Level;
  summary: string;
  cost: CostOk;
  texts: [string, string, string];
};

export type QuoteErr = { error: string };
export type QuoteResult = QuoteOk | QuoteErr;
export type CostResult = CostOk | { error: string };
export type AnalysisOk = {
  error: null;
  lines: [LineOk, LineOk, LineOk];
  active: number;
  alerts: number;
  level: Level;
  summary: string;
};
export type AnalysisResult = AnalysisOk | { error: string };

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

function own<T extends object>(obj: T, key: string): key is Extract<keyof T, string> {
  return typeof key === "string" && Object.prototype.hasOwnProperty.call(obj, key);
}

export function validDate(value: string): boolean {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    year >= 2020 &&
    year <= 2100 &&
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function formatDateFr(iso: string): string {
  if (!validDate(iso)) return "";
  const [year, month, day] = iso.split("-").map(Number);
  const dayLabel = day === 1 ? "1er" : String(day);
  return `${dayLabel} ${MONTHS[month - 1]} ${year}`;
}

export function addYears(iso: string, years: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const nextYear = year + years;
  const last = new Date(Date.UTC(nextYear, month, 0)).getUTCDate();
  const nextDay = Math.min(day, last);
  return `${nextYear}-${String(month).padStart(2, "0")}-${String(nextDay).padStart(2, "0")}`;
}

export function parseNum(value: string): number {
  if (typeof value !== "string") return NaN;
  const trimmed = value.trim().replace(/[\s\u00a0\u202f]/g, "");
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(trimmed)) return NaN;
  const parsed = Number(trimmed.replace(",", "."));
  return parsed <= 10000000 ? parsed : NaN;
}

export function formatCents(cents: number): string {
  const abs = Math.abs(Math.round(cents));
  const sign = cents < 0 ? "-" : "";
  const euros = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return sign + euros + "," + String(abs % 100).padStart(2, "0") + " €";
}

export function makeLine(
  product: ProductId | string,
  role: RoleId | string = "unknown",
  state: StateId | string = "normal",
  info: InfoId | string = "yes",
): LineInput {
  return { product, role, state, info };
}

function emptyLine(): LineOk {
  return { active: false, level: "off", status: "Ligne non utilisée", details: [], start: "", keep: "", role: "" };
}

export function analyseLine(line: LineInput, date: string, size: string): LineOk | { error: string } {
  if (!line || !own(PRODUCTS, line.product)) return { error: "Choisissez un type de produit." };
  if (line.product === "none") return emptyLine();
  if (!own(STATES, line.state)) return { error: "Choisissez l'état du produit." };
  if (!own(ROLES, line.role)) return { error: "Choisissez votre rôle." };
  if (!own(INFO_OPTS, line.info)) return { error: "Indiquez si les informations nécessaires sont disponibles." };

  const result: LineOk = { active: true, level: "ok", status: "", details: [], start: "", keep: "", role: "" };

  if (line.product === "out") {
    result.status = "Hors du champ du RDUE";
    result.details.push("Cette ligne est indiquée comme un produit hors annexe I ou comme une prestation.");
    return result;
  }
  if (line.product === "packing") {
    result.status = "Emballage exclu";
    result.details.push(
      "Vérifiez que cet emballage accompagne un autre produit et sert exclusivement à le soutenir, le protéger ou le porter. Le produit transporté reste à examiner séparément.",
    );
    return result;
  }
  if (line.product === "unknown" || line.state === "unknown") {
    result.level = "warn";
    result.status = "Classement à vérifier";
    result.details.push("Identifiez le code douanier et comparez le produit à l'annexe I dans sa version actuelle avant d'envoyer le devis.");
    return result;
  }

  const wood = line.product === "wood" || line.product === "palletSale";
  if (line.state === "used" || line.state === "sample") {
    result.status = line.state === "used" ? "Produit d'occasion : exclusion indiquée" : "Échantillon : exclusion indiquée";
    result.details.push("Conservez dans le dossier les éléments qui justifient cette exclusion et vérifiez l'entrée du produit dans l'annexe I.");
    return result;
  }
  if (line.state === "bamboo" || line.state === "old") {
    if (!wood) {
      result.level = "warn";
      result.status = "Situation à vérifier";
      result.details.push(
        "Cet outil traite le bambou, le rotin et les anciens stocks uniquement pour les catégories de bois proposées. Vérifiez cette ligne séparément.",
      );
      return result;
    }
    if (line.state === "bamboo") {
      result.status = "Bambou ou rotin : hors du champ";
      result.details.push("Le RDUE ne s'applique pas au bambou ni au rotin. Si le produit contient aussi du bois, examinez-le de nouveau.");
      return result;
    }
    if (date < "2026-12-30") {
      result.level = "warn";
      result.status = "Avant le 30 décembre 2026";
      result.details.push("Vérifiez les obligations de l'ancien règlement sur le bois pour cette date.");
      return result;
    }
    if (date < "2029-12-31") {
      result.level = "warn";
      result.status = "Ancien règlement sur le bois";
      result.details.push(
        "Le règlement (UE) n° 995/2010 continue de s'appliquer à ce bois jusqu'au 31 décembre 2029. Conservez la preuve de sa date de production.",
      );
      return result;
    }
    result.level = "warn";
    result.status = "Bois ancien : article 3 du RDUE";
    result.start = "2029-12-31";
    result.details.push(
      "À partir du 31 décembre 2029, ce bois mis sur le marché doit être conforme à l'article 3 du RDUE. Vérifiez le dossier avant la vente.",
    );
    return result;
  }

  if (line.role === "unknown" || size === "unknown") {
    result.level = "warn";
    result.status = "Rôle ou taille à vérifier";
    result.details.push("Déterminez où le produit entre sur le marché de l'Union et quelle est la taille de votre entreprise selon les seuils européens.");
    return result;
  }

  const eutr = wood;
  let deferred = false;
  result.start = "2026-12-30";
  result.role = line.role;
  if (line.product === "added") {
    result.start = "2027-12-30";
  } else if (size === "small" && !eutr) {
    result.start = "2027-06-30";
    deferred = true;
  }

  const upstream = line.role === "operator" || line.role === "primary";
  if (line.role === "primary" && size !== "small" && size !== "smallNew") {
    result.level = "warn";
    result.status = "Rôle incompatible avec la taille indiquée";
    result.details.push(
      "Le statut de micro ou petit opérateur primaire concerne des personnes physiques ou des micro et petites entreprises, établies dans un pays à faible risque, qui vendent leurs propres produits. Vérifiez cette ligne.",
    );
    result.role = "";
    result.start = "";
    return result;
  }

  if (upstream) {
    result.details.push(
      line.role === "primary"
        ? "Déposez une déclaration simplifiée ou une déclaration de diligence raisonnée dans TRACES avant la vente, puis transmettez sa référence."
        : "Recueillez les données d'origine, effectuez la diligence raisonnée et déposez une déclaration dans TRACES avant la mise sur le marché ou l'exportation.",
    );
    result.details.push("Transmettez au premier client de la chaîne le numéro de déclaration ou l'identifiant de la déclaration simplifiée.");
  } else {
    result.details.push(
      "Conservez les coordonnées de vos fournisseurs et de vos clients professionnels de la chaîne. Gardez aussi le numéro de déclaration si votre fournisseur est l'opérateur initial.",
    );
    if (size === "large") result.details.push("Votre entreprise n'est pas une PME : enregistrez-vous dans TRACES avant de vendre ou d'exporter.");
  }
  result.keep = addYears(date, 5);

  if (date < result.start) {
    result.level = "warn";
    result.status = "Avant la date d'application";
    result.details.push(
      "Pour cette ligne, la date d'application retenue est le " + formatDateFr(result.start) + ". Si la date de vente change, refaites la vérification.",
    );
  } else if (line.info === "no") {
    result.level = "neg";
    result.status = "Informations manquantes";
    result.details.push("Obtenez les informations nécessaires avant de mettre le produit sur le marché, de le mettre à disposition ou de l'exporter.");
  } else {
    result.status = "RDUE applicable : informations signalées comme disponibles";
    result.details.push("La présence des informations ne remplace pas leur vérification.");
  }
  if (deferred && !upstream) {
    result.level = result.level === "ok" ? "warn" : result.level;
    result.details.push(
      "L'article 38, paragraphe 3, mentionne les opérateurs pour le délai du 30 juin 2027. Faites confirmer l'application de ce délai à votre rôle en aval.",
    );
  }
  if (size === "small" && eutr) {
    result.details.push("Ce produit était déjà couvert par le RBUE : le délai du 30 juin 2027 ne s'applique pas.");
  }
  return result;
}

export function analyseQuote(input: Pick<QuoteInput, "date" | "size" | "lines">): AnalysisResult {
  if (!input || !validDate(input.date)) return { error: "Indiquez une date de vente ou d'exportation valide, entre 2020 et 2100." };
  if (!own(SIZES, input.size)) return { error: "Choisissez la taille de votre entreprise." };
  if (!Array.isArray(input.lines) || input.lines.length !== 3) return { error: "Le devis doit comporter trois lignes de saisie." };
  const lines: LineOk[] = [];
  for (let i = 0; i < 3; i++) {
    const analysed = analyseLine(input.lines[i], input.date, input.size);
    if ("error" in analysed) return { error: "Ligne " + (i + 1) + " : " + analysed.error };
    lines.push(analysed);
  }
  const active = lines.filter((line) => line.active);
  if (!active.length) return { error: "Utilisez au moins une ligne du devis." };
  const alerts = active.filter((line) => line.level === "warn" || line.level === "neg").length;
  const level: Level = active.some((line) => line.level === "neg") ? "neg" : alerts ? "warn" : "ok";
  const summary =
    active.length +
    (active.length > 1 ? " lignes examinées" : " ligne examinée") +
    ", " +
    (alerts ? alerts + " à compléter ou à vérifier." : "aucun point bloquant signalé.");
  return { error: null, lines: [lines[0], lines[1], lines[2]], active: active.length, alerts, level, summary };
}

export function computeCost(cost: CostInput): CostResult {
  const labels: Record<keyof Omit<CostInput, "vat">, string> = {
    qty: "la quantité",
    price: "le prix unitaire",
    alt: "le prix unitaire de la variante",
    delivery: "la livraison",
    hours: "le temps de traçabilité",
    rate: "le taux horaire",
  };
  const values: Record<string, number> = {};
  for (const key of Object.keys(labels) as (keyof typeof labels)[]) {
    values[key] = parseNum(cost[key]);
    if (Number.isNaN(values[key])) {
      return { error: "Vérifiez " + labels[key] + " : indiquez un nombre positif ou nul, avec deux décimales au maximum." };
    }
  }
  if (!Number.isInteger(values.qty) || values.qty < 1 || values.qty > 1000000) {
    return { error: "La quantité doit être un nombre entier compris entre 1 et 1 000 000." };
  }
  if (!own(VAT_OPTS, cost.vat)) return { error: "Choisissez un taux de TVA." };
  const trace = Math.round(values.hours * values.rate * 100);
  const delivery = Math.round(values.delivery * 100);
  function one(price: number) {
    const goods = Math.round(values.qty * price * 100);
    const ht = goods + delivery + trace;
    const tax = Math.round((ht * Number(cost.vat)) / 100);
    return { goods, ht, tax, ttc: ht + tax };
  }
  return { error: null, trace, delivery, main: one(values.price), alt: one(values.alt) };
}

function keepHint(line: LineOk): string | null {
  if (!line.keep || line.status === "Avant la date d'application") return null;
  if (line.role === "operator" || line.role === "primary") {
    return (
      "Repère de conservation : cinq ans. Le registre des déclarations se conserve cinq ans à compter de la présentation de chaque déclaration ; les informations de l'article 9, cinq ans à compter de la mise sur le marché ou de l'exportation, soit jusqu'au " +
      formatDateFr(line.keep) +
      " pour la date saisie."
    );
  }
  return "Informations à conserver au moins jusqu'au " + formatDateFr(line.keep) + ".";
}

export function lineDetails(line: LineOk): string[] {
  const details = line.details.slice();
  const hint = keepHint(line);
  if (hint) details.push(hint);
  return details;
}

export function isAnalysisOk(result: AnalysisResult): result is AnalysisOk {
  return result.error === null;
}

export function isCostOk(result: CostResult): result is CostOk {
  return result.error === null;
}

export function makeTexts(
  analysis: AnalysisResult,
  cost: CostResult,
  input: Pick<QuoteInput, "date" | "lines">,
): [string, string, string] {
  const texts: [string, string, string] = ["", "", ""];
  if (!isAnalysisOk(analysis)) {
    texts[0] = "Corrigez les données du devis pour obtenir un texte.";
    texts[1] = texts[0];
  } else {
    const client = ["Informations prévues pour la vente ou l'exportation du " + formatDateFr(input.date) + " :"];
    const supplier = ["Bonjour,", "Pour notre commande prévue, pourriez-vous nous confirmer les informations suivantes ?"];
    analysis.lines.forEach((line, index) => {
      const label = "Ligne " + (index + 1) + " (" + PRODUCTS[input.lines[index].product as ProductId] + ")";
      if (!line.active) return;
      client.push(label + " : " + line.status + ".");
      if (line.role) {
        if (line.role === "operator" || line.role === "primary") {
          client.push("La référence de la déclaration vous sera transmise avec les documents de livraison.");
          supplier.push(
            label +
              " : merci de nous transmettre la description des produits, les essences pour le bois, le pays de production, la géolocalisation des parcelles, la période de production et les éléments attestant de la légalité.",
          );
        } else {
          client.push("Les informations de traçabilité prévues pour notre activité seront conservées dans le dossier de commande.");
          supplier.push(
            label +
              " : merci de nous transmettre vos coordonnées complètes et, si vous êtes l'opérateur initial, la référence de la déclaration correspondante.",
          );
        }
      }
    });
    client.push(
      "Le prix est établi pour les essences et les fournisseurs prévus dans ce devis. Tout changement d'essence ou de fournisseur sera soumis au client avant la fabrication.",
    );
    supplier.push("Merci de votre retour.");
    texts[0] = client.join("\n");
    texts[1] =
      supplier.length > 3
        ? supplier.join("\n")
        : "Aucune ligne ne nécessite pour le moment une demande d'informations au fournisseur au titre du RDUE.";
  }
  if (!isCostOk(cost)) {
    texts[2] = "Corrigez les montants pour obtenir un texte.";
  } else {
    texts[2] =
      "Chiffrage indicatif\nProduits : " +
      formatCents(cost.main.goods) +
      " HT\nLivraison : " +
      formatCents(cost.delivery) +
      " HT\nPréparation de la traçabilité : " +
      formatCents(cost.trace) +
      " HT\nTotal : " +
      formatCents(cost.main.ht) +
      " HT, TVA " +
      formatCents(cost.main.tax) +
      ", soit " +
      formatCents(cost.main.ttc) +
      " TTC.\nVariante : " +
      formatCents(cost.alt.ht) +
      " HT, soit " +
      formatCents(cost.alt.ttc) +
      " TTC.";
  }
  return texts;
}

export function computeQuote(input: QuoteInput): QuoteResult {
  const analysis = analyseQuote(input);
  const cost = computeCost(input.cost);
  if (!isAnalysisOk(analysis)) return { error: analysis.error };
  if (!isCostOk(cost)) return { error: cost.error };
  return {
    error: null,
    lines: analysis.lines,
    active: analysis.active,
    alerts: analysis.alerts,
    level: analysis.level,
    summary: analysis.summary,
    cost,
    texts: makeTexts(analysis, cost, input),
  };
}

export function isQuoteOk(result: QuoteResult): result is QuoteOk {
  return result.error === null;
}

export const PRESET_IMPORT: QuoteInput = {
  date: "2027-02-15",
  size: "large",
  lines: [makeLine("wood", "operator"), makeLine("packing"), makeLine("out")],
  cost: { qty: "40", price: "420", alt: "420", delivery: "1200", hours: "6", rate: "45", vat: "20" },
};

export const PRESET_MENUISIER: QuoteInput = {
  date: "2027-03-10",
  size: "small",
  lines: [makeLine("wood", "downstream"), makeLine("none"), makeLine("none")],
  cost: { qty: "18", price: "650", alt: "690", delivery: "450", hours: "2", rate: "45", vat: "20" },
};

export const PRESET_PALETTES: QuoteInput = {
  date: "2027-01-18",
  size: "small",
  lines: [makeLine("palletSale", "operator", "normal", "no"), makeLine("packing"), makeLine("wood", "trader", "used")],
  cost: { qty: "100", price: "18", alt: "16", delivery: "150", hours: "3", rate: "45", vat: "20" },
};

export const PRESET_CAFE: QuoteInput = {
  date: "2027-03-01",
  size: "small",
  lines: [makeLine("other", "operator"), makeLine("added", "operator"), makeLine("none")],
  cost: { qty: "50", price: "24", alt: "26", delivery: "80", hours: "2", rate: "45", vat: "5.5" },
};

export const PRESET_FORET: QuoteInput = {
  date: "2027-04-12",
  size: "small",
  lines: [makeLine("wood", "primary"), makeLine("wood", "operator", "old"), makeLine("wood", "trader", "bamboo")],
  cost: { qty: "10", price: "180,50", alt: "200", delivery: "100", hours: "1", rate: "40", vat: "10" },
};

export const PRESET_INCOMPLET: QuoteInput = {
  date: "2026-12-30",
  size: "unknown",
  lines: [makeLine("unknown"), makeLine("wood", "trader"), makeLine("none")],
  cost: { qty: "5", price: "300", alt: "320", delivery: "0", hours: "0", rate: "45", vat: "20" },
};

export function cloneQuote(input: QuoteInput): QuoteInput {
  return {
    date: input.date,
    size: input.size,
    lines: [{ ...input.lines[0] }, { ...input.lines[1] }, { ...input.lines[2] }],
    cost: { ...input.cost },
  };
}

export function preset(name: string): QuoteInput {
  if (name === "menuisier") return cloneQuote(PRESET_MENUISIER);
  if (name === "palettes") return cloneQuote(PRESET_PALETTES);
  if (name === "cafe") return cloneQuote(PRESET_CAFE);
  if (name === "foret") return cloneQuote(PRESET_FORET);
  if (name === "incomplet") return cloneQuote(PRESET_INCOMPLET);
  return cloneQuote(PRESET_IMPORT);
}
