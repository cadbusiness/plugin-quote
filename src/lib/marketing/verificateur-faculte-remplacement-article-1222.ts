export const SLUG = "verificateur-faculte-remplacement-article-1222";

export const INEXECUTION_OPTS = {
  totale: "Absence totale d'exécution (rien livré, abandon)",
  partielle: "Exécution partielle ou défaut non repris",
  client: "Pas d'inexécution : le blocage vient du client",
  forcemajeure: "Empêchement de force majeure temporaire",
} as const;

export const MED_OPTS = {
  oui: "Oui, mise en demeure écrite reçue",
  non: "Non, aucune mise en demeure",
} as const;

export const URGENCE_OPTS = {
  non: "Non",
  oui: "Oui",
} as const;

export const DESTRUCTION_OPTS = {
  non: "Non, le client a seulement fait exécuter ou reprendre",
  autorisee: "Oui, avec autorisation préalable du juge",
  sans: "Oui, sans autorisation du juge",
} as const;

export const RECEPTION_OPTS = {
  non: "Non (ou pas des travaux)",
  oui: "Oui, réception prononcée",
} as const;

export type InexecutionId = keyof typeof INEXECUTION_OPTS;
export type MedId = keyof typeof MED_OPTS;
export type UrgenceId = keyof typeof URGENCE_OPTS;
export type DestructionId = keyof typeof DESTRUCTION_OPTS;
export type ReceptionId = keyof typeof RECEPTION_OPTS;
export type AlertTone = "ok" | "warn" | "neg";

export const CLAUSE_DELAI =
  "En cas de manquement signalé par écrit, le prestataire dispose d'un délai de quinze jours à compter de la réception de la mise en demeure pour reprendre l'exécution ou proposer une date de reprise.";
export const CLAUSE_INFO =
  "Le client informe le prestataire, avant de confier l'exécution à un tiers, du devis retenu et de la date d'intervention prévue.";
export const CLAUSE_CONSTAT =
  "Avant toute reprise par un tiers, les parties procèdent à un constat contradictoire de l'état des travaux, ou le client fait établir un constat.";

export const DEFAULTS = {
  inexecution: "totale" as InexecutionId,
  med: "oui" as MedId,
  delaiMed: "10",
  jours: "15",
  urgence: "non" as UrgenceId,
  destruction: "non" as DestructionId,
  reception: "non" as ReceptionId,
  prix: "10000",
  paye: "3000",
  tiers: "12500",
  frais: "0",
};

export type ConditionInput = {
  inexecution: InexecutionId | string;
  med: MedId | string;
  delaiMed: number | string;
  jours: number | string;
  urgence: UrgenceId | string;
  destruction: DestructionId | string;
  reception: ReceptionId | string;
};

export type CostInput = {
  prix: number | string;
  paye: number | string;
  tiers: number | string;
  frais?: number | string;
  inexecution?: InexecutionId | string;
};

export type ToolInput = ConditionInput & CostInput;

export type CalcError = { error: string };

export type ConditionOk = {
  error: null;
  niveau: AlertTone;
  verdict: string;
  points: string[];
  inexecution: InexecutionId;
  executionLabel: string;
};

export type CostOk = {
  error: null;
  engage: number;
  reste: number;
  surcout: number;
  ratio: number;
  coutNiveau: AlertTone;
  verdict: string;
  kpiResteLabel: string;
  kpiEngageLabel: string;
  kpiSurcoutLabel: string;
};

export type ToolOk = {
  error: null;
  conditions: ConditionOk;
  cost: CostOk;
  niveau: AlertTone;
  verdict: string;
  clauseNote: string;
  clauses: { title: string; text: string }[];
};

