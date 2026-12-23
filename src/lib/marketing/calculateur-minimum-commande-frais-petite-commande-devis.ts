export const SLUG = "calculateur-minimum-commande-frais-petite-commande-devis";

export const TAUX_TVA_OPTS = {
  "20": "20 % (taux normal)",
  "10": "10 % (taux intermédiaire)",
  "5.5": "5,5 % (taux réduit)",
  "0": "0 % (exonéré / export)",
} as const;

export const CLAUSE_VARIANT_OPTS = {
  forfait: "Forfait fixe",
  degressif: "Complément dégressif",
  moq: "MOQ ferme",
} as const;

export const LABEL_SETS = {
  tauxTva: TAUX_TVA_OPTS,
  clauseVariant: CLAUSE_VARIANT_OPTS,
};

export const NUM_IDS = [
  "coutSaisie",
  "coutPrep",
  "coutFactu",
  "coutAdmin",
  "tauxMarge",
  "commandeHt",
  "seuilMoq",
  "forfaitFixe",
  "commandesAn",
  "retentionMoq",
] as const;

export const SEL_IDS = ["tauxTva"] as const;

export const NUM_BOUNDS: Record<string, [number, number, string]> = {
  coutSaisie: [0, Number.POSITIVE_INFINITY, "12"],
  coutPrep: [0, Number.POSITIVE_INFINITY, "16"],
  coutFactu: [0, Number.POSITIVE_INFINITY, "8"],
  coutAdmin: [0, Number.POSITIVE_INFINITY, "6"],
  tauxMarge: [1, 99, "32"],
  commandeHt: [0, Number.POSITIVE_INFINITY, "90"],
  seuilMoq: [0, Number.POSITIVE_INFINITY, "200"],
  forfaitFixe: [0, Number.POSITIVE_INFINITY, "25"],
  commandesAn: [1, Number.POSITIVE_INFINITY, "120"],
  retentionMoq: [0, 100, "55"],
};

export const DEFAULTS: Record<string, string> = {
  coutSaisie: "12",
  coutPrep: "16",
  coutFactu: "8",
  coutAdmin: "6",
  tauxMarge: "32",
  tauxTva: "20",
  commandeHt: "90",
  seuilMoq: "200",
  forfaitFixe: "25",
  commandesAn: "120",
  retentionMoq: "55",
  clauseVariant: "forfait",
};

export type MoqInput = Record<string, string | number | undefined>;

export type ScenarioRow = {
  fraisHt: number;
  totalHt: number;
  tva: number;
  totalTtc: number;
  netUnitaire: number;
  volumeAn: number;
  netAnnuel: number;
  gainAnnuel: number;
};

export type MoqComputed = {
  coutFixe: number;
  seuilRentabilite: number;
  estSousSeuil: boolean;
  estDeficitaire: boolean;
  tauxMarge: number;
  tauxTva: number;
  commandeHt: number;
  seuilMoq: number;
  forfaitFixeHt: number;
  commandesAn: number;
  retentionMoq: number;
  sansRegle: ScenarioRow;
  forfaitFixe: ScenarioRow;
  degressif: ScenarioRow;
  moqFerme: ScenarioRow & {
    commandeHt: number;
    commandesEvitees: number;
  };
};

export type MoqResult = MoqComputed & {
  ok: true;
  clause: string;
  clauseVariant: string;
  clauseForfait: string;
  clauseDegressif: string;
  clauseMoq: string;
  statusKind: "bad" | "warn" | "ok";
  statusBanner: string;
};

export function round2(n: number) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

