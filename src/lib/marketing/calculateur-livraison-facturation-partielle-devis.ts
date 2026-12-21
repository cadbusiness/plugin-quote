export const SLUG = "calculateur-livraison-facturation-partielle-devis";
export const N = 6;

export const IMPUTATION = {
  prorata: "Au prorata de chaque lot (recommandé)",
  dernier: "Sur la dernière facture",
  premier: "Sur la première facture",
} as const;

export const CLAUSE = {
  muet: "Devis muet sur la livraison et la facturation partielles",
  liv_seule: "Livraison partielle évoquée, mais rien sur la facturation",
  oui: "Livraison et facturation partielles autorisées par le devis",
} as const;

export const ORIGINE = {
  fournisseur: "Rupture ou délai fabricant côté fournisseur",
  client: "Demande du client (site ou chantier par tranches)",
} as const;

export const FONCTIONNEL = {
  oui: "Oui, utilisable seul",
  non: "Non, incomplet sans le reste",
} as const;

export const LABEL_SETS = {
  imputation: IMPUTATION,
  clause: CLAUSE,
  origine: ORIGINE,
  fonctionnel: FONCTIONNEL,
};

export const LOTS_DEFAUT: ReadonlyArray<readonly [string, string, string, string]> = [
  ["Lot 1 : 12 établis lourds et armoires d'atelier", "18000", "2026-11-30", "oui"],
  ["Lot 2 : 6 chariots de manutention et dessertes", "10800", "2026-12-14", "oui"],
  ["Lot 3 : 2 potences de levage sur colonne", "7200", "2027-01-25", "oui"],
  ["", "0", "", "oui"],
  ["", "0", "", "oui"],
  ["", "0", "", "oui"],
];

export const NUM_BOUNDS: Record<string, [number, number, string]> = {
  acomptePct: [0, 100, "30"],
  delaiJours: [0, 60, "45"],
  portUnique: [0, 1000000, "380"],
  portParLot: [0, 1000000, "320"],
};
for (let j = 1; j <= N; j++) NUM_BOUNDS["ht" + j] = [0, 100000000, LOTS_DEFAUT[j - 1]![1]];

export const NOMS: Record<string, string> = {
  acomptePct: "taux d'acompte (%)",
  delaiJours: "délai de paiement (jours)",
  portUnique: "transport pour une livraison unique",
  portParLot: "transport par livraison partielle",
};
for (let q = 1; q <= N; q++) NOMS["ht" + q] = "montant HT du lot " + q;

export const SEL_IDS = ["imputation", "clause", "origine"];
export const NUM_IDS = ["acomptePct", "delaiJours", "portUnique", "portParLot"];
export const DATE_IDS: string[] = [];
for (let i = 1; i <= N; i++) {
  SEL_IDS.push("fonc" + i);
  NUM_IDS.push("ht" + i);
  DATE_IDS.push("date" + i);
}

export const DEFAULTS: Record<string, string> = {
  imputation: "prorata",
  clause: "muet",
  origine: "fournisseur",
  acomptePct: "30",
  delaiJours: "45",
  portUnique: "380",
  portParLot: "320",
};
LOTS_DEFAUT.forEach((lot, index) => {
  const i = index + 1;
  DEFAULTS["nom" + i] = lot[0];
  DEFAULTS["ht" + i] = lot[1];
  DEFAULTS["date" + i] = lot[2];
  DEFAULTS["fonc" + i] = lot[3];
});

const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MOIS = [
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
];

type ImputationKey = keyof typeof IMPUTATION;
type ClauseKey = keyof typeof CLAUSE;
type OrigineKey = keyof typeof ORIGINE;
type FonctionnelKey = keyof typeof FONCTIONNEL;

export type LigneLot = {
  nom: string;
  htC: number;
  partPct: number;
  impC: number;
  netC: number;
  iso: string;
  dateTxt: string;
  echTxt: string;
  echIso: string;
  decalJ: number;
  fonc: FonctionnelKey;
};

export type ResultatLivraison = {
  ok: boolean;
  v?: {
    imputation: ImputationKey;
    clause: ClauseKey;
    origine: OrigineKey;
    acomptePct: number;
    delaiJours: number;
    portUnique: number;
    portParLot: number;
  };
  totalC?: number;
  acompteTotalC?: number;
  soldeTotalC?: number;
  bloqueC?: number;
  decalMoyen?: number;
  partBloqueeSolde?: number;
  partBloqueeDevis?: number;
  surcoutPortC?: number;
  portQui?: string;
  echUniqueTxt?: string;
  hasNeg?: boolean;
  hasNonFonc?: boolean;
  lignes?: LigneLot[];
  verdict: { niveau: string; texte: string };
  resume?: string;
  clause?: string;
  message?: string;
};

