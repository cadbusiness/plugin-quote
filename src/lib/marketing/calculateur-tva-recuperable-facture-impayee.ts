export const SLUG = "calculateur-tva-recuperable-facture-impayee";

export const TAUX_TVA_OPTS = {
  "20": "20 %",
  "10": "10 %",
  "5.5": "5,5 %",
} as const;

export const NATURE_OPTS = {
  biens: "Livraison de biens",
  "services-encaissements": "Prestation de services, TVA sur les encaissements",
  "services-debits": "Prestation de services, option pour les débits",
} as const;

export const EVENEMENT_OPTS = {
  liquidation: "Jugement de liquidation judiciaire prononcé",
  irrecouvrable: "Créance définitivement irrécouvrable (poursuites échouées, clôture)",
  amiable: "Accord amiable avec remise de dette constatée",
  redressement: "Redressement judiciaire ouvert, pas de plan",
  retard: "Simple retard ou contestation",
} as const;

export const BASE_OPTS = {
  ttc: "TTC",
  ht: "HT",
} as const;

export type NatureId = keyof typeof NATURE_OPTS;
export type EvenementId = keyof typeof EVENEMENT_OPTS;
export type BaseMontant = keyof typeof BASE_OPTS;
export type TauxTva = keyof typeof TAUX_TVA_OPTS;
export type AlertTone = "ok" | "warn" | "neg";

export const DEFAULTS_UNPAID = {
  ht: "12000",
  taux: "20" as TauxTva,
  encaisse: "4320",
  encaisseBase: "ttc" as BaseMontant,
  nature: "biens" as NatureId,
  evenement: "liquidation" as EvenementId,
  dividendeTtc: "0",
};

export const DEFAULTS_ACOMPTE = {
  ht: "24000",
  taux: "20" as TauxTva,
  pct: "30",
  base: "ttc" as BaseMontant,
  nature: "biens" as NatureId,
};

export type UnpaidInput = {
  ht: number | string;
  taux: number | string;
  encaisse?: number | string;
  encaisseTtc?: number | string;
  encaisseBase?: BaseMontant | string;
  nature: NatureId | string;
  evenement: EvenementId | string;
  dividendeTtc?: number | string;
};

export type AcompteInput = {
  ht: number | string;
  taux: number | string;
  pct: number | string;
  base?: BaseMontant | string;
  nature: NatureId | string;
};

export type CalcError = { error: string };

export type UnpaidOk = {
  error: null;
  ht: number;
  taux: number;
  ttc: number;
  tvaTotal: number;
  encaisseTtc: number;
  encaisseHt: number;
  encaisseTva: number;
  resteTtc: number;
  resteHt: number;
  resteTva: number;
  tvaReverseeImpayee: number;
  recuperableBrut: number;
  dividendeTtc: number;
  dividendeHt: number;
  tvaAReverser: number;
  recuperable: number;
  verdict: string;
  mention: string;
  alertTone: AlertTone;
  alertes: string[];
};

