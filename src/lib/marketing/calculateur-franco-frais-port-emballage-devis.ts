export const SLUG = "calculateur-franco-frais-port-emballage-devis";

export const TVA_OPTS = {
  "20": "20 % (taux normal)",
  "10": "10 % (taux intermédiaire)",
  "5.5": "5,5 % (taux réduit)",
} as const;

export const REGIME_PORT = {
  accessoire: "Frais accessoire intégré à la base TVA (art. 267, I, 2° du CGI)",
  debours: "Débours réel au nom et pour le compte du client (art. 267, II, 2° du CGI)",
} as const;

export const RISQUE_OPTS = {
  depart: "Départ magasin / usine : voyage aux risques de l'acheteur (art. L. 132-7 C. com.)",
  rendu: "Rendu destination : risques conservés par le vendeur jusqu'au déchargement (convention contraire)",
} as const;

export const EMBALLAGE_OPTS = {
  perdu: "Emballage perdu inclus ou refacturé (soumis à TVA, art. 267, I, 2° CGI)",
  consigne: "Emballage consigné hors TVA si rendu dans les délais d'usage (art. 267, III CGI)",
} as const;

export const LABEL_SETS = {
  tvaPct: TVA_OPTS,
  regimePort: REGIME_PORT,
  risque: RISQUE_OPTS,
  emballage: EMBALLAGE_OPTS,
};

export const NUM_IDS = [
  "marchandisesHt",
  "margeBrutePct",
  "margeCiblePct",
  "seuilFrancoHt",
  "coutPortHt",
  "coutEmbHt",
  "portFactureHt",
  "embFactureHt",
] as const;

export const SEL_IDS = ["tvaPct", "regimePort", "emballage", "risque"] as const;

export const NUM_BOUNDS: Record<string, [number, number, string]> = {
  marchandisesHt: [0, Number.POSITIVE_INFINITY, "2400"],
  margeBrutePct: [0, 99, "35"],
  margeCiblePct: [0, 99, "28"],
  seuilFrancoHt: [0, Number.POSITIVE_INFINITY, "2000"],
  coutPortHt: [0, Number.POSITIVE_INFINITY, "210"],
  coutEmbHt: [0, Number.POSITIVE_INFINITY, "70"],
  portFactureHt: [0, Number.POSITIVE_INFINITY, "180"],
  embFactureHt: [0, Number.POSITIVE_INFINITY, "0"],
};

export const DEFAULTS: Record<string, string> = {
  marchandisesHt: "2400",
  margeBrutePct: "35",
  margeCiblePct: "28",
  seuilFrancoHt: "2000",
  coutPortHt: "210",
  coutEmbHt: "70",
  portFactureHt: "180",
  embFactureHt: "0",
  tvaPct: "20",
  regimePort: "accessoire",
  risque: "depart",
  emballage: "perdu",
};

export type FrancoInput = Record<string, string>;

export type FrancoResult = {
  ok: boolean;
  error?: string;
  francoAtteint?: boolean;
  marchandisesC?: number;
  coutLogistiqueC?: number;
  refactureLogistiqueC?: number;
  portFactureC?: number;
  ecartAbsorbeC?: number;
  baseTvaC?: number;
  horsBaseC?: number;
  tvaC?: number;
  totalHtFactureC?: number;
  totalTtcC?: number;
  margeBruteC?: number;
  margeNetteC?: number;
  margeNetteSurMarchPct?: number;
  margeNetteSurCaPct?: number;
  poidsLogistiquePct?: number;
  seuilConseilleC?: number | null;
  verdict?: { niveau: string; titre: string; detail: string };
  clauseTexte?: string;
  resume?: string;
};

function toCents(v: unknown) {
  const n = Number(String(v == null ? "" : v).replace(",", "."));
  if (!Number.isFinite(n)) return NaN;
  return Math.round(n * 100);
}

