export const SLUG = "calculateur-devis-location-materiel-professionnel";

export const UNITE_JOURS_OPTS = {
  ouvres: "Jours ouvrés (lundi au vendredi)",
  calendaires: "Jours calendaires (7 j/7)",
} as const;

export const LABEL_SETS = {
  uniteJours: UNITE_JOURS_OPTS,
};

export const NUM_IDS = [
  "tarifJour",
  "quantite",
  "jours",
  "remisePct",
  "forfaitHeuresJour",
  "brisPct",
  "franchiseHt",
  "transportAr",
  "tauxTva",
  "depotGarantie",
  "joursRetard",
  "majorationRetardPct",
  "heuresSup",
  "tarifHeureSup",
  "forfaitNettoyage",
  "carburantManquantHt",
  "contratsAn",
  "partDepassementPct",
] as const;

export const SEL_IDS = ["uniteJours"] as const;

export const NUM_BOUNDS: Record<string, [number, number, string]> = {
  tarifJour: [0, Number.POSITIVE_INFINITY, "380"],
  quantite: [1, Number.POSITIVE_INFINITY, "1"],
  jours: [1, Number.POSITIVE_INFINITY, "10"],
  remisePct: [0, 100, "10"],
  forfaitHeuresJour: [1, 24, "8"],
  brisPct: [0, 100, "10"],
  franchiseHt: [0, Number.POSITIVE_INFINITY, "1200"],
  transportAr: [0, Number.POSITIVE_INFINITY, "480"],
  tauxTva: [0, 100, "20"],
  depotGarantie: [0, Number.POSITIVE_INFINITY, "3000"],
  joursRetard: [0, Number.POSITIVE_INFINITY, "2"],
  majorationRetardPct: [0, Number.POSITIVE_INFINITY, "20"],
  heuresSup: [0, Number.POSITIVE_INFINITY, "6"],
  tarifHeureSup: [0, Number.POSITIVE_INFINITY, "35"],
  forfaitNettoyage: [0, Number.POSITIVE_INFINITY, "95"],
  carburantManquantHt: [0, Number.POSITIVE_INFINITY, "144"],
  contratsAn: [0, Number.POSITIVE_INFINITY, "40"],
  partDepassementPct: [0, 100, "30"],
};

export const DEFAULTS: Record<string, string> = {
  tarifJour: "380",
  quantite: "1",
  jours: "10",
  uniteJours: "ouvres",
  remisePct: "10",
  forfaitHeuresJour: "8",
  brisPct: "10",
  franchiseHt: "1200",
  transportAr: "480",
  tauxTva: "20",
  depotGarantie: "3000",
  joursRetard: "2",
  majorationRetardPct: "20",
  heuresSup: "6",
  tarifHeureSup: "35",
  forfaitNettoyage: "95",
  carburantManquantHt: "144",
  contratsAn: "40",
  partDepassementPct: "30",
};

export type LocationInput = Record<string, string | number | undefined>;

export type LocationValues = {
  tarifJour: number;
  quantite: number;
  jours: number;
  uniteJours: "ouvres" | "calendaires";
  remisePct: number;
  forfaitHeuresJour: number;
  brisPct: number;
  franchiseHt: number;
  transportAr: number;
  tauxTva: number;
  depotGarantie: number;
  joursRetard: number;
  majorationRetardPct: number;
  heuresSup: number;
  tarifHeureSup: number;
  forfaitNettoyage: number;
  carburantManquantHt: number;
  contratsAn: number;
  partDepassementPct: number;
};

export type LocationComputed = {
  loyerBrutHt: number;
  remiseHt: number;
  loyerNetHt: number;
  brisHt: number;
  franchiseHt: number;
  transportAr: number;
  totalDevisHt: number;
  tvaDevis: number;
  totalDevisTtc: number;
  depotGarantie: number;
  tarifJourRetard: number;
  retardHt: number;
  heuresSupHt: number;
  autresSupHt: number;
  totalSupHt: number;
  tvaSup: number;
  totalSupTtc: number;
  totalFinalHt: number;
  totalFinalTtc: number;
  couvertureDepot: boolean;
  resteDepotARestituer: number;
  soldeRestantAPayer: number;
  dossiersTouchesAn: number;
  manqueAGagnerAnHt: number;
};

export type LocationResult = LocationComputed & {
  ok: true;
  v: LocationValues;
  clause: string;
  alerte: string;
};

