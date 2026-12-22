export const SLUG = "calculateur-montage-installation-frais-attente-devis";

export const REPLANIF_OPTS = {
  non: "Non, chantier achevé lors de la visite",
  oui: "Oui, deuxième déplacement nécessaire",
} as const;

export const LABEL_SETS = {
  replanification: REPLANIF_OPTS,
};

export const NUM_IDS = [
  "nbTechniciens",
  "joursPrevus",
  "heuresParJour",
  "tauxHoraire",
  "fraisDeplacement",
  "fraisMateriel",
  "heuresAttente",
  "tauxAttenteEquipe",
  "forfaitReplanif",
  "delaiPrevenance",
  "heuresHorsOuvrees",
  "pctMajoration",
  "installationsAn",
  "pctChantiersBloques",
] as const;

export const SEL_IDS = ["replanification"] as const;

export const NUM_BOUNDS: Record<string, [number, number, string]> = {
  nbTechniciens: [1, Number.POSITIVE_INFINITY, "2"],
  joursPrevus: [0.5, Number.POSITIVE_INFINITY, "3"],
  heuresParJour: [1, 12, "8"],
  tauxHoraire: [0, Number.POSITIVE_INFINITY, "85"],
  fraisDeplacement: [0, Number.POSITIVE_INFINITY, "920"],
  fraisMateriel: [0, Number.POSITIVE_INFINITY, "450"],
  heuresAttente: [0, Number.POSITIVE_INFINITY, "6"],
  tauxAttenteEquipe: [0, Number.POSITIVE_INFINITY, "150"],
  forfaitReplanif: [0, Number.POSITIVE_INFINITY, "680"],
  delaiPrevenance: [1, Number.POSITIVE_INFINITY, "5"],
  heuresHorsOuvrees: [0, Number.POSITIVE_INFINITY, "0"],
  pctMajoration: [0, 150, "50"],
  installationsAn: [1, Number.POSITIVE_INFINITY, "25"],
  pctChantiersBloques: [0, 100, "40"],
};

export const DEFAULTS: Record<string, string> = {
  nbTechniciens: "2",
  joursPrevus: "3",
  heuresParJour: "8",
  tauxHoraire: "85",
  fraisDeplacement: "920",
  fraisMateriel: "450",
  heuresAttente: "6",
  tauxAttenteEquipe: "150",
  replanification: "non",
  forfaitReplanif: "680",
  delaiPrevenance: "5",
  heuresHorsOuvrees: "0",
  pctMajoration: "50",
  installationsAn: "25",
  pctChantiersBloques: "40",
};

export type MontageInput = Record<string, string>;

export type MontageVerdict = {
  niveau: "ok" | "warn" | "bad";
  texte: string;
};

export type MontageValues = {
  nbTechniciens: number;
  joursPrevus: number;
  heuresParJour: number;
  tauxHoraire: number;
  fraisDeplacement: number;
  fraisMateriel: number;
  heuresAttente: number;
  tauxAttenteEquipe: number;
  replanification: "oui" | "non";
  forfaitReplanif: number;
  delaiPrevenance: number;
  heuresHorsOuvrees: number;
  pctMajoration: number;
  installationsAn: number;
  pctChantiersBloques: number;
};

export type MontageResult = {
  ok: boolean;
  error?: string;
  erreur?: string;
  v?: MontageValues;
  heuresPrevuesEquipe?: number;
  mainOeuvreBase?: number;
  coutBaseHt?: number;
  coutBaseTtc?: number;
  tauxEquipeBase?: number;
  surcoutHorsOuvrees?: number;
  coutAttente?: number;
  coutReplanif?: number;
  totalAleasHt?: number;
  totalInterventionHt?: number;
  tvaTotal?: number;
  totalInterventionTtc?: number;
  chantiersBloques?: number;
  caAnnuelBase?: number;
  perteAnnuelleAttente?: number;
  pctCaExpose?: number | null;
  verdict?: MontageVerdict;
  mention?: string;
};

const ERROR =
  "Vérifiez les valeurs saisies : nombres positifs attendus, entiers pour les techniciens, le délai de prévenance et le nombre annuel d'installations.";

