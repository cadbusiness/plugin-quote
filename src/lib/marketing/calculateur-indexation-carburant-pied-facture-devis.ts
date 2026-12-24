export const SLUG = "calculateur-indexation-carburant-pied-facture-devis";

export const TAUX_TVA_OPTS = {
  "20": "20 % (taux normal transport intérieur)",
  "10": "10 % (accessoire à une vente à 10 %)",
  "5.5": "5,5 % (accessoire à une vente à 5,5 %)",
  "0": "0 % (transport exonéré export / hors UE)",
} as const;

export const STATUS_OPTS = {
  transporteur: "Transporteur public / Commissionnaire",
  vendeur: "Vendeur / Négoce (compte propre ou port refacturé)",
} as const;

export const DEFAULTS = {
  status: "transporteur",
  prixHt: "1850",
  partCarb: "24",
  indiceRef: "150",
  indiceReal: "168.75",
  tauxTva: "20",
  annNb: "20",
  annPrix: "2400",
  annPart: "25",
  annVar: "10",
} as const;

export type FuelStatus = keyof typeof STATUS_OPTS;

export type SingleTransportInput = {
  prixHt: number | string;
  partCarb: number | string;
  indiceRef: number | string;
  indiceReal: number | string;
  tauxTva: number | string;
};

export type AnnualProjectionInput = {
  nbLivraisons: number | string;
  prixMoyenHt: number | string;
  partCarb: number | string;
  variationPct: number | string;
  tauxTva?: number | string;
};

export type SingleTransportOk = {
  error: null;
  prixHt: number;
  partCarb: number;
  indiceRef: number;
  indiceReal: number;
  tauxTva: number;
  variationPct: number;
  coeffPct: number;
  surchargeHt: number;
  nouveauHt: number;
  tva: number;
  totalTtc: number;
  partZeroAlert: boolean;
};

export type AnnualProjectionOk = {
  error: null;
  nbLivraisons: number;
  prixMoyenHt: number;
  partCarb: number;
  variationPct: number;
  coeffPct: number;
  budgetInitialHt: number;
  ecartParCourseHt: number;
  nouveauPrixCourseHt: number;
  impactAnnuelHt: number;
  totalAnnuelHt: number;
  tvaAnnuelle: number;
  totalAnnuelTtc: number;
};

export type CalcError = { error: string };

export function isSingleOk(result: SingleTransportOk | CalcError): result is SingleTransportOk {
  return result.error === null;
}

export function isAnnualOk(result: AnnualProjectionOk | CalcError): result is AnnualProjectionOk {
  return result.error === null;
}

