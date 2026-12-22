export const SLUG = "calculateur-eco-participation-deee-pmcb-devis";

export const TYPE_DEEE_OPTS = {
  menager: "EEE ménager (affichage séparé, réfaction interdite)",
  pro: "EEE professionnel",
} as const;

export const LABEL_SETS = {
  typeDeee: TYPE_DEEE_OPTS,
};

export const NUM_IDS = [
  "qteDeee",
  "prixDeee",
  "ecoDeee",
  "qtePmcb",
  "prixPmcb",
  "ecoPmcb",
  "tauxTva",
  "remisePct",
  "devisAn",
  "partOublieePct",
] as const;

export const SEL_IDS = ["typeDeee"] as const;

export const NUM_BOUNDS: Record<string, [number, number, string]> = {
  qteDeee: [0, Number.POSITIVE_INFINITY, "60"],
  prixDeee: [0, Number.POSITIVE_INFINITY, "85"],
  ecoDeee: [0, Number.POSITIVE_INFINITY, "0.45"],
  qtePmcb: [0, Number.POSITIVE_INFINITY, "200"],
  prixPmcb: [0, Number.POSITIVE_INFINITY, "14"],
  ecoPmcb: [0, Number.POSITIVE_INFINITY, "0.12"],
  tauxTva: [0, 100, "20"],
  remisePct: [0, 100, "10"],
  devisAn: [0, Number.POSITIVE_INFINITY, "120"],
  partOublieePct: [0, 100, "25"],
};

export const DEFAULTS: Record<string, string> = {
  qteDeee: "60",
  prixDeee: "85",
  ecoDeee: "0.45",
  typeDeee: "menager",
  qtePmcb: "200",
  prixPmcb: "14",
  ecoPmcb: "0.12",
  tauxTva: "20",
  remisePct: "10",
  devisAn: "120",
  partOublieePct: "25",
};

export type EcoInput = Record<string, string | number | undefined>;

export type EcoComputed = {
  prodDeee: number;
  prodPmcb: number;
  produitsHt: number;
  ecoDeeeHt: number;
  ecoPmcbHt: number;
  ecoHt: number;
  totalHt: number;
  tvaBase: number;
  totalTtc: number;
  remiseProduitHt: number;
  totalRemiseHt: number;
  tvaRemise: number;
  totalRemiseTtc: number;
  remiseToutHt: number;
  totalErreurHt: number;
  tvaErreur: number;
  totalErreurTtc: number;
  ecartHt: number;
  refactionDeeeHt: number;
  ecoAnHt: number;
  devisOublies: number;
  perteAnHt: number;
  caAnHt: number;
  partPertePct: number;
  menager: boolean;
};

export type EcoResult = EcoComputed & {
  ok: true;
  clause: string;
  alerte: string;
  alerteTone: "warn" | "ok";
};

function r2(x: number) {
  return Math.round((x + 1e-9) * 100) / 100;
}