function own<T extends Record<string, string>>(set: T, k: unknown): k is keyof T & string {
  return typeof k === "string" && Object.prototype.hasOwnProperty.call(set, k);
}

function clampNum(x: unknown, k: string): number | null {
  if (x === undefined || x === null) return null;
  const s = String(x).trim().replace(",", ".");
  if (s === "" || !/^-?\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  const b = NUM_BOUNDS[k];
  if (!b || n < b[0] || n > b[1]) return null;
  return n;
}

function parseIsoDate(s: unknown): Date | null {
  if (typeof s !== "string") return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

function addDays(dt: Date, days: number): Date {
  return new Date(dt.getTime() + days * 86400000);
}

function diffDays(d2: Date, d1: Date): number {
  return Math.round((d2.getTime() - d1.getTime()) / 86400000);
}

export function fmtDate(dt: Date): string {
  const day = dt.getUTCDate() === 1 ? "1er" : String(dt.getUTCDate());
  return JOURS[dt.getUTCDay()] + " " + day + " " + MOIS[dt.getUTCMonth()] + " " + dt.getUTCFullYear();
}

function fmtIso(dt: Date): string {
  const mo = dt.getUTCMonth() + 1;
  const d = dt.getUTCDate();
  return dt.getUTCFullYear() + "-" + (mo < 10 ? "0" : "") + mo + "-" + (d < 10 ? "0" : "") + d;
}

function toCents(n: number): number {
  return Math.round(n * 100);
}

export function eur(c: number): string {
  const neg = c < 0;
  c = Math.abs(c);
  const e = Math.floor(c / 100);
  const ct = c % 100;
  const s = String(e).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (neg ? "-" : "") + s + "," + (ct < 10 ? "0" : "") + ct + " €";
}

export function pct(val: number): string {
  return val.toFixed(2).replace(".", ",") + " %";
}

export function formatPct(n: number): string {
  return String(n).replace(".", ",") + " %";
}

function clean(s: unknown): string {
  return String(s === undefined || s === null ? "" : s)
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 90);
}

export function compute(raw: Record<string, string> = {}): ResultatLivraison {
  const v = {
    imputation: own(IMPUTATION, raw.imputation) ? raw.imputation : ("prorata" as const),
    clause: own(CLAUSE, raw.clause) ? raw.clause : ("muet" as const),
    origine: own(ORIGINE, raw.origine) ? raw.origine : ("fournisseur" as const),
    acomptePct: 0,
    delaiJours: 0,
    portUnique: 0,
    portParLot: 0,
  };
  const keys = ["acomptePct", "delaiJours", "portUnique", "portParLot"] as const;
  for (const key of keys) {
    const val = clampNum(raw[key], key);
    if (val === null) {
      return {
        ok: false,
        verdict: { niveau: "bad", texte: "Vérifiez le champ « " + NOMS[key] + " » : valeur manquante ou hors limites." },
      };
    }
    v[key] = val;
  }
  if (Math.floor(v.delaiJours) !== v.delaiJours) {
    return {
      ok: false,
      verdict: { niveau: "bad", texte: "Le délai de paiement doit être un nombre entier de jours entre 0 et 60." },
    };
  }
  const lots: Array<{ idx: number; nom: string; htC: number; dt: Date; iso: string; fonc: FonctionnelKey }> = [];
  for (let i = 1; i <= N; i++) {
    const nom = clean(raw["nom" + i]);
    const ht = clampNum(raw["ht" + i], "ht" + i);
    if (ht === null) {
      return {
        ok: false,
        verdict: { niveau: "bad", texte: "Vérifiez le champ « " + NOMS["ht" + i] + " » : valeur manquante ou hors limites." },
      };
    }
    const dStr = String(raw["date" + i] === undefined || raw["date" + i] === null ? "" : raw["date" + i]).trim();
    const foncRaw = raw["fonc" + i];
    const fonc: FonctionnelKey = own(FONCTIONNEL, foncRaw) ? foncRaw : "oui";
    if (!nom && ht === 0 && !dStr) continue;
    const dt = parseIsoDate(dStr);
    if (!dt) {
      return {
        ok: false,
        verdict: { niveau: "bad", texte: "Renseignez une date de livraison valide (AAAA-MM-JJ) pour le lot " + i + "." },
      };
    }
    if (ht <= 0) {
      return {
        ok: false,
        verdict: { niveau: "bad", texte: "Le montant HT du lot " + i + " doit être supérieur à 0 €." },
      };
    }
    lots.push({ idx: i, nom: nom || "Lot " + i, htC: toCents(ht), dt, iso: fmtIso(dt), fonc });
  }
  if (lots.length === 0) {
    return {
      ok: false,
      verdict: { niveau: "bad", texte: "Ajoutez au moins un lot avec un montant HT et une date de livraison." },
    };
  }
  lots.sort((a, b) => a.dt.getTime() - b.dt.getTime() || a.idx - b.idx);

  let totalC = 0;
  for (const lot of lots) totalC += lot.htC;
  const acompteTotalC = Math.round((totalC * v.acomptePct) / 100);
  const soldeTotalC = totalC - acompteTotalC;

  let acompteRestant = acompteTotalC;
  const lastDt = lots[lots.length - 1]!.dt;
  const echUnique = addDays(lastDt, v.delaiJours);

  const lignes: LigneLot[] = [];
  let hasNeg = false;
  let hasNonFonc = false;
  let bloqueC = 0;
  let pondNum = 0;

  for (let b = 0; b < lots.length; b++) {
    const l = lots[b]!;
    let impC = 0;
    if (v.imputation === "prorata") {
      if (b === lots.length - 1) {
        impC = acompteRestant;
      } else {
        impC = Math.round((l.htC * v.acomptePct) / 100);
        acompteRestant -= impC;
      }
    } else if (v.imputation === "premier") {
      impC = Math.min(l.htC, acompteRestant);
      acompteRestant -= impC;
    } else if (b === lots.length - 1) {
      impC = acompteTotalC;
    }
    const netC = l.htC - impC;
    if (netC < 0) hasNeg = true;
    if (l.fonc === "non") hasNonFonc = true;
    const echLot = addDays(l.dt, v.delaiJours);
    const decalJ = diffDays(echUnique, echLot);
    if (decalJ > 0 && netC > 0) {
      bloqueC += netC;
      pondNum += netC * decalJ;
    }
    lignes.push({
      nom: l.nom,
      htC: l.htC,
      partPct: (l.htC * 100) / totalC,
      impC,
      netC,
      iso: l.iso,
      dateTxt: fmtDate(l.dt),
      echTxt: fmtDate(echLot),
      echIso: fmtIso(echLot),
      decalJ,
      fonc: l.fonc,
    });
  }

  const decalMoyen = bloqueC > 0 ? Math.round((pondNum / bloqueC) * 100) / 100 : 0;
  const partBloqueeSolde = soldeTotalC > 0 ? (bloqueC * 100) / soldeTotalC : 0;
  const partBloqueeDevis = totalC > 0 ? (bloqueC * 100) / totalC : 0;

  const portUniqueC = toCents(v.portUnique);
  const portTotalPartielC = toCents(v.portParLot) * lots.length;
  const surcoutPortC = Math.max(0, portTotalPartielC - portUniqueC);
  const portQui =
    v.origine === "client"
      ? "Surcoût imputable au client si la clause du devis prévoit la refacturation des passages supplémentaires."
      : "Surcoût en principe à la charge du fournisseur (découpage lié à un retard ou une rupture fournisseur).";

  let niveau = "ok";
  const raisons: string[] = [];
  if (v.clause === "muet") {
    niveau = "bad";
    raisons.push(
      "Votre devis ne prévoit pas les livraisons partielles : en vertu de l'article 1342-4 du code civil, le client peut refuser un premier lot ou refuser de payer avant livraison complète.",
    );
  } else if (v.clause === "liv_seule") {
    niveau = "warn";
    raisons.push(
      "Le devis évoque la livraison partielle mais ne parle pas de facturation partielle : la comptabilité du client peut bloquer la facture jusqu'au dernier lot.",
    );
  } else {
    raisons.push(
      "Le devis autorise la livraison et la facturation partielles : chaque lot livré ouvre le principe de facturation dès la livraison (article L. 441-9 du code de commerce).",
    );
  }
  if (hasNeg) {
    niveau = "bad";
    raisons.push(
      "Attention : le mode d'imputation de l'acompte crée une facture négative sur au moins un lot. Passez à une imputation au prorata.",
    );
  }
  if (hasNonFonc) {
    if (niveau === "ok") niveau = "warn";
    raisons.push(
      "Au moins un lot n'est pas utilisable seul : le client peut invoquer l'exception d'inexécution (article 1219 du code civil) pour suspendre son règlement.",
    );
  }

  const resumeLines = [
    "Devis total : " + eur(totalC) + " HT (" + lots.length + " lot" + (lots.length > 1 ? "s" : "") + ")",
    "Acompte (" + formatPct(v.acomptePct) + ") : " + eur(acompteTotalC) + " HT · Solde à facturer : " + eur(soldeTotalC) + " HT",
    "Imputation de l'acompte : " + IMPUTATION[v.imputation],
    "Délai de paiement : " + v.delaiJours + " jours date de facture",
    "Montant livré avant le dernier lot exposé au blocage : " +
      eur(bloqueC) +
      " HT (" +
      pct(partBloqueeSolde) +
      " du solde, " +
      pct(partBloqueeDevis) +
      " du devis)",
    "Décalage moyen pondéré si facturation bloquée jusqu'au dernier lot : " +
      decalMoyen.toFixed(2).replace(".", ",") +
      " jours (échéance unique le " +
      fmtDate(echUnique) +
      ")",
    "Surcoût estimé de transport (" + lots.length + " passages au lieu de 1) : " + eur(surcoutPortC) + " HT",
  ];

  const impPhrase =
    v.imputation === "prorata"
      ? "L'acompte de " + formatPct(v.acomptePct) + " versé à la commande s'impute au prorata du montant HT de chaque facture partielle."
      : v.imputation === "premier"
        ? "L'acompte de " +
          formatPct(v.acomptePct) +
          " versé à la commande s'impute sur la première facture partielle (avec report éventuel du reliquat d'acompte sur la suivante)."
        : "L'acompte de " + formatPct(v.acomptePct) + " versé à la commande s'impute sur la dernière facture de solde.";

  const portPhrase =
    v.origine === "client"
      ? "Le découpage en " +
        lots.length +
        " livraisons étant demandé par le client, les frais de transport des passages supplémentaires sont facturés au tarif de " +
        eur(toCents(v.portParLot)) +
        " HT par expédition additionnelle."
      : "Si le découpage résulte d'une indisponibilité temporaire imputable au fournisseur, le surcoût de transport du reliquat reste à la charge du fournisseur ; s'il résulte d'une demande du client, chaque passage supplémentaire est facturé " +
        eur(toCents(v.portParLot)) +
        " HT.";

  const clauseTxt =
    "Livraisons et facturations partielles.\n" +
    "Les livraisons partielles portant sur des lots fonctionnels utilisables séparément sont autorisées. " +
    "Chaque livraison partielle fait l'objet d'un bon de livraison précisant les quantités livrées et le reliquat restant à livrer, " +
    "ainsi que d'une facture partielle émise dès la réalisation de la livraison sur la base des prix unitaires du devis. " +
    impPhrase +
    " " +
    "Le délai de règlement convenu (" +
    v.delaiJours +
    " jours à compter de la date d'émission de chaque facture) s'applique à chaque facture partielle. " +
    portPhrase;

  const premierLot = lignes[0]!;
  const dernierLot = lignes[lignes.length - 1]!;
  const messageTxt =
    "Bonjour,\n\n" +
    "Sur votre commande de " +
    eur(totalC) +
    " HT, le " +
    premierLot.nom +
    " (" +
    eur(premierLot.htC) +
    " HT) est prêt à partir pour le " +
    premierLot.dateTxt +
    ". " +
    (lots.length > 1
      ? "Le dernier lot (" + dernierLot.nom + ", " + eur(dernierLot.htC) + " HT) est prévu pour le " + dernierLot.dateTxt + ".\n\n"
      : "\n\n") +
    "Pour ne pas retarder la mise en service de votre site, nous vous proposons de livrer les lots prêts au fur et à mesure" +
    (v.origine === "fournisseur" ? ", sans frais de port supplémentaires à votre charge pour le reliquat," : "") +
    " et d'émettre une facture partielle à chaque livraison (après imputation de l'acompte de " +
    formatPct(v.acomptePct) +
    ", soit " +
    eur(premierLot.netC) +
    " HT sur le premier lot, payable à " +
    v.delaiJours +
    " jours).\n\n" +
    "Pouvez-vous nous confirmer votre accord par retour de courriel afin que nous lancions l'expédition ?\n\nCordialement,";

  return {
    ok: true,
    v,
    totalC,
    acompteTotalC,
    soldeTotalC,
    bloqueC,
    decalMoyen,
    partBloqueeSolde,
    partBloqueeDevis,
    surcoutPortC,
    portQui,
    echUniqueTxt: fmtDate(echUnique),
    hasNeg,
    hasNonFonc,
    lignes,
    verdict: { niveau, texte: raisons.join(" ") },
    resume: resumeLines.join("\n"),
    clause: clauseTxt,
    message: messageTxt,
  };
}