export function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatNumberFr(n: number) {
  const neg = n < 0;
  const abs = Math.abs(n);
  const fixed = abs.toFixed(2);
  const parts = fixed.split(".");
  const intPart = (parts[0] ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (neg ? "-" : "") + intPart + "," + (parts[1] ?? "00");
}

export function formatEuro(n: number, signed = false) {
  const r = round2(n);
  const prefix = signed && r > 0 ? "+" : "";
  return prefix + formatNumberFr(r) + " €";
}

export function formatPct(n: number, signed = false) {
  const r = round2(n);
  const prefix = signed && r > 0 ? "+" : "";
  return prefix + formatNumberFr(r) + " %";
}

export const fmtEur = formatEuro;
export const fmtPct = formatPct;

export function fmtPlain(n: number) {
  const r = round2(n);
  if (Number.isInteger(r)) return String(r);
  return String(r).replace(".", ",");
}

function clauseNumber(value: unknown, fallback: number) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function computeSingleTransport(input: SingleTransportInput): SingleTransportOk | CalcError {
  const prixHt = Number(input.prixHt);
  const partCarb = Number(input.partCarb);
  const indiceRef = Number(input.indiceRef);
  const indiceReal = Number(input.indiceReal);
  const tauxTva = Number(input.tauxTva);

  if (!Number.isFinite(prixHt) || prixHt < 0 || !Number.isFinite(partCarb) || partCarb < 0 || partCarb > 100) {
    return { error: "Vérifiez le prix HT (>= 0) et la part carburant (0 à 100 %)." };
  }
  if (!Number.isFinite(indiceRef) || indiceRef <= 0 || !Number.isFinite(indiceReal) || indiceReal <= 0) {
    return { error: "Les indices CNR de référence et de réalisation doivent être strictement supérieurs à 0." };
  }
  if (!Number.isFinite(tauxTva) || tauxTva < 0) {
    return { error: "Le taux de TVA doit être supérieur ou égal à 0." };
  }

  const variationPct = ((indiceReal - indiceRef) / indiceRef) * 100;
  const coeffPct = (partCarb / 100) * variationPct;
  const surchargeHt = round2(prixHt * (coeffPct / 100));
  const nouveauHt = round2(prixHt + surchargeHt);
  const tva = round2(nouveauHt * (tauxTva / 100));
  const totalTtc = round2(nouveauHt + tva);

  return {
    error: null,
    prixHt: round2(prixHt),
    partCarb: round2(partCarb),
    indiceRef: round2(indiceRef),
    indiceReal: round2(indiceReal),
    tauxTva: round2(tauxTva),
    variationPct: round2(variationPct),
    coeffPct: round2(coeffPct),
    surchargeHt,
    nouveauHt,
    tva,
    totalTtc,
    partZeroAlert: partCarb === 0,
  };
}

export function computeAnnualProjection(input: AnnualProjectionInput): AnnualProjectionOk | CalcError {
  const nbLivraisons = Number(input.nbLivraisons);
  const prixMoyenHt = Number(input.prixMoyenHt);
  const partCarb = Number(input.partCarb);
  const variationPct = Number(input.variationPct);
  const tauxTva = Number(input.tauxTva);

  if (!Number.isFinite(nbLivraisons) || nbLivraisons < 1 || !Number.isFinite(prixMoyenHt) || prixMoyenHt < 0) {
    return { error: "Vérifiez le nombre de livraisons (>= 1) et le prix moyen HT." };
  }
  if (!Number.isFinite(partCarb) || partCarb < 0 || partCarb > 100 || !Number.isFinite(variationPct)) {
    return { error: "Vérifiez la part carburant (0 à 100 %) et la variation d'indice." };
  }

  const budgetInitialHt = round2(nbLivraisons * prixMoyenHt);
  const coeffPct = (partCarb / 100) * variationPct;
  const ecartParCourseHt = round2(prixMoyenHt * (coeffPct / 100));
  const nouveauPrixCourseHt = round2(prixMoyenHt + ecartParCourseHt);
  const impactAnnuelHt = round2(ecartParCourseHt * nbLivraisons);
  const totalAnnuelHt = round2(budgetInitialHt + impactAnnuelHt);
  const tvaAnnuelle = round2(totalAnnuelHt * ((Number.isFinite(tauxTva) ? tauxTva : 20) / 100));
  const totalAnnuelTtc = round2(totalAnnuelHt + tvaAnnuelle);

  return {
    error: null,
    nbLivraisons: Math.round(nbLivraisons),
    prixMoyenHt: round2(prixMoyenHt),
    partCarb: round2(partCarb),
    variationPct: round2(variationPct),
    coeffPct: round2(coeffPct),
    budgetInitialHt,
    ecartParCourseHt,
    nouveauPrixCourseHt,
    impactAnnuelHt,
    totalAnnuelHt,
    tvaAnnuelle,
    totalAnnuelTtc,
  };
}

export function generateClauses(params: { partCarb?: number | string; indiceRef?: number | string; annPart?: number | string }) {
  const part = formatNumberFr(clauseNumber(params.partCarb, 24));
  const iRef = formatNumberFr(clauseNumber(params.indiceRef, 150));
  const partAnn = formatNumberFr(clauseNumber(params.annPart, 25));

  const transporteur =
    "Clause d'indexation carburant (Code des transports, art. L. 3222-1 et L. 3222-2)\n" +
    "Conformément aux articles L. 3222-1 et L. 3222-2 du Code des transports (et L. 1432-11 en cas de commission de transport), le prix du transport initialement convenu est révisé de plein droit, à la hausse comme à la baisse, entre la date du présent devis accepté et la date de réalisation du transport. " +
    "Part carburant retenue : " +
    part +
    " %. Indice de référence CNR gazole professionnel : " +
    iRef +
    ". " +
    "Le montant résultant de cette révision apparaît sur une ligne distincte en pied de facture et est soumis à la TVA au même taux que la prestation de transport principale.";

  const vendeur =
    "Clause d'indexation des frais de port (régime contractuel, Code civil art. 1103)\n" +
    "Les frais de port indiqués au présent devis sont établis sur la base d'une part carburant de " +
    part +
    " % et d'un indice CNR gazole professionnel de référence fixé à " +
    iRef +
    ". " +
    "En cas de variation de cet indice entre la date d'acceptation du devis et la date d'expédition effective, les frais de port sont ajustés à la hausse comme à la baisse selon la formule : Ajustement HT = Frais de port HT x Part carburant (%) x ((Indice expédition - Indice référence) / Indice référence). " +
    "Cet ajustement figure sur une ligne dédiée de la facture et suit le taux de TVA des marchandises livrées.";

  const annuel =
    "Révision mensuelle de la surcharge carburant (contrat cadre annuel)\n" +
    "Pour l'ensemble des livraisons exécutées dans le cadre du présent accord annuel, le tarif de transport HT fait l'objet d'une révision mensuelle automatique, à la hausse comme à la baisse, sur la base d'une part carburant de " +
    partAnn +
    " % et d'un indice CNR gazole professionnel de référence de " +
    iRef +
    ". " +
    "Chaque mois M, l'indice appliqué est le dernier indice mensuel publié par le CNR au titre du mois M-1. La surcharge ou déduction carburant apparaît sur une ligne séparée en pied de facture, hors remise commerciale, et entre dans la base HT soumise à la TVA.";

  return { transporteur, vendeur, annuel };
}

export function statusAlert(status: string) {
  if (status === "vendeur") {
    return {
      tone: "warn" as const,
      text: "Régime contractuel (Code civil, art. 1103 et 1104) : le Code des transports ne s'applique pas à une vente de marchandises livrée en compte propre ou avec refacturation de port. Vous devez impérativement faire accepter une clause d'indexation sur le devis avant l'expédition.",
    };
  }
  return {
    tone: "ok" as const,
    text: "Régime légal d'ordre public (Code des transports, art. L. 3222-1, L. 3222-2 et L. 1432-11) : la révision carburant joue de plein droit à la hausse comme à la baisse et doit apparaître sur une ligne distincte en pied de facture. Impossible d'y renoncer par contrat.",
  };
}

export function partZeroAlertText(status: string) {
  return status === "vendeur"
    ? "Attention : part carburant à 0 %. Aucune indexation des frais de port ne sera calculée tant qu'une part carburant n'est pas définie dans votre clause devis."
    : "Attention : part carburant à 0 %. En transport public routier, si le devis omet la part carburant, l'article L. 3222-2 du Code des transports applique par défaut la part issue des indices synthétiques du CNR.";
}

export function surchargeSens(surchargeHt: number) {
  if (surchargeHt < 0) return "Déduction carburant (baisse)";
  if (surchargeHt > 0) return "Surcharge carburant (hausse)";
  return "Aucune variation";
}

export type FuelForm = {
  status: string;
  prixHt: string;
  partCarb: string;
  indiceRef: string;
  indiceReal: string;
  tauxTva: string;
  annNb: string;
  annPrix: string;
  annPart: string;
  annVar: string;
};

export function compute(values: Partial<FuelForm> = {}) {
  const status = values.status === "vendeur" ? "vendeur" : "transporteur";
  const prixHt = values.prixHt ?? DEFAULTS.prixHt;
  const partCarb = values.partCarb ?? DEFAULTS.partCarb;
  const indiceRef = values.indiceRef ?? DEFAULTS.indiceRef;
  const indiceReal = values.indiceReal ?? DEFAULTS.indiceReal;
  const tauxTva = values.tauxTva ?? DEFAULTS.tauxTva;
  const annNb = values.annNb ?? DEFAULTS.annNb;
  const annPrix = values.annPrix ?? DEFAULTS.annPrix;
  const annPart = values.annPart ?? DEFAULTS.annPart;
  const annVar = values.annVar ?? DEFAULTS.annVar;

  const single = computeSingleTransport({ prixHt, partCarb, indiceRef, indiceReal, tauxTva });
  const annual = computeAnnualProjection({
    nbLivraisons: annNb,
    prixMoyenHt: annPrix,
    partCarb: annPart,
    variationPct: annVar,
    tauxTva,
  });

  const lowIndice = Number.isFinite(Number(indiceRef)) ? round2(Number(indiceRef) * 0.92) : 0;
  const baisse = computeSingleTransport({
    prixHt,
    partCarb,
    indiceRef,
    indiceReal: lowIndice,
    tauxTva,
  });

  const clauses = generateClauses({
    partCarb: Number.isFinite(Number(partCarb)) ? Number(partCarb) : 24,
    indiceRef: Number.isFinite(Number(indiceRef)) ? Number(indiceRef) : 150,
    annPart: Number.isFinite(Number(annPart)) ? Number(annPart) : 25,
  });

  const tvaLabel = fmtPlain(Number.isFinite(Number(tauxTva)) ? Number(tauxTva) : 20);

  return {
    status,
    statusAlert: statusAlert(status),
    single,
    annual,
    baisse,
    clauses,
    tvaLabel,
    partAlert: single.error === null && single.partZeroAlert ? partZeroAlertText(status) : null,
    sens: single.error === null ? surchargeSens(single.surchargeHt) : null,
  };
}