export function parseNum(v: unknown) {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  const n = Number(String(v ?? "").trim().replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

export function fmtEur(n: number) {
  const r = round2(n);
  const sign = r < 0 ? "-" : "";
  const abs = Math.abs(r).toFixed(2).replace(".", ",");
  const parts = abs.split(",");
  parts[0] = (parts[0] ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return sign + parts.join(",") + " €";
}

export const eur = fmtEur;

export function fmtPlain(n: number) {
  const raw = String(n);
  if (!raw.includes(".")) return raw;
  return raw.replace(".", ",");
}

export function fmtPct(n: number) {
  return fmtPlain(n) + " %";
}

export const pct = fmtPct;

export function signedEur(n: number) {
  return (n > 0 ? "+" : "") + fmtEur(n);
}

function htmlNum(v: unknown, fallback = 0) {
  const n = parseNum(v);
  return n || fallback;
}

export function computeMoqComparison(input: MoqInput): MoqComputed {
  const coutSaisie = Math.max(0, htmlNum(input.coutSaisie));
  const coutPrep = Math.max(0, htmlNum(input.coutPrep));
  const coutFactu = Math.max(0, htmlNum(input.coutFactu));
  const coutAdmin = Math.max(0, htmlNum(input.coutAdmin));
  const coutFixe = round2(coutSaisie + coutPrep + coutFactu + coutAdmin);

  const tauxMarge = Math.min(99, Math.max(0.1, htmlNum(input.tauxMarge) || 0.1));
  const margeDec = tauxMarge / 100;
  const tauxTva = Math.max(0, htmlNum(input.tauxTva));
  const tvaDec = tauxTva / 100;

  const commandeHt = Math.max(0, htmlNum(input.commandeHt));
  const seuilMoq = Math.max(0, htmlNum(input.seuilMoq));
  const forfaitFixeHt = Math.max(0, htmlNum(input.forfaitFixe));
  const commandesAn = Math.max(0, Math.round(htmlNum(input.commandesAn)));
  const retentionMoq = Math.min(100, Math.max(0, htmlNum(input.retentionMoq)));

  const seuilRentabilite = round2(coutFixe / margeDec);
  const estSousSeuil = commandeHt < seuilMoq;
  const margeBruteCommande = round2(commandeHt * margeDec);

  const aFrais = 0;
  const aTotalHt = round2(commandeHt);
  const aTva = round2(aTotalHt * tvaDec);
  const aTtc = round2(aTotalHt + aTva);
  const aNetUnitaire = round2(margeBruteCommande - coutFixe);
  const aNetAnnuel = round2(aNetUnitaire * commandesAn);

  const bFrais = estSousSeuil ? round2(forfaitFixeHt) : 0;
  const bTotalHt = round2(commandeHt + bFrais);
  const bTva = round2(bTotalHt * tvaDec);
  const bTtc = round2(bTotalHt + bTva);
  const bNetUnitaire = round2(margeBruteCommande + bFrais - coutFixe);
  const bNetAnnuel = round2(bNetUnitaire * commandesAn);
  const bGainAnnuel = round2(bNetAnnuel - aNetAnnuel);

  const cFrais = estSousSeuil ? round2((seuilMoq - commandeHt) * margeDec) : 0;
  const cTotalHt = round2(commandeHt + cFrais);
  const cTva = round2(cTotalHt * tvaDec);
  const cTtc = round2(cTotalHt + cTva);
  const cNetUnitaire = round2(margeBruteCommande + cFrais - coutFixe);
  const cNetAnnuel = round2(cNetUnitaire * commandesAn);
  const cGainAnnuel = round2(cNetAnnuel - aNetAnnuel);

  const dCommandeHt = Math.max(commandeHt, seuilMoq);
  const dFrais = 0;
  const dTotalHt = round2(dCommandeHt);
  const dTva = round2(dTotalHt * tvaDec);
  const dTtc = round2(dTotalHt + dTva);
  const dNetUnitaire = round2(dCommandeHt * margeDec - coutFixe);
  const dVolumeAn = estSousSeuil ? Math.round(commandesAn * (retentionMoq / 100)) : commandesAn;
  const dNetAnnuel = round2(dNetUnitaire * dVolumeAn);
  const dGainAnnuel = round2(dNetAnnuel - aNetAnnuel);
  const dCommandesEvitees = commandesAn - dVolumeAn;

  return {
    coutFixe,
    seuilRentabilite,
    estSousSeuil,
    estDeficitaire: aNetUnitaire < 0,
    tauxMarge,
    tauxTva,
    commandeHt,
    seuilMoq,
    forfaitFixeHt,
    commandesAn,
    retentionMoq,
    sansRegle: {
      fraisHt: aFrais,
      totalHt: aTotalHt,
      tva: aTva,
      totalTtc: aTtc,
      netUnitaire: aNetUnitaire,
      volumeAn: commandesAn,
      netAnnuel: aNetAnnuel,
      gainAnnuel: 0,
    },
    forfaitFixe: {
      fraisHt: bFrais,
      totalHt: bTotalHt,
      tva: bTva,
      totalTtc: bTtc,
      netUnitaire: bNetUnitaire,
      volumeAn: commandesAn,
      netAnnuel: bNetAnnuel,
      gainAnnuel: bGainAnnuel,
    },
    degressif: {
      fraisHt: cFrais,
      totalHt: cTotalHt,
      tva: cTva,
      totalTtc: cTtc,
      netUnitaire: cNetUnitaire,
      volumeAn: commandesAn,
      netAnnuel: cNetAnnuel,
      gainAnnuel: cGainAnnuel,
    },
    moqFerme: {
      commandeHt: dCommandeHt,
      fraisHt: dFrais,
      totalHt: dTotalHt,
      tva: dTva,
      totalTtc: dTtc,
      netUnitaire: dNetUnitaire,
      volumeAn: dVolumeAn,
      commandesEvitees: dCommandesEvitees,
      netAnnuel: dNetAnnuel,
      gainAnnuel: dGainAnnuel,
    },
  };
}

export function generateMoqClause(input: MoqInput, variant: string) {
  const computed = computeMoqComparison(input);
  const seuil = fmtEur(computed.seuilMoq);
  const forfait = fmtEur(computed.forfaitFixeHt);
  const marge = fmtPlain(computed.tauxMarge);
  const tva = fmtPlain(computed.tauxTva);

  if (variant === "degressif") {
    return (
      "Participation aux frais de petite commande. Pour toute commande nette inférieure au seuil de " +
      seuil +
      " HT (hors frais de transport, d'emballage et d'éco-participation), une participation dégressive aux frais fixes de traitement est facturée à hauteur de " +
      marge +
      " % de l'écart entre le seuil de " +
      seuil +
      " HT et le montant net HT de la commande. Cette participation est supprimée dès que la commande atteint " +
      seuil +
      " HT. Elle constitue un frais accessoire soumis à la TVA au taux de " +
      tva +
      " % (article 267 I 2° du CGI)."
    );
  }
  if (variant === "moq") {
    return (
      "Minimum de commande. Les commandes professionnelles sont acceptées à partir d'un montant minimum de " +
      seuil +
      " HT net remisé par commande, hors frais de port, d'emballage et taxes. En dessous de ce seuil, le fournisseur propose au client de regrouper ses besoins ou d'établir un devis spécifique intégrant les frais de mise en route, hors livraisons sous garantie ou reliquats imputables au fournisseur."
    );
  }
  return (
    "Frais de traitement petite commande. Toute commande dont le montant net de marchandises ou de prestations est inférieur à " +
    seuil +
    " HT (hors frais de transport, d'emballage, d'assurance et d'éco-participation) donne lieu à la facturation d'un forfait fixe de traitement administratif et logistique de " +
    forfait +
    " HT. Ce forfait constitue un frais accessoire soumis à la TVA au taux de " +
    tva +
    " % (article 267 I 2° du CGI) et figure sur une ligne distincte du devis et de la facture."
  );
}

export function statusBannerFor(computed: MoqComputed) {
  if (computed.estDeficitaire) {
    return (
      "Commande déficitaire. Chaque commande de " +
      fmtEur(computed.commandeHt) +
      " HT fait perdre " +
      fmtEur(Math.abs(computed.sansRegle.netUnitaire)) +
      " HT. Il faut atteindre " +
      fmtEur(computed.seuilRentabilite) +
      " HT pour couvrir les coûts fixes."
    );
  }
  if (computed.estSousSeuil) {
    return (
      "Sous le seuil cible. La commande couvre ses coûts fixes mais reste sous votre seuil commercial de " +
      fmtEur(computed.seuilMoq) +
      " HT."
    );
  }
  return (
    "Commande rentable. Le panier dépasse votre seuil minimum de " +
    fmtEur(computed.seuilMoq) +
    " HT : aucun frais de petite commande ne s'applique."
  );
}

export function compute(raw: MoqInput = DEFAULTS): MoqResult {
  const src = { ...DEFAULTS, ...raw };
  const computed = computeMoqComparison(src);
  const clauseVariant = String(src.clauseVariant ?? "forfait");
  const clauseForfait = generateMoqClause(src, "forfait");
  const clauseDegressif = generateMoqClause(src, "degressif");
  const clauseMoq = generateMoqClause(src, "moq");
  const clause =
    clauseVariant === "degressif" ? clauseDegressif : clauseVariant === "moq" ? clauseMoq : clauseForfait;
  return {
    ok: true,
    ...computed,
    clause,
    clauseVariant,
    clauseForfait,
    clauseDegressif,
    clauseMoq,
    statusKind: computed.estDeficitaire ? "bad" : computed.estSousSeuil ? "warn" : "ok",
    statusBanner: statusBannerFor(computed),
  };
}