export type AcompteOk = {
  error: null;
  ht: number;
  taux: number;
  pct: number;
  base: BaseMontant;
  ttc: number;
  tvaTotal: number;
  acompteTtc: number;
  acompteHt: number;
  acompteTva: number;
  soldeTtc: number;
  soldeHt: number;
  soldeTva: number;
  soldeQuand: string;
  verdict: string;
  alertTone: AlertTone;
  alertes: string[];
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

export function splitTtc(ttc: number, taux: number) {
  const tva = round2((ttc * taux) / (100 + taux));
  return { ttc: round2(ttc), tva, ht: round2(ttc - tva) };
}

function asNumber(value: number | string | undefined, fallback = 0) {
  if (value === undefined || value === "") return fallback;
  return Number(value);
}

function isNature(value: string): value is NatureId {
  return value === "biens" || value === "services-encaissements" || value === "services-debits";
}

function isEvenement(value: string): value is EvenementId {
  return (
    value === "liquidation" ||
    value === "irrecouvrable" ||
    value === "amiable" ||
    value === "redressement" ||
    value === "retard"
  );
}

function isBase(value: string): value is BaseMontant {
  return value === "ttc" || value === "ht";
}

function encaissementToTtc(montant: number, base: BaseMontant, taux: number) {
  if (base === "ht") return round2(montant * (1 + taux / 100));
  return round2(montant);
}

export function isUnpaidOk(result: UnpaidOk | CalcError): result is UnpaidOk {
  return result.error === null;
}

export function isAcompteOk(result: AcompteOk | CalcError): result is AcompteOk {
  return result.error === null;
}

export function computeUnpaid(input: UnpaidInput): UnpaidOk | CalcError {
  const ht = asNumber(input.ht);
  const taux = asNumber(input.taux);
  const nature = String(input.nature);
  const evenement = String(input.evenement);
  const encaisseBase = isBase(String(input.encaisseBase ?? "ttc")) ? (String(input.encaisseBase ?? "ttc") as BaseMontant) : "ttc";
  const encaisseRaw = input.encaisse !== undefined ? asNumber(input.encaisse) : asNumber(input.encaisseTtc);
  const dividendeTtc = asNumber(input.dividendeTtc, 0);

  if (!isFinite(ht) || ht <= 0) return { error: "Le montant HT doit être positif." };
  if (!isFinite(taux) || taux < 0) return { error: "Le taux de TVA est invalide." };
  if (!isFinite(encaisseRaw) || encaisseRaw < 0) return { error: "Le montant encaissé ne peut pas être négatif." };
  if (!isFinite(dividendeTtc) || dividendeTtc < 0) return { error: "Le dividende reçu ne peut pas être négatif." };
  if (!isNature(nature)) return { error: "La nature de l'opération est invalide." };
  if (!isEvenement(evenement)) return { error: "La situation du client est invalide." };

  const tvaTotal = round2((ht * taux) / 100);
  const ttc = round2(ht + tvaTotal);
  const encaisseTtc = encaissementToTtc(encaisseRaw, encaisseBase, taux);
  if (encaisseTtc > ttc) return { error: "Le montant encaissé dépasse le TTC de la facture." };
  if (dividendeTtc > round2(ttc - encaisseTtc) + 0.001) {
    return { error: "Le dividende reçu dépasse le reste dû TTC." };
  }

  const encaisseSplit = splitTtc(encaisseTtc, taux);
  const reste = splitTtc(ttc - encaisseTtc, taux);
  const reversee = nature === "services-encaissements" ? 0 : reste.tva;
  const ouvert = evenement === "liquidation" || evenement === "irrecouvrable" || evenement === "amiable";
  const recuperableBrut = ouvert ? reversee : 0;
  const dividendeSplit = splitTtc(dividendeTtc, taux);
  const tvaAReverser = recuperableBrut > 0 ? Math.min(recuperableBrut, dividendeSplit.tva) : 0;
  const recuperable = recuperableBrut;

  const duplicataPossible = recuperableBrut > 0;
  const mention =
    reste.ttc === 0
      ? "Aucun reste dû : la facture est soldée, il n'y a pas de duplicata d'impayé à établir."
      : duplicataPossible
        ? "Facture demeurée impayée pour la somme de " +
          formatNumberFr(reste.ht) +
          " euros (prix net) et pour la somme de " +
          formatNumberFr(reste.tva) +
          " euros (TVA correspondante) qui ne peut faire l'objet d'une déduction (CGI, art. 272)."
        : nature === "services-encaissements"
          ? "Aucune mention de duplicata CGI 272 n'est à porter pour la TVA : sur les encaissements, la TVA de la partie impayée n'a jamais été déclarée."
          : "Pas encore de duplicata CGI 272 : la récupération n'est pas ouverte tant que la créance n'est pas irrécouvrable, qu'un jugement de liquidation n'est pas prononcé, ou qu'un accord amiable n'a pas constaté la remise.";

  let verdict: string;
  let alertTone: AlertTone;
  if (reste.ttc === 0) {
    verdict = "Facture soldée : aucun reste dû, donc aucune TVA à récupérer sur un impayé.";
    alertTone = "ok";
  } else if (nature === "services-encaissements") {
    verdict =
      "Rien à récupérer : sur les encaissements, la TVA de la partie impayée n'a jamais été exigible. Vérifiez seulement qu'elle n'a pas été déclarée par erreur.";
    alertTone = "warn";
  } else if (evenement === "liquidation") {
    verdict =
      "Récupération possible dès la date du jugement de liquidation judiciaire (CGI, art. 272, 1), après rectification de la facture. Déclarez aussi la créance TTC au mandataire.";
    alertTone = "ok";
  } else if (evenement === "irrecouvrable") {
    verdict =
      "Récupération possible si vous pouvez prouver le caractère définitivement irrécouvrable, après rectification de la facture.";
    alertTone = "ok";
  } else if (evenement === "amiable") {
    verdict =
      "Récupération possible pour la part remise dans l'accord amiable, après rectification de la facture, dès que la remise est constatée.";
    alertTone = "ok";
  } else if (evenement === "redressement") {
    verdict =
      "Pas encore : le jugement d'ouverture du redressement ne suffit pas. Déclarez la créance et attendez le plan ou une conversion en liquidation.";
    alertTone = "warn";
  } else {
    verdict = "Pas encore : un retard ou une contestation ne rend pas la créance irrécouvrable. Continuez le recouvrement.";
    alertTone = "warn";
  }

  const alertes: string[] = [];
  if (nature === "services-encaissements" && reversee === 0 && reste.tva > 0) {
    alertes.push("La TVA de " + formatEuro(reste.tva) + " sur le reste dû n'a jamais été reversée.");
  }
  if (!ouvert && reversee > 0) {
    alertes.push("TVA déjà reversée sur le reste dû : " + formatEuro(reversee) + ", récupérable seulement plus tard.");
  }
  if (dividendeTtc > 0 && tvaAReverser > 0) {
    alertes.push(
      "Dividende reçu de " +
        formatEuro(dividendeTtc) +
        " TTC : reversez " +
        formatEuro(tvaAReverser) +
        " de TVA sur la déclaration du mois de l'encaissement.",
    );
    verdict += " Un dividende a été reçu : la TVA comprise dans ce versement est à reverser.";
  } else if (dividendeTtc > 0 && nature === "services-encaissements") {
    alertes.push(
      "Dividende reçu de " +
        formatEuro(dividendeTtc) +
        " TTC : déclarez la TVA comprise, soit " +
        formatEuro(dividendeSplit.tva) +
        ", le mois de l'encaissement. Il n'y a rien à récupérer au titre de l'impayé.",
    );
  } else if (dividendeTtc > 0 && recuperableBrut === 0) {
    alertes.push(
      "Dividende reçu de " +
        formatEuro(dividendeTtc) +
        " TTC avant ouverture de la récupération : réduisez le reste dû, sans imputer de TVA d'impayé.",
    );
  }

  if (recuperable > 0 && alertTone !== "ok") alertTone = "ok";
  if ((recuperable > 0) !== duplicataPossible) {
    return { error: "Incohérence interne entre le diagnostic et la mention de duplicata." };
  }
  if (nature === "services-encaissements" && recuperable !== 0) {
    return { error: "Incohérence interne : TVA récupérable sur encaissements." };
  }
  if (!ouvert && recuperable !== 0) {
    return { error: "Incohérence interne : TVA récupérable avant irrécouvrabilité." };
  }

  return {
    error: null,
    ht: round2(ht),
    taux,
    ttc,
    tvaTotal,
    encaisseTtc,
    encaisseHt: encaisseSplit.ht,
    encaisseTva: encaisseSplit.tva,
    resteTtc: reste.ttc,
    resteHt: reste.ht,
    resteTva: reste.tva,
    tvaReverseeImpayee: reversee,
    recuperableBrut,
    dividendeTtc: round2(dividendeTtc),
    dividendeHt: dividendeSplit.ht,
    tvaAReverser,
    recuperable,
    verdict,
    mention,
    alertTone,
    alertes,
  };
}

function soldeQuand(nature: NatureId) {
  if (nature === "biens") return "Exigible à la livraison, même si le client paie plus tard.";
  if (nature === "services-debits") return "Exigible à la facturation du solde (option débits).";
  return "Exigible à l'encaissement du solde.";
}

export function computeAcompte(input: AcompteInput): AcompteOk | CalcError {
  const ht = asNumber(input.ht);
  const taux = asNumber(input.taux);
  const pct = asNumber(input.pct);
  const nature = String(input.nature);
  const base = isBase(String(input.base ?? "ttc")) ? (String(input.base ?? "ttc") as BaseMontant) : "ttc";

  if (!isFinite(ht) || ht <= 0) return { error: "Le prix HT doit être positif." };
  if (!isFinite(taux) || taux < 0) return { error: "Le taux de TVA est invalide." };
  if (!isFinite(pct) || pct < 0 || pct > 100) return { error: "Le pourcentage d'acompte doit être entre 0 et 100." };
  if (!isNature(nature)) return { error: "La nature de l'opération est invalide." };

  const tvaTotal = round2((ht * taux) / 100);
  const ttc = round2(ht + tvaTotal);
  let acompte: { ttc: number; ht: number; tva: number };
  if (base === "ht") {
    const acompteHt = round2((ht * pct) / 100);
    const acompteTva = round2((acompteHt * taux) / 100);
    acompte = { ht: acompteHt, tva: acompteTva, ttc: round2(acompteHt + acompteTva) };
  } else {
    acompte = splitTtc((ttc * pct) / 100, taux);
  }
  const soldeTtc = round2(ttc - acompte.ttc);
  const solde = splitTtc(soldeTtc, taux);
  const quand = soldeTtc === 0 ? "Aucun solde : la TVA totale est déjà portée par l'acompte." : soldeQuand(nature);

  const alertes: string[] = [];
  if (pct === 0) alertes.push("Acompte à 0 % : toute la TVA suit la règle du solde.");
  if (pct === 100) alertes.push("Acompte à 100 % : la TVA totale est exigible à l'encaissement de l'acompte, le solde est nul.");
  if (base === "ht") {
    alertes.push(
      "Acompte calculé sur le HT : le client verse " + formatEuro(acompte.ttc) + " TTC, dont " + formatEuro(acompte.tva) + " de TVA.",
    );
  }

  let verdict: string;
  let alertTone: AlertTone = "ok";
  if (pct === 0) {
    verdict = "Pas d'acompte. TVA du solde de " + formatEuro(solde.tva) + " : " + quand;
    alertTone = "warn";
  } else if (pct === 100) {
    verdict =
      "Acompte égal au total. TVA de " +
      formatEuro(acompte.tva) +
      " exigible à l'encaissement de l'acompte (CGI, art. 269). Aucun solde.";
  } else {
    verdict =
      "TVA de l'acompte (" +
      formatEuro(acompte.tva) +
      ") exigible à l'encaissement. TVA du solde (" +
      formatEuro(solde.tva) +
      ") : " +
      quand;
  }

  return {
    error: null,
    ht: round2(ht),
    taux,
    pct: round2(pct),
    base,
    ttc,
    tvaTotal,
    acompteTtc: acompte.ttc,
    acompteHt: acompte.ht,
    acompteTva: acompte.tva,
    soldeTtc: solde.ttc,
    soldeHt: solde.ht,
    soldeTva: solde.tva,
    soldeQuand: quand,
    verdict,
    alertTone,
    alertes,
  };
}

export function buildUnpaidView(input: UnpaidInput) {
  return computeUnpaid(input);
}

export function buildAcompteView(input: AcompteInput) {
  return computeAcompte(input);
}