function toNum(v: unknown) {
  const n = Number(String(v == null ? "" : v).replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
}

export function fmtEur(c: number) {
  const neg = c < 0;
  const abs = Math.abs(c);
  const euros = Math.floor(abs / 100);
  const cents = abs % 100;
  const sEuros = String(euros).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (neg ? "- " : "") + sEuros + "," + String(cents).padStart(2, "0") + " €";
}

export function fmtPct(x: number) {
  return x.toFixed(2).replace(".", ",") + " %";
}

export const eur = fmtEur;
export const pct = fmtPct;

export function compute(raw: FrancoInput): FrancoResult {
  const marchandisesC = toCents(raw.marchandisesHt);
  const margeBrutePct = toNum(raw.margeBrutePct);
  const margeCiblePct = toNum(raw.margeCiblePct);
  const seuilFrancoC = toCents(raw.seuilFrancoHt);
  const coutPortC = toCents(raw.coutPortHt);
  const coutEmbC = toCents(raw.coutEmbHt);
  const portFactureSousFrancoC = toCents(raw.portFactureHt);
  const embFactureC = toCents(raw.embFactureHt);
  const tvaPct = toNum(raw.tvaPct);
  const regimePort = Object.prototype.hasOwnProperty.call(REGIME_PORT, raw.regimePort) ? raw.regimePort : "accessoire";
  const risque = Object.prototype.hasOwnProperty.call(RISQUE_OPTS, raw.risque) ? raw.risque : "depart";
  const emballage = Object.prototype.hasOwnProperty.call(EMBALLAGE_OPTS, raw.emballage) ? raw.emballage : "perdu";

  if (
    !Number.isFinite(marchandisesC) ||
    marchandisesC <= 0 ||
    !Number.isFinite(margeBrutePct) ||
    margeBrutePct < 0 ||
    margeBrutePct > 99 ||
    !Number.isFinite(margeCiblePct) ||
    margeCiblePct < 0 ||
    margeCiblePct > 99 ||
    !Number.isFinite(seuilFrancoC) ||
    seuilFrancoC < 0 ||
    !Number.isFinite(coutPortC) ||
    coutPortC < 0 ||
    !Number.isFinite(coutEmbC) ||
    coutEmbC < 0 ||
    !Number.isFinite(portFactureSousFrancoC) ||
    portFactureSousFrancoC < 0 ||
    !Number.isFinite(embFactureC) ||
    embFactureC < 0 ||
    !Number.isFinite(tvaPct) ||
    tvaPct < 0 ||
    tvaPct > 30
  ) {
    return { ok: false, error: "Saisissez des montants positifs et des taux compris entre 0 et 99 %." };
  }

  const francoAtteint = seuilFrancoC > 0 && marchandisesC >= seuilFrancoC;
  const portFactureC = francoAtteint ? 0 : portFactureSousFrancoC;
  const coutLogistiqueC = coutPortC + coutEmbC;
  const refactureLogistiqueC = portFactureC + embFactureC;
  const ecartAbsorbeC = coutLogistiqueC - refactureLogistiqueC;

  const portDansBaseC = regimePort === "accessoire" ? portFactureC : 0;
  const embDansBaseC = emballage === "perdu" ? embFactureC : 0;
  const horsBaseC = portFactureC - portDansBaseC + (embFactureC - embDansBaseC);
  const baseTvaC = marchandisesC + portDansBaseC + embDansBaseC;
  const tvaC = Math.round((baseTvaC * tvaPct) / 100);
  const totalHtFactureC = marchandisesC + portFactureC + embFactureC;
  const totalTtcC = baseTvaC + tvaC + horsBaseC;

  const margeBruteC = Math.round((marchandisesC * margeBrutePct) / 100);
  const margeNetteC = margeBruteC - ecartAbsorbeC;
  const margeNetteSurMarchPct = (margeNetteC * 100) / marchandisesC;
  const margeNetteSurCaPct = (margeNetteC * 100) / totalHtFactureC;
  const poidsLogistiquePct = (ecartAbsorbeC * 100) / marchandisesC;

  let seuilConseilleC: number | null = null;
  const ecartTaux = margeBrutePct - margeCiblePct;
  if (coutLogistiqueC === 0) {
    seuilConseilleC = 0;
  } else if (ecartTaux > 0) {
    seuilConseilleC = Math.round((coutLogistiqueC * 100) / ecartTaux);
  }

  let niveau = "ok";
  let titre = "Équilibre tenu";
  let detail = "";
  if (margeNetteC < 0) {
    niveau = "bad";
    titre = "Commande à perte après logistique";
    detail = "Le coût logistique absorbé dépasse la marge brute marchandises. Remontez le seuil de franco ou facturez le port réel.";
  } else if (margeNetteSurMarchPct < margeCiblePct) {
    niveau = "bad";
    titre = "Marge nette sous votre seuil cible";
    detail =
      "Après absorption de " +
      fmtEur(ecartAbsorbeC) +
      " HT de logistique, votre marge nette descend à " +
      fmtPct(margeNetteSurMarchPct) +
      " (cible : " +
      fmtPct(margeCiblePct) +
      ")." +
      (seuilConseilleC !== null
        ? " Pour absorber " +
          fmtEur(coutLogistiqueC) +
          " HT en franco tout en tenant " +
          fmtPct(margeCiblePct) +
          ", il faut un seuil minimal de " +
          fmtEur(seuilConseilleC) +
          " HT."
        : "");
  } else if (francoAtteint && poidsLogistiquePct > 8) {
    niveau = "warn";
    titre = "Franco atteint mais poids logistique élevé";
    detail =
      "La marge cible est respectée (" +
      fmtPct(margeNetteSurMarchPct) +
      "), mais le transport et l'emballage absorbent " +
      fmtPct(poidsLogistiquePct) +
      " du montant HT marchandises.";
  } else {
    niveau = "ok";
    titre = "Marge préservée";
    detail =
      "Votre marge nette après logistique atteint " +
      fmtPct(margeNetteSurMarchPct) +
      " sur marchandises (cible : " +
      fmtPct(margeCiblePct) +
      ").";
  }

  const clauses: string[] = [];
  if (seuilFrancoC > 0) {
    clauses.push(
      "Frais de port et d'emballage : franco de port pour toute commande unique expédiée en une fois d'un montant égal ou supérieur à " +
        fmtEur(seuilFrancoC) +
        " HT en France métropolitaine (hors Corse et accès restreint). En dessous de ce seuil, une participation forfaitaire de " +
        fmtEur(portFactureSousFrancoC) +
        " HT est facturée" +
        (embFactureC > 0 ? ", complétée par " + fmtEur(embFactureC) + " HT au titre de l'emballage" : "") +
        ".",
    );
  } else {
    clauses.push(
      "Frais de port et d'emballage : participation forfaitaire de " +
        fmtEur(portFactureSousFrancoC) +
        " HT" +
        (embFactureC > 0 ? " et " + fmtEur(embFactureC) + " HT d'emballage" : "") +
        ".",
    );
  }

  if (regimePort === "accessoire") {
    clauses.push(
      "Régime TVA : les frais de port et d'emballage accessoires suivent le taux de TVA des marchandises livrées (" +
        String(tvaPct).replace(".", ",") +
        " %, article 267, I, 2° du CGI).",
    );
  } else {
    clauses.push(
      "Régime TVA : le transport est refacturé à l'euro près au titre de débours sur mandat exprès du client, avec justificatif transporteur joint et comptabilisation en compte de passage (article 267, II, 2° du CGI).",
    );
  }

  if (emballage === "consigne") {
    clauses.push(
      "Emballages consignés : les palettes ou supports consignés sont facturés hors TVA à condition d'être restitués en bon état dans le délai d'usage convenu ; à défaut, ils sont soumis à la TVA (article 267, III du CGI).",
    );
  }

  if (risque === "depart") {
    clauses.push(
      "Transfert des risques : sauf convention contraire expresse, les marchandises voyagent aux risques et périls du destinataire dès leur sortie du magasin du vendeur (article L. 132-7 du code de commerce). En cas d'avarie ou de perte partielle, le destinataire doit formuler des réserves précises à la livraison et notifier sa protestation motivée au transporteur par lettre recommandée ou acte extrajudiciaire dans les trois jours, non compris les jours fériés, suivant la réception (article L. 133-3 du code de commerce).",
    );
  } else {
    clauses.push(
      "Transfert des risques : par dérogation expresse à l'article L. 132-7 du code de commerce, le vendeur conserve les risques du transport jusqu'à la remise des marchandises au quai du client. Le client s'engage à vérifier les colis à réception et à adresser toute réserve motivée dans les trois jours non fériés (article L. 133-3 du code de commerce) avec copie au vendeur.",
    );
  }

  const resume = [
    "Marchandises HT : " + fmtEur(marchandisesC) + " HT (marge brute " + fmtPct(margeBrutePct) + " = " + fmtEur(margeBruteC) + " HT)",
    "Seuil de franco : " +
      fmtEur(seuilFrancoC) +
      " HT (" +
      (francoAtteint ? "franco atteint, 0,00 € HT de port facturé" : "sous le franco, " + fmtEur(portFactureC) + " HT de port facturé") +
      ")",
    "Coût logistique réel : " + fmtEur(coutLogistiqueC) + " HT (port " + fmtEur(coutPortC) + " + emballage " + fmtEur(coutEmbC) + ")",
    "Écart logistique absorbé par le fournisseur : " + fmtEur(ecartAbsorbeC) + " HT (" + fmtPct(poidsLogistiquePct) + " des marchandises)",
    "Base TVA : " +
      fmtEur(baseTvaC) +
      " HT | TVA (" +
      String(tvaPct).replace(".", ",") +
      " %) : " +
      fmtEur(tvaC) +
      (horsBaseC > 0 ? " | Hors base TVA : " + fmtEur(horsBaseC) : "") +
      " | Total TTC : " +
      fmtEur(totalTtcC),
    "Marge nette après logistique : " +
      fmtEur(margeNetteC) +
      " HT (" +
      fmtPct(margeNetteSurMarchPct) +
      " des marchandises, " +
      fmtPct(margeNetteSurCaPct) +
      " du CA HT facturé)",
    seuilConseilleC !== null
      ? "Seuil de franco minimal conseillé pour tenir " + fmtPct(margeCiblePct) + " de marge nette : " + fmtEur(seuilConseilleC) + " HT"
      : "Seuil de franco conseillé : impossible tant que la marge cible dépasse ou égale la marge brute marchandises.",
  ].join("\n");

  return {
    ok: true,
    francoAtteint,
    marchandisesC,
    coutLogistiqueC,
    refactureLogistiqueC,
    portFactureC,
    ecartAbsorbeC,
    baseTvaC,
    horsBaseC,
    tvaC,
    totalHtFactureC,
    totalTtcC,
    margeBruteC,
    margeNetteC,
    margeNetteSurMarchPct,
    margeNetteSurCaPct,
    poidsLogistiquePct,
    seuilConseilleC,
    verdict: { niveau, titre, detail },
    clauseTexte: clauses.join("\n\n"),
    resume,
  };
}
