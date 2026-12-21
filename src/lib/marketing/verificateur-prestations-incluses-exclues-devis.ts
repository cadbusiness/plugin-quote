export const SLUG = "verificateur-prestations-incluses-exclues-devis";
export const N = 10;

export const DEMANDE = {
  oui: "Demandée par le client",
  non: "Pas demandée",
  inconnu: "On ne sait pas",
} as const;

export const ETAT = {
  inclus: "Écrite comme incluse",
  exclu: "Écrite comme exclue",
  absent: "Pas écrite du tout",
  vague: "Formule vague (installation complète, ensemble terminé, etc.)",
} as const;

export const CONTRAT = {
  gre: "Contrat de gré à gré (négocié)",
  adhesion: "Contrat d'adhésion (conditions non négociables proposées par une partie)",
  inconnu: "On ne sait pas",
} as const;

export const LABEL_SETS = { contrat: CONTRAT };

export const POSTES_DEFAUT: ReadonlyArray<readonly [string, string, string, string]> = [
  ["Fourniture et pose du rayonnage", "oui", "inclus", "0"],
  ["Plans d'implantation", "oui", "inclus", "0"],
  ["Livraison sur site", "oui", "vague", "0"],
  ["Déchargement et moyens de levage", "oui", "absent", "640"],
  ["Raccordement électrique de l'éclairage des allées", "oui", "absent", "1200"],
  ["Dépose et évacuation de l'ancien rayonnage", "oui", "absent", "1600"],
  ["Évacuation des emballages et déchets de pose", "oui", "absent", "290"],
  ["Scellement et reprise du sol", "non", "absent", "850"],
  ["Mise en service et contrôle de charge", "non", "absent", "380"],
  ["Formation des magasiniers", "non", "exclu", "480"],
];

export const SEL_IDS = ["contrat"];
export const NUM_IDS = ["montant"];
export const DATE_IDS: string[] = [];
for (let i = 1; i <= N; i++) {
  SEL_IDS.push("dem" + i, "etat" + i);
  NUM_IDS.push("cout" + i);
}

export const NUM_BOUNDS: Record<string, [number, number, string]> = {
  montant: [0, 100000000, "18400"],
};
for (let j = 1; j <= N; j++) NUM_BOUNDS["cout" + j] = [0, 100000000, POSTES_DEFAUT[j - 1]![3]];

export const DEFAULTS: Record<string, string> = { montant: "18400", contrat: "gre" };
POSTES_DEFAUT.forEach((poste, index) => {
  const i = index + 1;
  DEFAULTS["nom" + i] = poste[0];
  DEFAULTS["dem" + i] = poste[1];
  DEFAULTS["etat" + i] = poste[2];
  DEFAULTS["cout" + i] = poste[3];
});

export const CAT_LABELS = {
  inclus: "Inclus",
  exclu: "Exclu",
  fort: "Risque fort",
  moyen: "Risque moyen",
  faible: "Risque faible",
} as const;

type DemandeKey = keyof typeof DEMANDE;
type EtatKey = keyof typeof ETAT;
type ContratKey = keyof typeof CONTRAT;
type Cat = keyof typeof CAT_LABELS;

export type LignePoste = {
  i: number;
  nom: string;
  cat: Cat;
  niveau: string;
  coutC: number;
  note: string;
  dem: DemandeKey;
  etat: EtatKey;
};

export type ResultatPrestations = {
  ok: boolean;
  v?: { contrat: ContratKey };
  postes?: Array<{ i: number; nom: string; dem: DemandeKey; etat: EtatKey; coutC: number }>;
  lignes: LignePoste[];
  montantC?: number;
  fortC?: number;
  moyenC?: number;
  faibleC?: number;
  nbFort?: number;
  nbMoyen?: number;
  nbFaible?: number;
  nbInclus?: number;
  nbExclu?: number;
  nbVides?: number;
  nbPostes?: number;
  exposeC?: number;
  partBp?: number | null;
  partFortBp?: number | null;
  verdict: { niveau: string; texte: string };
  resume?: string;
  clause?: string;
  message?: string;
  interpretation?: string;
};

function own(set: object, k: unknown): k is string {
  return typeof k === "string" && Object.prototype.hasOwnProperty.call(set, k);
}

