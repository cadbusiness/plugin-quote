export const SLUG = "calculateur-debours-frais-refactures-tva-devis";

export const TAUX_TVA_OPTS = {
  "20": "20 % (taux normal, CGI art. 278)",
  "10": "10 % (taux intermédiaire)",
  "5.5": "5,5 % (taux réduit)",
  "0": "0 % (exonéré / franchise en base)",
} as const;

export const CLIENT_PRORATA_OPTS = {
  "100": "Assujetti (100 % récupérable)",
  "50": "Assujetti partiel (prorata 50 %)",
  "0": "Non assujetti (0 % récupérable)",
} as const;

export const TAUX_ACHAT_OPTS = {
  "20": "20 %",
  "10": "10 %",
  "5.5": "5,5 %",
  "0": "0 %",
} as const;

export const CLAUSE_MODE_OPTS = {
  auto: "Automatique (selon la checklist CGI 267 II 2°)",
  debours: "Mandat de débours strict (CGI 267 II 2°)",
  reel: "Refacturation de frais au réel plafonnée (CGI 267 I 2°)",
  forfait: "Forfait frais HT soumis à TVA (CGI 267 I 2°)",
} as const;

export const LABEL_SETS = {
  tauxTva: TAUX_TVA_OPTS,
  clientProrata: CLIENT_PRORATA_OPTS,
  tauxAchat: TAUX_ACHAT_OPTS,
  clauseMode: CLAUSE_MODE_OPTS,
};

export const NUM_IDS = [
  "prestationHt",
  "forfaitHt",
  "missionsAn",
  "fraisTransport",
  "fraisHebergement",
  "fraisExoneres",
  "fraisAchatHt",
] as const;

export const SEL_IDS = ["tauxTva", "clientProrata", "tauxAchat", "clauseMode"] as const;

export const CHECK_IDS = ["condMandat", "condFactureClient", "condEuroPres", "condCompteTiers"] as const;

export const NUM_BOUNDS: Record<string, [number, number, string]> = {
  prestationHt: [0, 10000000, "4800"],
  forfaitHt: [0, 10000000, "1350"],
  missionsAn: [1, 500, "18"],
  fraisTransport: [0, 1000000, "240"],
  fraisHebergement: [0, 1000000, "260"],
  fraisExoneres: [0, 1000000, "300"],
  fraisAchatHt: [0, 1000000, "400"],
};

export const DEFAULTS: Record<string, string> = {
  prestationHt: "4800",
  tauxTva: "20",
  forfaitHt: "1350",
  clientProrata: "100",
  missionsAn: "18",
  fraisTransport: "240",
  fraisHebergement: "260",
  fraisExoneres: "300",
  fraisAchatHt: "400",
  tauxAchat: "20",
  condMandat: "true",
  condFactureClient: "true",
  condEuroPres: "true",
  condCompteTiers: "true",
  clauseMode: "auto",
};

export type DeboursInput = Record<string, string | number | boolean | undefined>;

export type DeboursComputed = {
  isDeboursEligible: boolean;
  missingConditions: string[];
  hasOwnTravelCosts: boolean;
  missionsAn: number;
  tauxTva: number;
  clientProrata: number;
  totalDeboursTtc: number;
  totalFraisBaseHt: number;
  tvaAchatOrigine: number;
  debours: {
    caHt: number;
    tvaPrestataire: number;
    tvaTotale: number;
    deboursHorsTva: number;
    totalClient: number;
    coutNetClient: number;
  };
  reel: {
    caHt: number;
    tvaPrestataire: number;
    totalClient: number;
    coutNetClient: number;
  };
  forfait: {
    caHt: number;
    tvaPrestataire: number;
    totalClient: number;
    coutNetClient: number;
    margeFrais: number;
  };
  ecarts: {
    tvaReelVsDebours: number;
    caReelVsDebours: number;
    coutNetReelVsDebours: number;
    coutNetForfaitVsDebours: number;
  };
  annuel: {
    caSupReel: number;
    tvaSupReel: number;
    surcoutClientReel: number;
    risqueRappel1An: number;
    risqueRappel3Ans: number;
  };
};