export function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatNumberFr(n: number) {
  const neg = n < 0;
  const s = Math.abs(round2(n)).toFixed(2);
  const [entRaw, dec] = s.split(".");
  const ent = (entRaw ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (neg ? "-" : "") + ent + "," + (dec ?? "00");
}

export function formatEuro(n: number) {
  return formatNumberFr(n) + " €";
}

export function formatPct(n: number) {
  const rounded = round2(n);
  if (Number.isInteger(rounded)) return String(rounded) + " %";
  return formatNumberFr(rounded).replace(/0+$/, "").replace(/,$/, "") + " %";
}

export function formatDays(n: number) {
  const rounded = Math.round(n);
  return String(rounded);
}

function asNumber(value: number | string | undefined, fallback = Number.NaN) {
  if (value === undefined || value === "") return fallback;
  return Number(value);
}

function isInexecution(value: string): value is InexecutionId {
  return value === "totale" || value === "partielle" || value === "client" || value === "forcemajeure";
}

function isMed(value: string): value is MedId {
  return value === "oui" || value === "non";
}

function isUrgence(value: string): value is UrgenceId {
  return value === "oui" || value === "non";
}

function isDestruction(value: string): value is DestructionId {
  return value === "non" || value === "autorisee" || value === "sans";
}

function isReception(value: string): value is ReceptionId {
  return value === "oui" || value === "non";
}

function executionLabel(id: InexecutionId) {
  if (id === "totale") return "absence totale d'exécution";
  if (id === "partielle") return "exécution partielle";
  if (id === "client") return "blocage venant du client";
  return "force majeure temporaire";
}

function kpiResteLabel(id: InexecutionId | string | undefined) {
  if (id === "totale") return "Prix restant dû (absence totale d'exécution)";
  if (id === "partielle") return "Prix restant dû sur la partie reprise";
  return "Prix restant dû saisi";
}

export function checkConditions(input: ConditionInput): ConditionOk | CalcError {
  const inexecution = String(input.inexecution);
  const med = String(input.med);
  const urgence = String(input.urgence);
  const destruction = String(input.destruction);
  const reception = String(input.reception);
  if (!isInexecution(inexecution) || !isMed(med) || !isUrgence(urgence) || !isDestruction(destruction) || !isReception(reception)) {
    return { error: "Choisissez une option valide pour chaque condition." };
  }
  const delaiMed = asNumber(input.delaiMed);
  const jours = asNumber(input.jours);
  if (med === "oui") {
    if (!Number.isFinite(delaiMed) || !Number.isFinite(jours)) {
      return { error: "Saisissez des délais en jours valides." };
    }
    if (delaiMed < 0 || jours < 0) {
      return { error: "Les délais en jours ne peuvent pas être négatifs." };
    }
  }

  const points: string[] = [];
  let bloquant = false;
  let warn = false;

  if (inexecution === "totale") {
    points.push("Absence totale d'exécution : rien n'a été livré, ou le chantier a été abandonné.");
  } else if (inexecution === "partielle") {
    points.push("Exécution partielle : une partie a été faite, ou un défaut n'a pas été repris.");
  } else if (inexecution === "client") {
    bloquant = true;
    points.push(
      "Pas d'inexécution de votre part : si le blocage vient du client, le remplacement n'a pas de base. Rassemblez les preuves (accès refusé, plan non validé, acompte non versé).",
    );
  } else {
    warn = true;
    points.push("Force majeure temporaire : l'exécution est suspendue (article 1218). Un remplacement pendant cette suspension est contestable.");
  }

  if (med !== "oui") {
    bloquant = true;
    points.push("Pas de mise en demeure : l'article 1222 commence par « Après mise en demeure ». Le remboursement sur ce fondement est contestable.");
  } else if (jours < delaiMed && urgence !== "oui") {
    bloquant = true;
    points.push(
      "Le tiers est intervenu avant la fin du délai laissé (" +
        formatDays(jours) +
        " jours sur " +
        formatDays(delaiMed) +
        "), sans urgence signalée : le délai n'a pas été respecté.",
    );
  } else if (jours < delaiMed) {
    warn = true;
    points.push("Le tiers est intervenu avant la fin du délai, mais une urgence est signalée : à apprécier selon les faits.");
  } else {
    points.push("Le délai laissé dans la mise en demeure a été respecté.");
  }

  if (destruction === "sans") {
    bloquant = true;
    points.push("Destruction sans autorisation préalable du juge : l'article 1222 exige cette autorisation pour détruire.");
  }
  if (destruction === "autorisee") {
    points.push("Destruction avec autorisation préalable du juge : la condition de forme est remplie.");
  }
  if (reception === "oui") {
    warn = true;
    points.push("Travaux réceptionnés : regardez aussi la garantie de parfait achèvement (article 1792-6), pendant un an après la réception.");
  }

  let niveau: AlertTone;
  let verdict: string;
  if (bloquant) {
    niveau = "neg";
    verdict = "Remplacement contestable : au moins une condition de l'article 1222 n'est pas remplie.";
  } else if (warn) {
    niveau = "warn";
    if (reception === "oui" && inexecution !== "forcemajeure" && !(urgence === "oui" && jours < delaiMed)) {
      verdict = "Travaux réceptionnés : l'article 1222 n'est plus la voie principale. Vérifiez la garantie de parfait achèvement.";
    } else {
      verdict = "Remplacement à discuter : les conditions de forme sont là, mais un point dépend des faits.";
    }
  } else {
    niveau = "ok";
    verdict =
      inexecution === "totale"
        ? "Conditions de forme réunies pour une absence totale d'exécution : vérifiez maintenant le coût raisonnable avec le calcul ci-dessous."
        : "Conditions de forme réunies pour une exécution partielle : vérifiez maintenant le coût raisonnable avec le calcul ci-dessous.";
  }

  return {
    error: null,
    niveau,
    verdict,
    points,
    inexecution,
    executionLabel: executionLabel(inexecution),
  };
}

export function computeRemplacement(input: CostInput): CostOk | CalcError {
  const prix = asNumber(input.prix);
  const paye = asNumber(input.paye);
  const tiers = asNumber(input.tiers);
  const frais = asNumber(input.frais ?? 0, 0);
  if (![prix, paye, tiers, frais].every((x) => Number.isFinite(x))) return { error: "Saisissez des montants valides." };
  if (prix <= 0) return { error: "Le prix de la partie remplacée doit être positif." };
  if (paye < 0 || tiers < 0 || frais < 0) return { error: "Les montants ne peuvent pas être négatifs." };
  if (paye > prix) return { error: "Le montant déjà payé ne peut pas dépasser le prix de la partie remplacée." };

  const engage = round2(tiers + frais);
  const reste = round2(prix - paye);
  const surcout = round2(engage - reste);
  const ratio = round2((tiers / prix) * 100);
  const coutNiveau: AlertTone = ratio > 200 ? "warn" : "ok";
  const inexecution = input.inexecution;
  let verdict: string;
  if (surcout <= 0) {
    verdict =
      "Pas de surcoût : les sommes engagées ne dépassent pas le prix restant dû. Le solde de ce que vous avez fait reste à discuter selon l'état de la prestation.";
  } else if (inexecution === "totale") {
    verdict =
      "Surcoût de " +
      formatEuro(surcout) +
      " HT après une absence totale d'exécution : c'est l'écart entre les sommes engagées et le prix restant dû, sous réserve d'un coût raisonnable.";
  } else if (inexecution === "partielle") {
    verdict =
      "Surcoût de " +
      formatEuro(surcout) +
      " HT après une exécution partielle : c'est l'écart entre les sommes engagées pour la reprise et le prix restant dû sur la partie reprise, sous réserve d'un coût raisonnable.";
  } else {
    verdict =
      "Écart calculé de " +
      formatEuro(surcout) +
      " HT. Ce montant n'est un surcoût réclamable au titre de l'article 1222 que si les conditions ci-dessus sont réunies.";
  }
  if (coutNiveau === "warn") {
    verdict += " Le tiers coûte plus de deux fois le prix de la partie remplacée : le coût raisonnable peut être discuté.";
  }
  return {
    error: null,
    engage,
    reste,
    surcout,
    ratio,
    coutNiveau,
    verdict,
    kpiResteLabel: kpiResteLabel(inexecution),
    kpiEngageLabel: "Sommes engagées HT",
    kpiSurcoutLabel: surcout < 0 ? "Écart HT (pas de surcoût)" : "Surcoût HT",
  };
}

function worstTone(a: AlertTone, b: AlertTone): AlertTone {
  if (a === "neg" || b === "neg") return "neg";
  if (a === "warn" || b === "warn") return "warn";
  return "ok";
}

export function clauseNote(conditions: ConditionOk): string {
  const base =
    "Ces clauses organisent la preuve. Elles ne suppriment pas le droit du client d'utiliser l'article 1222.";
  if (conditions.niveau === "neg") {
    return base + " Elles ne rendent pas régulier un remplacement dont une condition manque.";
  }
  if (conditions.inexecution === "totale") {
    return base + " En cas d'absence totale d'exécution, le constat porte sur ce qui n'a pas été livré ou posé.";
  }
  if (conditions.inexecution === "partielle") {
    return base + " En cas d'exécution partielle, le constat porte sur la partie à reprendre.";
  }
  return base;
}

export function buildView(input: ToolInput): ToolOk | CalcError {
  const conditions = checkConditions(input);
  if (!isConditionOk(conditions)) return conditions;
  const cost = computeRemplacement({ ...input, inexecution: conditions.inexecution });
  if (!isCostOk(cost)) return cost;

  let costVerdict = cost.verdict;
  if (conditions.niveau === "neg") {
    if (cost.surcout <= 0) {
      costVerdict =
        "Pas de surcoût calculé, et le remplacement reste contestable : au moins une condition de l'article 1222 n'est pas remplie.";
    } else {
      costVerdict =
        "Écart calculé de " +
        formatEuro(cost.surcout) +
        " HT. Le remboursement sur l'article 1222 reste contestable tant qu'une condition n'est pas remplie.";
      if (cost.coutNiveau === "warn") {
        costVerdict += " Le tiers coûte plus de deux fois le prix de la partie remplacée : le coût raisonnable peut être discuté.";
      }
    }
  } else if (conditions.niveau === "warn" && cost.surcout > 0) {
    costVerdict =
      "Écart calculé de " +
      formatEuro(cost.surcout) +
      " HT, à discuter : " +
      conditions.verdict.charAt(0).toLowerCase() +
      conditions.verdict.slice(1);
    if (cost.coutNiveau === "warn") {
      costVerdict += " Le tiers coûte plus de deux fois le prix de la partie remplacée : le coût raisonnable peut être discuté.";
    }
  }

  const alignedCost: CostOk = {
    ...cost,
    verdict: costVerdict,
    coutNiveau: conditions.niveau === "neg" ? "neg" : worstTone(conditions.niveau, cost.coutNiveau),
  };

  const niveau = worstTone(conditions.niveau, alignedCost.coutNiveau);
  let verdict = conditions.verdict;
  if (conditions.niveau !== "neg" && cost.surcout <= 0) {
    verdict = conditions.verdict + " Pas de surcoût : les sommes engagées ne dépassent pas le prix restant dû.";
  } else if (conditions.niveau === "ok" && cost.coutNiveau === "warn") {
    verdict = "Conditions de forme réunies, mais le coût du tiers peut être discuté.";
  }

  return {
    error: null,
    conditions,
    cost: alignedCost,
    niveau,
    verdict,
    clauseNote: clauseNote(conditions),
    clauses: [
      { title: "Délai de reprise", text: CLAUSE_DELAI },
      { title: "Information avant remplacement", text: CLAUSE_INFO },
      { title: "Constat avant reprise", text: CLAUSE_CONSTAT },
    ],
  };
}

export function isToolOk(view: ToolOk | CalcError): view is ToolOk {
  return view.error === null;
}

export function isConditionOk(view: ConditionOk | CalcError): view is ConditionOk {
  return view.error === null;
}

export function isCostOk(view: CostOk | CalcError): view is CostOk {
  return view.error === null;
}