function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function parseLoose(v: unknown) {
  if (v === null || v === undefined || String(v).trim() === "") return 0;
  const n = Number(String(v).trim().replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

export function fmtNum(n: number) {
  const rounded = round2(n);
  const neg = rounded < 0;
  const abs = Math.abs(rounded);
  const asInt = Number.isInteger(abs);
  const raw = asInt ? String(abs) : abs.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  const parts = raw.split(".");
  parts[0] = (parts[0] ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const body = parts[1] ? parts[0] + "," + parts[1] : (parts[0] ?? "0");
  return (neg ? "-" : "") + body;
}

export function fmtEur(n: number) {
  const rounded = round2(n);
  const neg = rounded < 0;
  const fixed = Math.abs(rounded).toFixed(2);
  const parts = fixed.split(".");
  parts[0] = (parts[0] ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (neg ? "-" : "") + parts[0] + "," + (parts[1] ?? "00") + " €";
}

export function fmtDays(n: number) {
  const rounded = round2(n);
  if (Number.isInteger(rounded)) return String(rounded);
  return String(rounded).replace(".", ",");
}

export function fmtPct(n: number) {
  return fmtNum(n) + " %";
}

export const eur = fmtEur;
export const pct = fmtPct;

function uniteLabel(unite: "ouvres" | "calendaires", jours: number) {
  if (unite === "calendaires") return jours > 1 ? "jours calendaires" : "jour calendaire";
  return jours > 1 ? "jours ouvrés" : "jour ouvré";
}

export function computeLocation(p: LocationInput): LocationComputed {
  const tarifJour = Math.max(0, parseLoose(p.tarifJour) || 0);
  const quantite = Math.max(1, Math.round(parseLoose(p.quantite) || 1));
  const jours = Math.max(1, Math.round(parseLoose(p.jours) || 1));
  const remisePct = Math.min(100, Math.max(0, parseLoose(p.remisePct) || 0));
  const brisPct = Math.min(100, Math.max(0, parseLoose(p.brisPct) || 0));
  const franchiseHt = Math.max(0, parseLoose(p.franchiseHt) || 0);
  const transportAr = Math.max(0, parseLoose(p.transportAr) || 0);
  const tauxTva = Math.min(100, Math.max(0, parseLoose(p.tauxTva) || 0));
  const depotGarantie = Math.max(0, parseLoose(p.depotGarantie) || 0);

  const joursRetard = Math.max(0, Math.round(parseLoose(p.joursRetard) || 0));
  const majorationRetardPct = Math.max(0, parseLoose(p.majorationRetardPct) || 0);
  const heuresSup = Math.max(0, parseLoose(p.heuresSup) || 0);
  const tarifHeureSup = Math.max(0, parseLoose(p.tarifHeureSup) || 0);
  const forfaitNettoyage = Math.max(0, parseLoose(p.forfaitNettoyage) || 0);
  const carburantManquantHt = Math.max(0, parseLoose(p.carburantManquantHt) || 0);

  const contratsAn = Math.max(0, Math.round(parseLoose(p.contratsAn) || 0));
  const partDepassementPct = Math.min(100, Math.max(0, parseLoose(p.partDepassementPct) || 0));

  const loyerBrutHt = round2(tarifJour * quantite * jours);
  const remiseHt = round2(loyerBrutHt * (remisePct / 100));
  const loyerNetHt = round2(loyerBrutHt - remiseHt);
  const brisHt = round2(loyerNetHt * (brisPct / 100));
  const totalDevisHt = round2(loyerNetHt + brisHt + transportAr);
  const tvaDevis = round2(totalDevisHt * (tauxTva / 100));
  const totalDevisTtc = round2(totalDevisHt + tvaDevis);

  const tarifJourRetard = round2(tarifJour * quantite * (1 + majorationRetardPct / 100));
  const retardHt = round2(joursRetard * tarifJourRetard);
  const heuresSupHt = round2(heuresSup * tarifHeureSup);
  const autresSupHt = round2(forfaitNettoyage + carburantManquantHt);
  const totalSupHt = round2(retardHt + heuresSupHt + autresSupHt);
  const tvaSup = round2(totalSupHt * (tauxTva / 100));
  const totalSupTtc = round2(totalSupHt + tvaSup);

  const totalFinalHt = round2(totalDevisHt + totalSupHt);
  const totalFinalTtc = round2(totalDevisTtc + totalSupTtc);

  const couvertureDepot = depotGarantie >= totalSupTtc;
  const resteDepotARestituer = round2(Math.max(0, depotGarantie - totalSupTtc));
  const soldeRestantAPayer = round2(Math.max(0, totalSupTtc - depotGarantie));

  const dossiersTouchesAn = Math.round(contratsAn * (partDepassementPct / 100));
  const manqueAGagnerAnHt = round2(dossiersTouchesAn * totalSupHt);

  return {
    loyerBrutHt,
    remiseHt,
    loyerNetHt,
    brisHt,
    franchiseHt: round2(franchiseHt),
    transportAr: round2(transportAr),
    totalDevisHt,
    tvaDevis,
    totalDevisTtc,
    depotGarantie: round2(depotGarantie),
    tarifJourRetard,
    retardHt,
    heuresSupHt,
    autresSupHt,
    totalSupHt,
    tvaSup,
    totalSupTtc,
    totalFinalHt,
    totalFinalTtc,
    couvertureDepot,
    resteDepotARestituer,
    soldeRestantAPayer,
    dossiersTouchesAn,
    manqueAGagnerAnHt,
  };
}

export function readValues(p: LocationInput): LocationValues {
  const uniteJours = p.uniteJours === "calendaires" ? "calendaires" : "ouvres";
  return {
    tarifJour: Math.max(0, parseLoose(p.tarifJour) || 0),
    quantite: Math.max(1, Math.round(parseLoose(p.quantite) || 1)),
    jours: Math.max(1, Math.round(parseLoose(p.jours) || 1)),
    uniteJours,
    remisePct: Math.min(100, Math.max(0, parseLoose(p.remisePct) || 0)),
    forfaitHeuresJour: Math.max(1, Math.min(24, Math.round(parseLoose(p.forfaitHeuresJour) || 8))),
    brisPct: Math.min(100, Math.max(0, parseLoose(p.brisPct) || 0)),
    franchiseHt: Math.max(0, parseLoose(p.franchiseHt) || 0),
    transportAr: Math.max(0, parseLoose(p.transportAr) || 0),
    tauxTva: Math.min(100, Math.max(0, parseLoose(p.tauxTva) || 0)),
    depotGarantie: Math.max(0, parseLoose(p.depotGarantie) || 0),
    joursRetard: Math.max(0, Math.round(parseLoose(p.joursRetard) || 0)),
    majorationRetardPct: Math.max(0, parseLoose(p.majorationRetardPct) || 0),
    heuresSup: Math.max(0, parseLoose(p.heuresSup) || 0),
    tarifHeureSup: Math.max(0, parseLoose(p.tarifHeureSup) || 0),
    forfaitNettoyage: Math.max(0, parseLoose(p.forfaitNettoyage) || 0),
    carburantManquantHt: Math.max(0, parseLoose(p.carburantManquantHt) || 0),
    contratsAn: Math.max(0, Math.round(parseLoose(p.contratsAn) || 0)),
    partDepassementPct: Math.min(100, Math.max(0, parseLoose(p.partDepassementPct) || 0)),
  };
}

export function buildClause(p: LocationInput, r: LocationComputed) {
  const v = readValues(p);
  const unite = uniteLabel(v.uniteJours, v.jours);
  const unites = v.quantite > 1 ? v.quantite + " unités" : v.quantite + " unité";
  return [
    "CONDITIONS PARTICULIÈRES DE LOCATION DE MATÉRIEL PROFESSIONNEL",
    "1. Durée et décompte : location consentie pour " +
      fmtDays(v.jours) +
      " " +
      unite +
      " (" +
      unites +
      "), incluant un forfait d'utilisation de " +
      fmtDays(v.forfaitHeuresJour) +
      " h/jour à l'horamètre. Toute heure supplémentaire est facturée " +
      fmtEur(v.tarifHeureSup) +
      " HT/h.",
    "2. Loyer, bris de machine et TVA : loyer net de " +
      fmtEur(r.loyerNetHt) +
      " HT, contribution bris de machine (" +
      fmtPct(v.brisPct) +
      ") de " +
      fmtEur(r.brisHt) +
      " HT (franchise " +
      fmtEur(r.franchiseHt) +
      " HT par sinistre, hors faute lourde, opérateur non habilité, vol sans effraction et pneumatiques), transport aller-retour " +
      fmtEur(r.transportAr) +
      " HT. Total devis : " +
      fmtEur(r.totalDevisHt) +
      " HT (" +
      fmtEur(r.totalDevisTtc) +
      " TTC, TVA " +
      fmtPct(v.tauxTva) +
      ").",
    "3. Dépôt de garantie (hors TVA) : " +
      fmtEur(r.depotGarantie) +
      ", remis avant mise à disposition et restitué sous 8 jours ouvrés après retour conforme et règlement intégral, déduction faite sur justificatifs des éventuels suppléments, franchise ou réparations.",
    "4. État contradictoire et restitution (art. 1730 à 1732 du code civil) : un procès-verbal contradictoire avec relevé d'horamètre et photos datées est signé au départ et au retour. Toute prolongation exige un accord écrit 24 h ouvrées avant l'échéance. Tout jour de retard non autorisé est facturé au tarif plein sans remise majoré de " +
      fmtPct(v.majorationRetardPct) +
      " (" +
      fmtEur(r.tarifJourRetard) +
      " HT/jour).",
  ].join("\n\n");
}

export function buildAlerte(r: LocationComputed) {
  if (r.couvertureDepot) {
    return (
      "Le dépôt de garantie (" +
      fmtEur(r.depotGarantie) +
      ") couvre intégralement le scénario de dépassement (" +
      fmtEur(r.totalSupTtc) +
      " TTC). Solde à restituer après justificatifs : " +
      fmtEur(r.resteDepotARestituer) +
      "."
    );
  }
  return (
    "Attention : le scénario de dépassement (" +
    fmtEur(r.totalSupTtc) +
    " TTC) dépasse le dépôt de garantie de " +
    fmtEur(r.soldeRestantAPayer) +
    ". Pensez à relever la caution ou facturer un acompte."
  );
}

export function compute(raw: LocationInput): LocationResult {
  const src = raw || {};
  const v = readValues(src);
  const computed = computeLocation(src);
  return {
    ok: true,
    v,
    ...computed,
    clause: buildClause(src, computed),
    alerte: buildAlerte(computed),
  };
}