function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function fmtNum(n: number) {
  const rounded = round2(n);
  const neg = rounded < 0;
  const fixed = Math.abs(rounded).toFixed(2);
  const parts = fixed.split(".");
  parts[0] = (parts[0] ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (neg ? "-" : "") + parts[0] + "," + (parts[1] ?? "00");
}

export function fmtEur(n: number) {
  return fmtNum(n) + " €";
}

export function fmtDays(n: number) {
  const rounded = round2(n);
  if (Number.isInteger(rounded)) return String(rounded);
  return String(rounded).replace(".", ",");
}

export const eur = fmtEur;
export const pct = (n: number) => fmtNum(n) + " %";

function parseNum(v: unknown, opts: { min?: number; max?: number; int?: boolean } = {}) {
  if (v === null || v === undefined || String(v).trim() === "") return NaN;
  const s = String(v).trim().replace(",", ".");
  const n = Number(s);
  if (!Number.isFinite(n)) return NaN;
  if (opts.int && !Number.isInteger(n)) return NaN;
  if (opts.min !== undefined && n < opts.min) return NaN;
  if (opts.max !== undefined && n > opts.max) return NaN;
  return n;
}

export function compute(raw: MontageInput): MontageResult {
  const src = raw || {};
  const nbTechniciens = parseNum(src.nbTechniciens, { min: 1, int: true });
  const joursPrevus = parseNum(src.joursPrevus, { min: 0.5 });
  const heuresParJour = parseNum(src.heuresParJour, { min: 1, max: 12 });
  const tauxHoraire = parseNum(src.tauxHoraire, { min: 0 });
  const fraisDeplacement = parseNum(src.fraisDeplacement, { min: 0 });
  const fraisMateriel = parseNum(src.fraisMateriel, { min: 0 });
  const heuresAttente = parseNum(src.heuresAttente, { min: 0 });
  const tauxAttenteEquipe = parseNum(src.tauxAttenteEquipe, { min: 0 });
  const replanification = src.replanification === "oui" ? "oui" : "non";
  const forfaitReplanif = parseNum(src.forfaitReplanif, { min: 0 });
  const delaiPrevenance = parseNum(src.delaiPrevenance, { min: 1, int: true });
  const heuresHorsOuvrees = parseNum(src.heuresHorsOuvrees, { min: 0 });
  const pctMajoration = parseNum(src.pctMajoration, { min: 0, max: 150 });
  const installationsAn = parseNum(src.installationsAn, { min: 1, int: true });
  const pctChantiersBloques = parseNum(src.pctChantiersBloques, { min: 0, max: 100 });

  if (
    [
      nbTechniciens,
      joursPrevus,
      heuresParJour,
      tauxHoraire,
      fraisDeplacement,
      fraisMateriel,
      heuresAttente,
      tauxAttenteEquipe,
      forfaitReplanif,
      delaiPrevenance,
      heuresHorsOuvrees,
      pctMajoration,
      installationsAn,
      pctChantiersBloques,
    ].some((x) => Number.isNaN(x))
  ) {
    return { ok: false, error: ERROR, erreur: ERROR };
  }

  const heuresPrevuesEquipe = round2(nbTechniciens * joursPrevus * heuresParJour);
  const mainOeuvreBase = round2(heuresPrevuesEquipe * tauxHoraire);
  const coutBaseHt = round2(mainOeuvreBase + fraisDeplacement + fraisMateriel);
  const coutBaseTtc = round2(coutBaseHt * 1.2);

  const tauxEquipeBase = round2(nbTechniciens * tauxHoraire);
  const surcoutHorsOuvrees = round2(heuresHorsOuvrees * tauxEquipeBase * (pctMajoration / 100));
  const coutAttente = round2(heuresAttente * tauxAttenteEquipe);
  const coutReplanif = replanification === "oui" ? round2(forfaitReplanif) : 0;

  const totalAleasHt = round2(surcoutHorsOuvrees + coutAttente + coutReplanif);
  const totalInterventionHt = round2(coutBaseHt + totalAleasHt);
  const tvaTotal = round2(totalInterventionHt * 0.2);
  const totalInterventionTtc = round2(totalInterventionHt + tvaTotal);

  const chantiersBloques = round2(installationsAn * (pctChantiersBloques / 100));
  const caAnnuelBase = round2(installationsAn * coutBaseHt);
  const perteAnnuelleAttente = round2(chantiersBloques * coutAttente);
  const pctCaExpose = caAnnuelBase > 0 ? round2((perteAnnuelleAttente / caAnnuelBase) * 100) : null;

  let verdict: MontageVerdict;
  if (heuresAttente > 0 && tauxAttenteEquipe === 0) {
    verdict = {
      niveau: "bad",
      texte:
        "Vous prévoyez " +
        fmtNum(heuresAttente) +
        " h d'attente sur site mais un tarif d'attente à 0 € HT : sans tarif horaire écrit, chaque blocage d'accès réduit directement votre marge.",
    };
  } else if (pctCaExpose !== null && pctCaExpose >= 5) {
    verdict = {
      niveau: "warn",
      texte:
        "Si l'attente n'était pas facturée, vos blocages de chantier représentent " +
        fmtEur(perteAnnuelleAttente) +
        " HT par an, soit " +
        fmtNum(pctCaExpose) +
        " % de votre chiffre d'affaires de montage.",
    };
  } else {
    verdict = {
      niveau: "ok",
      texte:
        "Votre chiffrage sépare la pose prévue (" +
        fmtEur(coutBaseHt) +
        " HT) des aléas facturables (" +
        fmtEur(totalAleasHt) +
        " HT), ce qui rend la facture finale vérifiable.",
    };
  }

  const mention =
    "Montage sur site et mise en service : " +
    fmtEur(coutBaseHt) +
    " HT (" +
    nbTechniciens +
    " technicien" +
    (nbTechniciens > 1 ? "s" : "") +
    " pendant " +
    fmtDays(joursPrevus) +
    " jour" +
    (joursPrevus > 1 ? "s" : "") +
    ", hors TVA). " +
    "Prérequis à la charge du client avant l'arrivée de l'équipe : accès dégagé, zone libre, alimentations disponibles et plan de prévention arrêté si requis (article R. 4512-6 du code du travail). " +
    "En cas de site non prêt à l'arrivée, les heures d'attente d'équipe sont facturées " +
    fmtEur(tauxAttenteEquipe) +
    " HT par heure d'attente (au prorata) ; l'équipe peut suspendre l'intervention en cas d'obstacle grave (article 1219 du code civil). " +
    "Tout report demandé par le client à moins de " +
    delaiPrevenance +
    " jours ouvrés de la date convenue donne lieu à un forfait de replanification de " +
    fmtEur(forfaitReplanif) +
    " HT. " +
    "Les heures demandées de nuit, le week-end ou un jour férié font l'objet d'une majoration de " +
    fmtNum(pctMajoration) +
    " % sur la main-d'œuvre après accord écrit (article 1103 du code civil). " +
    "La mise en service donne lieu à un procès-verbal signé sur place.";

  return {
    ok: true,
    v: {
      nbTechniciens,
      joursPrevus,
      heuresParJour,
      tauxHoraire,
      fraisDeplacement,
      fraisMateriel,
      heuresAttente,
      tauxAttenteEquipe,
      replanification,
      forfaitReplanif,
      delaiPrevenance,
      heuresHorsOuvrees,
      pctMajoration,
      installationsAn,
      pctChantiersBloques,
    },
    heuresPrevuesEquipe,
    mainOeuvreBase,
    coutBaseHt,
    coutBaseTtc,
    tauxEquipeBase,
    surcoutHorsOuvrees,
    coutAttente,
    coutReplanif,
    totalAleasHt,
    totalInterventionHt,
    tvaTotal,
    totalInterventionTtc,
    chantiersBloques,
    caAnnuelBase,
    perteAnnuelleAttente,
    pctCaExpose,
    verdict,
    mention,
  };
}