function parseLoose(v: unknown) {
  if (v === null || v === undefined || String(v).trim() === "") return 0;
  const n = Number(String(v).trim().replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

function num(v: unknown) {
  const n = parseLoose(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function fmtNum(n: number) {
  const rounded = r2(n);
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
  const rounded = r2(n);
  const neg = rounded < 0;
  const fixed = Math.abs(rounded).toFixed(2);
  const parts = fixed.split(".");
  parts[0] = (parts[0] ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (neg ? "-" : "") + parts[0] + "," + (parts[1] ?? "00") + " €";
}

export function fmtPct(n: number) {
  return fmtNum(n) + " %";
}

export const eur = fmtEur;
export const pct = fmtPct;

export function computeEco(p: EcoInput): EcoComputed {
  const qD = num(p.qteDeee);
  const pD = num(p.prixDeee);
  const eD = num(p.ecoDeee);
  const qP = num(p.qtePmcb);
  const pP = num(p.prixPmcb);
  const eP = num(p.ecoPmcb);
  const tva = num(p.tauxTva) / 100;
  const rem = Math.min(num(p.remisePct), 100) / 100;
  const prodDeee = r2(qD * pD);
  const prodPmcb = r2(qP * pP);
  const produitsHt = r2(prodDeee + prodPmcb);
  const ecoDeeeHt = r2(qD * eD);
  const ecoPmcbHt = r2(qP * eP);
  const ecoHt = r2(ecoDeeeHt + ecoPmcbHt);
  const totalHt = r2(produitsHt + ecoHt);
  const tvaBase = r2(totalHt * tva);
  const totalTtc = r2(totalHt + tvaBase);
  const remiseProduitHt = r2(produitsHt * rem);
  const totalRemiseHt = r2(produitsHt - remiseProduitHt + ecoHt);
  const tvaRemise = r2(totalRemiseHt * tva);
  const totalRemiseTtc = r2(totalRemiseHt + tvaRemise);
  const remiseToutHt = r2(totalHt * rem);
  const totalErreurHt = r2(totalHt - remiseToutHt);
  const tvaErreur = r2(totalErreurHt * tva);
  const totalErreurTtc = r2(totalErreurHt + tvaErreur);
  const ecartHt = r2(totalRemiseHt - totalErreurHt);
  const refactionDeeeHt = r2(ecoDeeeHt * rem);
  const devisAn = num(p.devisAn);
  const ecoAnHt = r2(devisAn * ecoHt);
  const devisOublies = Math.round((devisAn * Math.min(num(p.partOublieePct), 100)) / 100);
  const perteAnHt = r2(devisOublies * ecoHt);
  const caAnHt = r2(devisAn * totalHt);
  const partPertePct = caAnHt > 0 ? r2((perteAnHt / caAnHt) * 100) : 0;
  return {
    prodDeee,
    prodPmcb,
    produitsHt,
    ecoDeeeHt,
    ecoPmcbHt,
    ecoHt,
    totalHt,
    tvaBase,
    totalTtc,
    remiseProduitHt,
    totalRemiseHt,
    tvaRemise,
    totalRemiseTtc,
    remiseToutHt,
    totalErreurHt,
    tvaErreur,
    totalErreurTtc,
    ecartHt,
    refactionDeeeHt,
    ecoAnHt,
    devisOublies,
    perteAnHt,
    caAnHt,
    partPertePct,
    menager: p.typeDeee !== "pro",
  };
}

export function buildBloc(p: EcoInput, r: EcoComputed) {
  const lines = [
    "Éco-participation (REP)",
    "Les prix des produits sont indiqués hors éco-participation, affichée séparément : DEEE " +
      fmtEur(num(p.ecoDeee)) +
      " HT par unité, soit " +
      fmtEur(r.ecoDeeeHt) +
      " HT ; PMCB " +
      fmtEur(num(p.ecoPmcb)) +
      " HT par m², soit " +
      fmtEur(r.ecoPmcbHt) +
      " HT.",
    r.menager
      ? "L'éco-participation DEEE des équipements ménagers est répercutée à l'identique et ne fait l'objet d'aucune réfaction."
      : "L'éco-participation DEEE des équipements professionnels est présentée séparément.",
    "Toute remise porte uniquement sur le prix des produits hors éco-participation.",
    "L'éco-participation est incluse dans la base de calcul de la TVA.",
    "Total HT : " +
      fmtEur(r.totalRemiseHt) +
      ", soit " +
      fmtEur(r.totalRemiseTtc) +
      " TTC" +
      (Math.min(num(p.remisePct), 100) > 0 ? " après remise" : "") +
      ".",
    "Reprise : reprise sans frais des équipements usagés de même type, dans la limite de la quantité vendue, au point de livraison, sur demande lors de la commande.",
  ];
  return lines.join("\n");
}

export function alerteFor(r: EcoComputed) {
  if (r.menager && r.refactionDeeeHt > 0) {
    return (
      "Une remise appliquée au total réduirait l'éco-participation DEEE des équipements ménagers de " +
      fmtEur(r.refactionDeeeHt) +
      " HT, ce qui constitue une réfaction interdite. Appliquez la remise au prix produit uniquement."
    );
  }
  return "La remise est appliquée au prix produit uniquement.";
}

export function compute(raw: EcoInput = DEFAULTS): EcoResult {
  const src = { ...DEFAULTS, ...raw };
  const typeDeee = src.typeDeee === "pro" ? "pro" : "menager";
  const parsed: EcoInput = {
    qteDeee: parseLoose(src.qteDeee),
    prixDeee: parseLoose(src.prixDeee),
    ecoDeee: parseLoose(src.ecoDeee),
    typeDeee,
    qtePmcb: parseLoose(src.qtePmcb),
    prixPmcb: parseLoose(src.prixPmcb),
    ecoPmcb: parseLoose(src.ecoPmcb),
    tauxTva: parseLoose(src.tauxTva),
    remisePct: parseLoose(src.remisePct),
    devisAn: parseLoose(src.devisAn),
    partOublieePct: parseLoose(src.partOublieePct),
  };
  const computed = computeEco(parsed);
  const clause = buildBloc(parsed, computed);
  const alerte = alerteFor(computed);
  return {
    ok: true,
    ...computed,
    clause,
    alerte,
    alerteTone: computed.menager && computed.refactionDeeeHt > 0 ? "warn" : "ok",
  };
}
