export const SLUG = "calculateur-echantillon-prototype-deductible-devis";

export const REGLE_DEDUCTION = {
  totale_seuil: "Déduction totale si commande >= seuil",
  partielle_pct: "Déduction partielle en %",
  aucune: "Aucune déduction (prestation autonome)",
} as const;

export const LABEL_SETS = {
  regleDeduction: REGLE_DEDUCTION,
};

export const NUM_IDS = [
  "matiere",
  "fraisFixes",
  "heuresBe",
  "tauxBe",
  "heuresAtelier",
  "tauxAtelier",
  "prixFacture",
  "commandeFinale",
  "seuilCommande",
  "pctDeduction",
  "delaiValidite",
  "volumeAnnuel",
  "tauxTransfo",
] as const;

export const SEL_IDS = ["regleDeduction"] as const;

export const NUM_BOUNDS: Record<string, [number, number, string]> = {
  matiere: [0, Number.POSITIVE_INFINITY, "240"],
  fraisFixes: [0, Number.POSITIVE_INFINITY, "180"],
  heuresBe: [0, Number.POSITIVE_INFINITY, "6"],
  tauxBe: [0, Number.POSITIVE_INFINITY, "85"],
  heuresAtelier: [0, Number.POSITIVE_INFINITY, "8"],
  tauxAtelier: [0, Number.POSITIVE_INFINITY, "75"],
  prixFacture: [0, Number.POSITIVE_INFINITY, "1200"],
  commandeFinale: [0, Number.POSITIVE_INFINITY, "24000"],
  seuilCommande: [0, Number.POSITIVE_INFINITY, "15000"],
  pctDeduction: [0, 100, "50"],
  delaiValidite: [1, 365, "90"],
  volumeAnnuel: [0, 5000, "30"],
  tauxTransfo: [0, 100, "40"],
};

export const DEFAULTS: Record<string, string> = {
  matiere: "240",
  fraisFixes: "180",
  heuresBe: "6",
  tauxBe: "85",
  heuresAtelier: "8",
  tauxAtelier: "75",
  prixFacture: "1200",
  commandeFinale: "24000",
  regleDeduction: "totale_seuil",
  seuilCommande: "15000",
  pctDeduction: "50",
  delaiValidite: "90",
  volumeAnnuel: "30",
  tauxTransfo: "40",
};

type RegleKey = keyof typeof REGLE_DEDUCTION;