export type DeboursResult = DeboursComputed & {
  ok: true;
  clause: string;
  clauseMode: string;
  regimeBanner: string;
  regimeTone: "ok" | "bad";
  travelWarning: string;
};

export function round2(n: number) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

export function clampNum(v: unknown, min: number, max?: number) {
  const n = Number(typeof v === "string" ? v.trim().replace(",", ".") : v);
  if (!Number.isFinite(n)) return min;
  if (max !== undefined && n > max) return max;
  return n < min ? min : n;
}

export function fmtPct(n: number) {
  return String(round2(n)).replace(".", ",") + " %";
}

export function fmtEur(n: number) {
  const val = round2(n);
  const sign = val < 0 ? "-" : "";
  const abs = Math.abs(val).toFixed(2).replace(".", ",");
  const parts = abs.split(",");
  parts[0] = (parts[0] ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return sign + parts.join(",") + " €";
}

export const eur = fmtEur;
export const pct = fmtPct;

function asBool(v: unknown) {
  if (v === true || v === 1) return true;
  if (v === false || v === 0 || v === undefined || v === null) return false;
  const s = String(v).trim().toLowerCase();
  if (s === "" || s === "false" || s === "0" || s === "off" || s === "no") return false;
  return true;
}

export function computeDeboursComparison(input: DeboursInput): DeboursComputed {
  const prestationHt = clampNum(input.prestationHt, 0, 10000000);
  const tauxTva = clampNum(input.tauxTva, 0, 30);
  const forfaitHt = clampNum(input.forfaitHt, 0, 10000000);
  const clientProrata = clampNum(input.clientProrata, 0, 100);
  const missionsAn = Math.round(clampNum(input.missionsAn, 1, 500));

  const fraisTransport = clampNum(input.fraisTransport, 0, 1000000);
  const fraisHebergement = clampNum(input.fraisHebergement, 0, 1000000);
  const fraisExoneres = clampNum(input.fraisExoneres, 0, 1000000);
  const fraisAchatHt = clampNum(input.fraisAchatHt, 0, 1000000);
  const tauxAchat = clampNum(input.tauxAchat, 0, 30);

  const condMandat = asBool(input.condMandat);
  const condFactureClient = asBool(input.condFactureClient);
  const condEuroPres = asBool(input.condEuroPres);
  const condCompteTiers = asBool(input.condCompteTiers);

  const missingConditions: string[] = [];
  if (!condMandat) missingConditions.push("mandat exprès préalable");
  if (!condFactureClient) missingConditions.push("facture du tiers au nom du client");
  if (!condEuroPres) missingConditions.push("reddition à l'euro près sans marge");
  if (!condCompteTiers) missingConditions.push("enregistrement en compte de tiers (467)");

  const isDeboursEligible = missingConditions.length === 0;
  const hasOwnTravelCosts = fraisTransport + fraisHebergement > 0;

  const tvaAchatOrigine = round2(fraisAchatHt * (tauxAchat / 100));
  const fraisAchatTtc = round2(fraisAchatHt + tvaAchatOrigine);

  const totalDeboursTtc = round2(fraisTransport + fraisHebergement + fraisExoneres + fraisAchatTtc);
  const totalFraisBaseHt = round2(fraisTransport + fraisHebergement + fraisExoneres + fraisAchatHt);

  const tvaPrestation = round2(prestationHt * (tauxTva / 100));
  const dedRatio = clientProrata / 100;

  const deboursCaHt = round2(prestationHt);
  const deboursTvaPrestataire = tvaPrestation;
  const deboursTotalClient = round2(prestationHt + tvaPrestation + totalDeboursTtc);
  const deboursTvaTotale = round2(tvaPrestation + tvaAchatOrigine);
  const deboursCoutNetClient = round2(deboursTotalClient - deboursTvaTotale * dedRatio);

  const reelCaHt = round2(prestationHt + totalFraisBaseHt);
  const reelTvaPrestataire = round2(reelCaHt * (tauxTva / 100));
  const reelTotalClient = round2(reelCaHt + reelTvaPrestataire);
  const reelCoutNetClient = round2(reelTotalClient - reelTvaPrestataire * dedRatio);

  const forfaitCaHt = round2(prestationHt + forfaitHt);
  const forfaitTvaPrestataire = round2(forfaitCaHt * (tauxTva / 100));
  const forfaitTotalClient = round2(forfaitCaHt + forfaitTvaPrestataire);
  const forfaitCoutNetClient = round2(forfaitTotalClient - forfaitTvaPrestataire * dedRatio);
  const forfaitMargeFrais = round2(forfaitHt - totalFraisBaseHt);

  const ecartTvaReelVsDebours = round2(reelTvaPrestataire - deboursTvaTotale);
  const ecartCaReelVsDebours = round2(reelCaHt - deboursCaHt);
  const ecartCoutNetReelVsDebours = round2(reelCoutNetClient - deboursCoutNetClient);
  const ecartCoutNetForfaitVsDebours = round2(forfaitCoutNetClient - deboursCoutNetClient);

  const tvaFraisReel = round2(totalFraisBaseHt * (tauxTva / 100));
  const annuelCaSupReel = round2(ecartCaReelVsDebours * missionsAn);
  const annuelTvaSupReel = round2(ecartTvaReelVsDebours * missionsAn);
  const annuelSurcoutClientReel = round2(ecartCoutNetReelVsDebours * missionsAn);
  const risqueRappel1An = round2(tvaFraisReel * missionsAn);
  const risqueRappel3Ans = round2(risqueRappel1An * 3);

  return {
    isDeboursEligible,
    missingConditions,
    hasOwnTravelCosts,
    missionsAn,
    tauxTva,
    clientProrata,
    totalDeboursTtc,
    totalFraisBaseHt,
    tvaAchatOrigine,
    debours: {
      caHt: deboursCaHt,
      tvaPrestataire: deboursTvaPrestataire,
      tvaTotale: deboursTvaTotale,
      deboursHorsTva: totalDeboursTtc,
      totalClient: deboursTotalClient,
      coutNetClient: deboursCoutNetClient,
    },
    reel: {
      caHt: reelCaHt,
      tvaPrestataire: reelTvaPrestataire,
      totalClient: reelTotalClient,
      coutNetClient: reelCoutNetClient,
    },
    forfait: {
      caHt: forfaitCaHt,
      tvaPrestataire: forfaitTvaPrestataire,
      totalClient: forfaitTotalClient,
      coutNetClient: forfaitCoutNetClient,
      margeFrais: forfaitMargeFrais,
    },
    ecarts: {
      tvaReelVsDebours: ecartTvaReelVsDebours,
      caReelVsDebours: ecartCaReelVsDebours,
      coutNetReelVsDebours: ecartCoutNetReelVsDebours,
      coutNetForfaitVsDebours: ecartCoutNetForfaitVsDebours,
    },
    annuel: {
      caSupReel: annuelCaSupReel,
      tvaSupReel: annuelTvaSupReel,
      surcoutClientReel: annuelSurcoutClientReel,
      risqueRappel1An: risqueRappel1An,
      risqueRappel3Ans: risqueRappel3Ans,
    },
  };
}

export function generateClause(res: DeboursComputed, mode: string) {
  const effectiveMode = mode === "auto" ? (res.isDeboursEligible ? "debours" : "reel") : mode;
  if (effectiveMode === "debours") {
    return [
      "Mandat de débours (hors base TVA, article 267 II 2° du CGI)",
      "Par l'acceptation du présent devis, le Client donne mandat exprès au Prestataire d'engager et de régler, au nom et pour le compte du Client, les dépenses identifiées pour la mission dans la limite d'un plafond estimatif de " +
        fmtEur(res.totalDeboursTtc) +
        " TTC.",
      "Les factures des fournisseurs tiers seront établies directement au nom et à l'adresse de facturation du Client. Elles seront enregistrées par le Prestataire en compte de tiers (467) et remboursées à l'euro près, sans marge ni TVA ajoutée, sur remise des justificatifs originaux.",
      "Tout dépassement du plafond ou toute dépense non prévue fera l'objet d'une validation écrite préalable du Client.",
    ].join("\n\n");
  }
  if (effectiveMode === "forfait") {
    const fHt = round2(res.forfait.caHt - res.debours.caHt);
    return [
      "Forfait frais de mission (soumis à TVA, article 267 I 2° du CGI)",
      "Les frais accessoires engagés pour l'exécution de la mission (déplacements, hébergement, frais administratifs courants) font l'objet d'un forfait ferme de " +
        fmtEur(fHt) +
        " HT, intégré dans la base imposable et soumis à la TVA au taux de la prestation principale (" +
        fmtPct(res.tauxTva) +
        ").",
      "Ce montant forfaitaire couvre l'ensemble des frais prévus au périmètre initial, sans justificatif à annexer ni régularisation en fin de mission. Toute prestation ou dépense hors périmètre nécessitera un accord écrit préalable.",
    ].join("\n\n");
  }
  return [
    "Frais accessoires refacturés au réel (soumis à TVA, article 267 I 2° du CGI)",
    "Les frais engagés pour l'exécution de la mission (transports, hébergement, frais annexes) seront refacturés au réel dans la limite d'un plafond estimatif de " +
      fmtEur(res.totalFraisBaseHt) +
      " HT, sur présentation d'une copie des justificatifs en annexe de la facture.",
    "Conformément à l'article 267 I 2° du CGI, ces frais accessoires s'ajoutent au prix de la prestation principale et sont soumis à la TVA au taux de " +
      fmtPct(res.tauxTva) +
      ". Pour les dépenses dont la TVA n'est pas déductible par le Prestataire (transport de voyageurs, hébergement), la base HT refacturée correspond au coût réel TTC payé. Tout dépassement du plafond requiert l'accord écrit préalable du Client.",
  ].join("\n\n");
}

export function regimeBannerFor(res: DeboursComputed) {
  if (res.isDeboursEligible) {
    return "Les 4 conditions de l'article 267 II 2° du CGI sont cochées : le régime débours strict (hors TVA et hors CA) est applicable aux dépenses engagées au nom du client.";
  }
  return (
    "Condition(s) manquante(s) (" +
    res.missingConditions.join(", ") +
    ") : le régime débours strict ne s'applique pas. L'opération bascule en refacturation soumise à TVA à " +
    fmtPct(res.tauxTva) +
    " (CGI art. 267 I 2°)."
  );
}

export function travelWarningFor(res: DeboursComputed) {
  if (res.isDeboursEligible && res.hasOwnTravelCosts) {
    return "Vigilance terrain : le train et l'hôtel des salariés du prestataire servent à exécuter votre propre prestation. En pratique fiscale, ils relèvent presque toujours de la refacturation (CGI 267 I 2°), sauf réservation et paiement directs par le client à son nom.";
  }
  return "";
}

export function signedEur(n: number) {
  return (n >= 0 ? "+" : "") + fmtEur(n);
}

export function compute(raw: DeboursInput = DEFAULTS): DeboursResult {
  const src = { ...DEFAULTS, ...raw };
  const parsed: DeboursInput = {
    prestationHt: src.prestationHt,
    tauxTva: src.tauxTva,
    forfaitHt: src.forfaitHt,
    clientProrata: src.clientProrata,
    missionsAn: src.missionsAn,
    fraisTransport: src.fraisTransport,
    fraisHebergement: src.fraisHebergement,
    fraisExoneres: src.fraisExoneres,
    fraisAchatHt: src.fraisAchatHt,
    tauxAchat: src.tauxAchat,
    condMandat: asBool(src.condMandat),
    condFactureClient: asBool(src.condFactureClient),
    condEuroPres: asBool(src.condEuroPres),
    condCompteTiers: asBool(src.condCompteTiers),
  };
  const computed = computeDeboursComparison(parsed);
  const clauseMode = String(src.clauseMode ?? "auto");
  const clause = generateClause(computed, clauseMode);
  return {
    ok: true,
    ...computed,
    clause,
    clauseMode,
    regimeBanner: regimeBannerFor(computed),
    regimeTone: computed.isDeboursEligible ? "ok" : "bad",
    travelWarning: travelWarningFor(computed),
  };
}