function clampNum(x: unknown, k: string): number | null {
  if (x === undefined || x === null) return null;
  const s = String(x).trim().replace(",", ".");
  if (s === "" || !/^-?\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  if (!isFinite(n)) return null;
  const b = NUM_BOUNDS[k];
  if (!b || n < b[0] || n > b[1]) return null;
  return n;
}

function toCents(n: number) {
  return Math.round(n * 100);
}

function divRound(num: number, den: number) {
  return Math.floor((2 * num + den) / (2 * den));
}

export function eur(c: number) {
  const neg = c < 0;
  c = Math.abs(c);
  const e = Math.floor(c / 100);
  const ct = c % 100;
  const s = String(e).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (neg ? "-" : "") + s + "," + (ct < 10 ? "0" : "") + ct + " €";
}

export function pct(bp: number) {
  const s = (bp / 100).toFixed(2).replace(".", ",");
  return s + " %";
}

function clean(s: unknown) {
  return String(s === undefined || s === null ? "" : s)
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 90);
}

export function compute(raw: Record<string, string | undefined> = {}): ResultatPrestations {
  const contrat: ContratKey = own(LABEL_SETS.contrat, raw.contrat) ? (raw.contrat as ContratKey) : "gre";
  const v = { contrat };
  const montant = clampNum(raw.montant, "montant");
  if (montant === null) {
    return { ok: false, lignes: [], verdict: { niveau: "bad", texte: "Vérifiez le champ « montant du devis » : valeur manquante ou hors limites." } };
  }
  const postes: Array<{ i: number; nom: string; dem: DemandeKey; etat: EtatKey; coutC: number }> = [];
  for (let i = 1; i <= N; i++) {
    const nom = clean(raw["nom" + i]);
    const dem: DemandeKey = own(DEMANDE, raw["dem" + i]) ? (raw["dem" + i] as DemandeKey) : "inconnu";
    const etat: EtatKey = own(ETAT, raw["etat" + i]) ? (raw["etat" + i] as EtatKey) : "absent";
    const c = clampNum(raw["cout" + i], "cout" + i);
    if (c === null) {
      return {
        ok: false,
        lignes: [],
        verdict: { niveau: "bad", texte: "Vérifiez le champ « coût estimé du poste " + i + " » : valeur manquante ou hors limites." },
      };
    }
    if (!nom && dem === "inconnu" && etat === "absent" && c === 0) continue;
    postes.push({ i, nom: nom || "Poste " + i, dem, etat, coutC: toCents(c) });
  }
  const r: ResultatPrestations = { ok: true, v, postes, lignes: [], verdict: { niveau: "ok", texte: "" } };
  const M = toCents(montant);
  r.montantC = M;
  let fort = 0;
  let moyen = 0;
  let faible = 0;
  let nbFort = 0;
  let nbMoyen = 0;
  let nbFaible = 0;
  let nbInclus = 0;
  let nbExclu = 0;
  let nbVides = 0;
  postes.forEach((p) => {
    let cat: Cat;
    let niveau: string | undefined;
    let note: string;
    if (p.etat === "inclus") {
      cat = "inclus";
      nbInclus++;
      note = "Écrite comme incluse : elle fait partie du prix, sauf avenant accepté.";
    } else if (p.etat === "exclu") {
      cat = "exclu";
      nbExclu++;
      note =
        p.dem === "oui"
          ? "Écrite comme exclue alors que le client l'avait demandée : vérifiez qu'il a bien lu la ligne avant d'accepter."
          : "Écrite comme exclue : clair.";
    } else {
      nbVides++;
      const quoi = p.etat === "vague" ? "Formule vague" : "Rien d'écrit";
      if (p.dem === "oui") {
        cat = "fort";
        fort += p.coutC;
        nbFort++;
        niveau = "bad";
        note = quoi + ", alors que le client l'avait demandée : le risque le plus fort, le juge cherchera la commune intention (article 1188).";
      } else if (p.dem === "inconnu") {
        cat = "moyen";
        moyen += p.coutC;
        nbMoyen++;
        niveau = "warn";
        note = quoi + ", et on ne sait pas si le client l'attendait : à clarifier par écrit.";
      } else {
        cat = "faible";
        faible += p.coutC;
        nbFaible++;
        niveau = "warn";
        note = quoi + ", mais pas demandée : risque plus faible, à écrire quand même si le poste revient souvent.";
      }
    }
    r.lignes.push({ i: p.i, nom: p.nom, cat, niveau: niveau || (cat === "inclus" ? "ok" : "ok"), coutC: p.coutC, note, dem: p.dem, etat: p.etat });
  });
  r.fortC = fort;
  r.moyenC = moyen;
  r.faibleC = faible;
  r.nbFort = nbFort;
  r.nbMoyen = nbMoyen;
  r.nbFaible = nbFaible;
  r.nbInclus = nbInclus;
  r.nbExclu = nbExclu;
  r.nbVides = nbVides;
  r.nbPostes = postes.length;
  r.exposeC = fort + moyen;
  r.partBp = M > 0 ? divRound(r.exposeC * 10000, M) : null;
  r.partFortBp = M > 0 ? divRound(fort * 10000, M) : null;
  let niveau: string;
  let texte: string;
  if (postes.length === 0) {
    niveau = "neutral";
    texte = "Aucun poste saisi.";
  } else if (nbFort > 0) {
    niveau = "bad";
    texte =
      nbFort +
      (nbFort > 1 ? " postes demandés par le client ne sont" : " poste demandé par le client n'est") +
      " ni inclus ni exclu clairement dans le devis : " +
      eur(fort) +
      " HT en jeu sur ces postes.";
  } else if (nbMoyen > 0) {
    niveau = "warn";
    texte =
      "Aucun poste demandé n'est flou, mais " +
      nbMoyen +
      (nbMoyen > 1 ? " postes restent" : " poste reste") +
      " sans mention claire sans qu'on sache si le client les attend.";
  } else if (nbFaible > 0) {
    niveau = "warn";
    texte =
      "Les postes demandés sont clairs. " +
      nbFaible +
      (nbFaible > 1 ? " postes non demandés ne sont" : " poste non demandé n'est") +
      " pas mentionné" +
      (nbFaible > 1 ? "s" : "") +
      " : à écrire s'ils reviennent souvent.";
  } else {
    niveau = "ok";
    texte = "Chaque poste saisi est écrit comme inclus ou comme exclu. Relisez quand même les formules générales du devis et de vos conditions.";
  }
  r.verdict = { niveau, texte };
  r.resume = [
    "Montant du devis : " + eur(M) + " HT",
    "Postes saisis : " + postes.length + " (inclus : " + nbInclus + ", exclus : " + nbExclu + ", sans mention claire : " + nbVides + ")",
    "Risque fort (demandé, pas écrit clairement) : " + nbFort + " poste(s), " + eur(fort) + " HT",
    "Risque moyen (demande inconnue, pas écrit clairement) : " + nbMoyen + " poste(s), " + eur(moyen) + " HT",
    "Risque faible (non demandé, pas écrit clairement) : " + nbFaible + " poste(s), " + eur(faible) + " HT",
    "Montant exposé (fort + moyen) : " + eur(r.exposeC) + " HT" + (r.partBp === null ? "" : ", soit " + pct(r.partBp) + " du devis"),
  ].join("\n");
  const inc: string[] = [];
  const exc: string[] = [];
  const flou: string[] = [];
  r.lignes.forEach((l) => {
    if (l.cat === "inclus") inc.push(l.nom);
    else if (l.cat === "exclu") exc.push(l.nom);
    else flou.push(l.nom + (l.cat === "fort" ? " (demandé par le client)" : ""));
  });
  const aPreciser: string[] = [];
  r.lignes.forEach((l) => {
    if (l.cat !== "inclus" && l.cat !== "exclu") aPreciser.push(l.nom);
  });
  r.clause =
    "Limites de fourniture.\nSont compris dans le prix : " +
    (inc.length ? inc.join(" ; ") : "[liste]") +
    ".\nNe sont pas compris : " +
    (exc.length ? exc.join(" ; ") : "[liste]") +
    ", sauf ligne ajoutée au devis ou avenant écrit accepté par les deux parties." +
    (aPreciser.length ? "\nPostes à trancher avant l'envoi, puis à ranger dans l'une des deux listes : " + aPreciser.join(" ; ") + "." : "") +
    "\nToute prestation demandée en cours d'exécution et non comprise dans la liste des prestations comprises fait l'objet d'un devis complémentaire avant d'être réalisée.";
  let msg = "Bonjour,\n\nAvant de lancer la commande, nous vous proposons de préciser par écrit ce que comprend notre devis";
  if (flou.length) msg += ", car certains postes n'y sont pas indiqués clairement : " + flou.join(", ") + ".";
  else msg += ".";
  msg +=
    "\n\nMerci de nous confirmer par retour la liste des prestations comprises et celle des prestations à votre charge, pour que nous ajoutions une ligne ou un devis complémentaire si besoin.\n\nCordialement";
  r.message = msg;
  if (v.contrat === "adhesion") {
    r.interpretation =
      "Contrat d'adhésion : dans le doute, il s'interprète contre celui qui l'a proposé (article 1190). Si vos conditions non négociables sont floues sur un poste, le doute peut jouer contre vous.";
  } else if (v.contrat === "gre") {
    r.interpretation =
      "Contrat de gré à gré : dans le doute, il s'interprète contre le créancier et en faveur du débiteur (article 1190). Pour une prestation à faire, le débiteur est celui qui la doit, donc souvent le fournisseur.";
  } else {
    r.interpretation = "Type de contrat inconnu : l'article 1190 distingue le contrat de gré à gré et le contrat d'adhésion.";
  }
  return r;
}