export type ResultatPrototype = {
  ok: boolean;
  error?: string;
  v?: {
    matiere: number;
    heuresBe: number;
    tauxBe: number;
    heuresAtelier: number;
    tauxAtelier: number;
    fraisFixes: number;
    prixFacture: number;
    regleDeduction: RegleKey;
    seuilCommande: number;
    pctDeduction: number;
    delaiValidite: number;
    commandeFinale: number;
    volumeAnnuel: number;
    tauxTransfo: number;
  };
  coutBe?: number;
  coutAtelier?: number;
  coutRevient?: number;
  margeSansSuite?: number;
  resteACharge?: number;
  margePctFacture?: number | null;
  montantDeductible?: number;
  deductibleNote?: string;
  netCommandeHt?: number;
  netCommandeTtc?: number;
  dossiersGagnes?: number;
  dossiersNonTransfo?: number;
  caAnnuelGagne?: number;
  coutAnnuelGratuit?: number;
  resultatAnnuelNonTransfo?: number;
  coutAnnuelResteACharge?: number;
  economieAnnuelle?: number;
  pctCaGratuit?: number | null;
  pctCaFacture?: number | null;
  verdict: { niveau: string; texte: string };
  mention?: string;
};

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function eur(n: number): string {
  const neg = n < 0;
  const abs = Math.abs(round2(n));
  const parts = abs.toFixed(2).split(".");
  const intPart = (parts[0] ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (neg ? "-" : "") + intPart + "," + (parts[1] ?? "00") + " €";
}

export function pct(n: number): string {
  const neg = n < 0;
  const abs = Math.abs(round2(n));
  return (neg ? "-" : "") + abs.toFixed(2).replace(".", ",") + " %";
}

function num(val: unknown): number {
  if (val === "" || val === null || val === undefined) return Number.NaN;
  const n = Number(String(val).replace(",", "."));
  return Number.isFinite(n) ? n : Number.NaN;
}

function ownRule(k: unknown): k is RegleKey {
  return typeof k === "string" && Object.prototype.hasOwnProperty.call(REGLE_DEDUCTION, k);
}

export function compute(raw: Record<string, string> = {}): ResultatPrototype {
  const matiere = num(raw.matiere);
  const heuresBe = num(raw.heuresBe);
  const tauxBe = num(raw.tauxBe);
  const heuresAtelier = num(raw.heuresAtelier);
  const tauxAtelier = num(raw.tauxAtelier);
  const fraisFixes = num(raw.fraisFixes);
  const prixFacture = num(raw.prixFacture);
  const regleDeduction = ownRule(raw.regleDeduction) ? raw.regleDeduction : "aucune";
  const seuilCommande = num(raw.seuilCommande);
  const pctDeduction = num(raw.pctDeduction);
  const delaiValidite = num(raw.delaiValidite);
  const commandeFinale = num(raw.commandeFinale);
  const volumeAnnuel = num(raw.volumeAnnuel);
  const tauxTransfo = num(raw.tauxTransfo);

  const nonNeg: Array<[string, number]> = [
    ["Coût matière", matiere],
    ["Heures bureau d'études", heuresBe],
    ["Taux horaire bureau d'études", tauxBe],
    ["Heures atelier", heuresAtelier],
    ["Taux horaire atelier", tauxAtelier],
    ["Frais fixes", fraisFixes],
    ["Prix facturé", prixFacture],
    ["Seuil de commande", seuilCommande],
    ["Commande finale", commandeFinale],
    ["Volume annuel", volumeAnnuel],
  ];
  for (const [label, value] of nonNeg) {
    if (Number.isNaN(value) || value < 0) {
      return { ok: false, error: label + " doit être un nombre positif ou nul.", verdict: { niveau: "bad", texte: label + " doit être un nombre positif ou nul." } };
    }
  }
  if (Number.isNaN(pctDeduction) || pctDeduction < 0 || pctDeduction > 100) {
    return {
      ok: false,
      error: "La part déductible doit être comprise entre 0 et 100 %.",
      verdict: { niveau: "bad", texte: "La part déductible doit être comprise entre 0 et 100 %." },
    };
  }
  if (Number.isNaN(tauxTransfo) || tauxTransfo < 0 || tauxTransfo > 100) {
    return {
      ok: false,
      error: "Le taux de transformation doit être compris entre 0 et 100 %.",
      verdict: { niveau: "bad", texte: "Le taux de transformation doit être compris entre 0 et 100 %." },
    };
  }
  if (Number.isNaN(delaiValidite) || delaiValidite < 1 || delaiValidite > 365 || Math.floor(delaiValidite) !== delaiValidite) {
    return {
      ok: false,
      error: "Le délai de validité de la déduction doit être un entier entre 1 et 365 jours.",
      verdict: { niveau: "bad", texte: "Le délai de validité de la déduction doit être un entier entre 1 et 365 jours." },
    };
  }
  if (Math.floor(volumeAnnuel) !== volumeAnnuel) {
    return {
      ok: false,
      error: "Le volume annuel de prototypes doit être un nombre entier.",
      verdict: { niveau: "bad", texte: "Le volume annuel de prototypes doit être un nombre entier." },
    };
  }

  const coutBe = round2(heuresBe * tauxBe);
  const coutAtelier = round2(heuresAtelier * tauxAtelier);
  const coutRevient = round2(matiere + coutBe + coutAtelier + fraisFixes);
  const margeSansSuite = round2(prixFacture - coutRevient);
  const resteACharge = margeSansSuite < 0 ? round2(-margeSansSuite) : 0;
  const margePctFacture = prixFacture > 0 ? round2((margeSansSuite / prixFacture) * 100) : null;

  let montantDeductible = 0;
  let deductibleNote = "Aucune déduction prévue : le prototype reste facturé séparément.";
  if (regleDeduction === "totale_seuil") {
    if (commandeFinale >= seuilCommande && commandeFinale > 0) {
      montantDeductible = round2(Math.min(prixFacture, commandeFinale));
      deductibleNote = "Seuil de " + eur(seuilCommande) + " HT atteint : déduction intégrale appliquée.";
    } else {
      montantDeductible = 0;
      deductibleNote = "Seuil de " + eur(seuilCommande) + " HT non atteint : aucune déduction, les " + eur(prixFacture) + " HT restent acquis.";
    }
  } else if (regleDeduction === "partielle_pct") {
    const brutDed = round2((prixFacture * pctDeduction) / 100);
    montantDeductible = round2(Math.min(brutDed, commandeFinale));
    deductibleNote = "Déduction partielle de " + pct(pctDeduction) + " du prix du prototype (plafonnée au montant de la commande).";
  }

  const netCommandeHt = round2(Math.max(0, commandeFinale - montantDeductible));
  const netCommandeTtc = round2(netCommandeHt * 1.2);

  const dossiersGagnes = round2((volumeAnnuel * tauxTransfo) / 100);
  const dossiersNonTransfo = round2(volumeAnnuel - dossiersGagnes);
  const caAnnuelGagne = round2(dossiersGagnes * commandeFinale);

  const coutAnnuelGratuit = round2(dossiersNonTransfo * coutRevient);
  const resultatAnnuelNonTransfo = round2(dossiersNonTransfo * margeSansSuite);
  const coutAnnuelResteACharge = resultatAnnuelNonTransfo < 0 ? round2(-resultatAnnuelNonTransfo) : 0;
  const economieAnnuelle = round2(dossiersNonTransfo * prixFacture);

  const pctCaGratuit = caAnnuelGagne > 0 ? round2((coutAnnuelGratuit / caAnnuelGagne) * 100) : null;
  const pctCaFacture = caAnnuelGagne > 0 ? round2((coutAnnuelResteACharge / caAnnuelGagne) * 100) : null;

  let verdictNiveau = "ok";
  let verdictTexte = "";
  if (coutRevient === 0) {
    verdictNiveau = "warn";
    verdictTexte = "Le coût de revient saisi est de 0,00 € HT : vérifiez les heures de bureau d'études, l'atelier, la matière et les frais fixes.";
  } else if (prixFacture === 0) {
    verdictNiveau = "bad";
    verdictTexte =
      "Prototype offert : vous supportez 100 % du coût de revient (" +
      eur(coutRevient) +
      " HT par dossier), soit " +
      eur(coutAnnuelGratuit) +
      " HT par an sur les prototypes non transformés.";
  } else if (margeSansSuite < 0) {
    verdictNiveau = "warn";
    verdictTexte =
      "Tarif inférieur au coût de revient : en cas de refus, il reste " +
      eur(resteACharge) +
      " HT à votre charge par prototype, soit " +
      eur(coutAnnuelResteACharge) +
      " HT par an sur les dossiers non transformés (contre " +
      eur(coutAnnuelGratuit) +
      " HT si le prototype était offert).";
  } else {
    verdictNiveau = "ok";
    verdictTexte =
      "Tarif couvrant le coût de revient : même sans commande finale, chaque prototype laisse " +
      eur(margeSansSuite) +
      " HT de marge brute et filtre les demandes de simple curiosité.";
  }

  let regleTxt = "";
  if (regleDeduction === "aucune") {
    regleTxt = "Cette prestation fait l'objet d'une facturation autonome et ne vient pas en déduction d'une éventuelle commande ultérieure.";
  } else if (regleDeduction === "totale_seuil") {
    regleTxt =
      "Si une commande ferme d'un montant minimal de " +
      eur(seuilCommande) +
      " HT est passée dans un délai de " +
      delaiValidite +
      " jours calendaires à compter de la livraison du prototype, la somme de " +
      eur(prixFacture) +
      " HT sera déduite de la facture de la commande finale. Passé ce délai ou en dessous de ce seuil, le montant facturé reste définitivement acquis au prestataire.";
  } else {
    regleTxt =
      "Si une commande ferme est passée dans un délai de " +
      delaiValidite +
      " jours calendaires à compter de la livraison du prototype, une remise de " +
      pct(pctDeduction) +
      " du prix du prototype (soit " +
      eur(round2((prixFacture * pctDeduction) / 100)) +
      " HT, plafonnée au montant de la commande) sera déduite de la facture finale. Passé ce délai, le montant facturé reste définitivement acquis au prestataire.";
  }

  const mention =
    "Échantillon / prototype avant commande : " +
    eur(prixFacture) +
    " HT (soit " +
    eur(round2(prixFacture * 1.2)) +
    " TTC au taux de TVA de 20 %). " +
    "Ce prix comprend la réalisation d'un exemplaire conforme aux spécifications transmises et un aller-retour de mise au point mineure ; toute reprise supplémentaire ou changement de cahier des charges fera l'objet d'un devis complémentaire. " +
    "Le prototype est mis en fabrication après acceptation écrite du présent devis et règlement intégral (ou acompte convenu). " +
    regleTxt +
    " " +
    "Sauf accord écrit contraire, les plans, fichiers de fabrication, gabarits et outillages restent la propriété du prestataire. Les informations techniques échangées durant cette phase sont confidentielles (article 1112-2 du code civil) et ne peuvent être transmises à un tiers pour mise en concurrence sans autorisation écrite.";

  return {
    ok: true,
    v: {
      matiere,
      heuresBe,
      tauxBe,
      heuresAtelier,
      tauxAtelier,
      fraisFixes,
      prixFacture,
      regleDeduction,
      seuilCommande,
      pctDeduction,
      delaiValidite,
      commandeFinale,
      volumeAnnuel,
      tauxTransfo,
    },
    coutBe,
    coutAtelier,
    coutRevient,
    margeSansSuite,
    resteACharge,
    margePctFacture,
    montantDeductible,
    deductibleNote,
    netCommandeHt,
    netCommandeTtc,
    dossiersGagnes,
    dossiersNonTransfo,
    caAnnuelGagne,
    coutAnnuelGratuit,
    resultatAnnuelNonTransfo,
    coutAnnuelResteACharge,
    economieAnnuelle,
    pctCaGratuit,
    pctCaFacture,
    verdict: { niveau: verdictNiveau, texte: verdictTexte },
    mention,
  };
}
