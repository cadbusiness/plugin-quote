export const SLUG = "calculateur-seuils-travaux-publics-2027";

export const NATURE_OPTS = {
  travaux: "Travaux",
  fournitures: "Fournitures ou services",
} as const;

export type NatureId = keyof typeof NATURE_OPTS;
export type AlertTone = "ok" | "warn" | "neg";

export const SEUIL_TRAVAUX_2026_CENTS = 10_000_000;
export const SEUIL_TRAVAUX_2027_CENTS = 14_000_000;
export const SEUIL_FOURNITURES_CENTS = 6_000_000;
export const SEUIL_EUROPEEN_TRAVAUX_CENTS = 540_400_000;
export const DATE_MIN = "2026-04-01";
export const DATE_2027 = "2027-01-01";

export const TEXTE_QUESTION =
  "Pourriez-vous nous confirmer la date à laquelle votre consultation a été engagée et nous indiquer si d'autres travaux sont prévus sur le même bâtiment ?";
export const TEXTE_QUESTION_FOURNITURES =
  "Pourriez-vous nous confirmer la date à laquelle votre consultation a été engagée et nous indiquer si d'autres fournitures ou services font partie du même besoin ?";
export const TEXTE_OPTIONS =
  "Le prix de base et les options sont indiqués séparément hors taxes. Chaque option ne sera exécutée que si l'acheteur la confirme par écrit.";
export const TEXTE_FOURNITURES =
  "Notre prix ne comprend pas les fournitures remises par l'acheteur, dont la liste figure en annexe du présent devis.";

export const DEFAULTS_GLOBAL = {
  date: "2027-01-04",
  nature: "travaux" as NatureId,
  votre: "112450.35",
  autres: "0",
  options: "8750.40",
  disposition: "0",
  primes: "0",
};

export const DEFAULTS_LOTS = {
  date: "2027-01-11",
  total: "850000",
  lot1: "120500.50",
  lot2: "34500.25",
  lot3: "14999.25",
};

export const PRESET_EX1 = { ...DEFAULTS_GLOBAL };
export const PRESET_EX1B = { ...DEFAULTS_GLOBAL, date: "2026-12-30" };
export const PRESET_FOURN = {
  date: "2027-01-04",
  nature: "fournitures" as NatureId,
  votre: "64800.00",
  autres: "0",
  options: "0",
  disposition: "0",
  primes: "0",
};
export const PRESET_EX2 = {
  date: "2027-01-18",
  nature: "travaux" as NatureId,
  votre: "84320.25",
  autres: "41680.50",
  options: "9450.00",
  disposition: "12300.15",
  primes: "0",
};
export const PRESET_LOT1 = { ...DEFAULTS_LOTS };
export const PRESET_LOT2 = { ...DEFAULTS_LOTS, lot3: "15000.00" };

export type GlobalInput = {
  date: string;
  nature: NatureId | string;
  votre: number | string;
  autres: number | string;
  options: number | string;
  disposition: number | string;
  primes: number | string;
};

export type LotsInput = {
  date: string;
  total: number | string;
  lot1: number | string;
  lot2: number | string;
  lot3: number | string;
};

export type CalcError = { error: string };

export type SeuilOk = {
  error: null;
  seuilCents: number;
  seuil: number;
  base: string;
  periode: "2026" | "2027" | "fournitures";
};

export type GlobalOk = {
  error: null;
  totalCents: number;
  seuilCents: number;
  ecartCents: number;
  tvaCents: number;
  ttcCents: number;
  total: number;
  seuil: number;
  ecart: number;
  tva: number;
  ttc: number;
  dispense: boolean;
  niveau: AlertTone;
  verdict: string;
  base: string;
  periode: "2026" | "2027" | "fournitures";
  nature: NatureId;
  date: string;
};

export type LotsOk = {
  error: null;
  cumulCents: number;
  plafondCents: number;
  resteCents: number;
  seuilCents: number;
  cumul: number;
  plafond: number;
  reste: number;
  seuil: number;
  ok: boolean;
  cumulOk: boolean;
  tropGrands: number[];
  niveau: AlertTone;
  verdict: string;
  date: string;
  periode: "2026" | "2027";
};

export type ToolOk = {
  error: null;
  global: GlobalOk;
  lots: LotsOk;
  textes: { title: string; text: string }[];
  alertes: string[];
  niveau: AlertTone;
};

const MAX_CENTS = 100_000_000_000;

export function centsFromInput(value: number | string | null | undefined): number {
  if (value === null || value === undefined) return Number.NaN;
  if (typeof value === "number") {
    if (!Number.isFinite(value) || value < 0) return Number.NaN;
    const cents = Math.round(value * 100);
    if (Math.abs(value * 100 - cents) > 1e-6) return Number.NaN;
    return cents <= MAX_CENTS ? cents : Number.NaN;
  }
  const s = String(value)
    .replace(/[\s\u00a0\u202f]/g, "")
    .replace(",", ".");
  if (s === "") return 0;
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return Number.NaN;
  const [whole, frac = ""] = s.split(".");
  const cents = Number(whole) * 100 + Number((frac + "00").slice(0, 2));
  return cents <= MAX_CENTS ? cents : Number.NaN;
}

export function eurosFromCents(cents: number) {
  return cents / 100;
}

export function formatNumberFrFromCents(cents: number) {
  const neg = cents < 0;
  const abs = Math.abs(cents);
  const whole = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const dec = String(abs % 100).padStart(2, "0");
  return (neg ? "-" : "") + whole + "," + dec;
}

export function formatEuroFromCents(cents: number) {
  return formatNumberFrFromCents(cents) + " €";
}

export function formatEuro(n: number) {
  return formatEuroFromCents(Math.round(n * 100));
}

export function formatPct(n: number) {
  if (Number.isInteger(n)) return String(n) + " %";
  return formatNumberFrFromCents(Math.round(n * 100)).replace(/0+$/, "").replace(/,$/, "") + " %";
}

function isNature(value: string): value is NatureId {
  return value === "travaux" || value === "fournitures";
}

function validDate(date: string) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date + "T00:00:00Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

export function seuilFor(date: string, nature: NatureId | string): SeuilOk | CalcError {
  if (!validDate(date)) return { error: "Indiquez une date de consultation valide." };
  if (date < DATE_MIN) return { error: "L'outil couvre les consultations lancées à partir du 1er avril 2026." };
  if (!isNature(nature)) return { error: "Choisissez la nature du marché." };
  if (nature === "fournitures") {
    return {
      error: null,
      seuilCents: SEUIL_FOURNITURES_CENTS,
      seuil: eurosFromCents(SEUIL_FOURNITURES_CENTS),
      base: "article R2122-8 du code de la commande publique",
      periode: "fournitures",
    };
  }
  if (date >= DATE_2027) {
    return {
      error: null,
      seuilCents: SEUIL_TRAVAUX_2027_CENTS,
      seuil: eurosFromCents(SEUIL_TRAVAUX_2027_CENTS),
      base: "article 13 de la loi n° 2026-403 du 26 mai 2026",
      periode: "2027",
    };
  }
  return {
    error: null,
    seuilCents: SEUIL_TRAVAUX_2026_CENTS,
    seuil: eurosFromCents(SEUIL_TRAVAUX_2026_CENTS),
    base: "article R2122-8 du code de la commande publique",
    periode: "2026",
  };
}

export function isSeuilOk(result: SeuilOk | CalcError): result is SeuilOk {
  return result.error === null;
}

export function isGlobalOk(result: GlobalOk | CalcError): result is GlobalOk {
  return result.error === null;
}

export function isLotsOk(result: LotsOk | CalcError): result is LotsOk {
  return result.error === null;
}

export function isToolOk(result: ToolOk | CalcError): result is ToolOk {
  return result.error === null;
}

export function computeGlobal(input: GlobalInput): GlobalOk | CalcError {
  const seuil = seuilFor(input.date, input.nature);
  if (!isSeuilOk(seuil)) return seuil;
  if (!isNature(String(input.nature))) return { error: "Choisissez la nature du marché." };
  const nature: NatureId = input.nature === "fournitures" ? "fournitures" : "travaux";
  const names = ["votre", "autres", "options", "disposition", "primes"] as const;
  const values: Record<(typeof names)[number], number> = {
    votre: 0,
    autres: 0,
    options: 0,
    disposition: 0,
    primes: 0,
  };
  for (const name of names) {
    values[name] = centsFromInput(input[name]);
    if (!Number.isFinite(values[name])) {
      return { error: "Saisissez des montants positifs ou nuls, avec deux décimales au maximum." };
    }
  }
  if (nature === "fournitures" && values.disposition > 0) {
    return {
      error:
        "Le champ des fournitures mises à disposition concerne les travaux. Remettez-le à zéro pour un marché de fournitures ou de services.",
    };
  }
  const totalCents = values.votre + values.autres + values.options + values.disposition + values.primes;
  if (totalCents <= 0) return { error: "Saisissez au moins un montant supérieur à zéro." };
  const tvaCents = Math.floor((totalCents * 20 + 50) / 100);
  const dispense = totalCents < seuil.seuilCents;
  const ecartCents = seuil.seuilCents - totalCents;
  let verdict: string;
  let niveau: AlertTone;
  if (dispense) {
    niveau = "ok";
    verdict =
      "Dispense possible pour ce montant : " +
      formatEuroFromCents(totalCents) +
      " HT, sous le seuil de " +
      formatEuroFromCents(seuil.seuilCents) +
      " HT (" +
      seuil.base +
      "). L'acheteur peut tout de même publier une consultation ou demander plusieurs devis.";
  } else {
    niveau = "warn";
    verdict =
      "Pas de dispense liée au montant : " +
      formatEuroFromCents(totalCents) +
      " HT atteint ou dépasse le seuil de " +
      formatEuroFromCents(seuil.seuilCents) +
      " HT (" +
      seuil.base +
      "). ";
    if (nature === "travaux") {
      verdict +=
        totalCents < SEUIL_EUROPEEN_TRAVAUX_CENTS
          ? "L'acheteur peut recourir à une procédure adaptée."
          : "Le seuil européen des travaux est atteint : une procédure formalisée s'applique en principe.";
    } else {
      verdict += "La suite dépend du seuil européen applicable à cet acheteur.";
    }
    verdict += " Un autre cas de dispense prévu par les textes reste à vérifier par l'acheteur.";
  }
  return {
    error: null,
    totalCents,
    seuilCents: seuil.seuilCents,
    ecartCents,
    tvaCents,
    ttcCents: totalCents + tvaCents,
    total: eurosFromCents(totalCents),
    seuil: seuil.seuil,
    ecart: eurosFromCents(ecartCents),
    tva: eurosFromCents(tvaCents),
    ttc: eurosFromCents(totalCents + tvaCents),
    dispense,
    niveau,
    verdict,
    base: seuil.base,
    periode: seuil.periode,
    nature,
    date: input.date,
  };
}

export function computeLots(input: LotsInput): LotsOk | CalcError {
  const seuil = seuilFor(input.date, "travaux");
  if (!isSeuilOk(seuil)) return seuil;
  const total = centsFromInput(input.total);
  const lots = [centsFromInput(input.lot1), centsFromInput(input.lot2), centsFromInput(input.lot3)];
  if (![total, ...lots].every((item) => Number.isFinite(item))) {
    return { error: "Saisissez des montants positifs ou nuls, avec deux décimales au maximum." };
  }
  if (total <= 0) return { error: "Indiquez la valeur totale estimée de tous les lots." };
  const actifs = lots.filter((item) => item > 0);
  if (!actifs.length) return { error: "Indiquez au moins un lot supérieur à zéro." };
  const cumulCents = lots[0]! + lots[1]! + lots[2]!;
  if (cumulCents > total) return { error: "Le cumul des lots dépasse la valeur totale de tous les lots." };
  const plafondCents = Math.floor(total / 5);
  const cumulOk = cumulCents * 5 <= total;
  const tropGrands: number[] = [];
  lots.forEach((item, idx) => {
    if (item >= seuil.seuilCents) tropGrands.push(idx + 1);
  });
  const ok = cumulOk && tropGrands.length === 0;
  let verdict: string;
  if (ok) {
    verdict =
      "Les deux conditions de montant sont remplies : chaque lot est inférieur à " +
      formatEuroFromCents(seuil.seuilCents) +
      " HT et le cumul de " +
      formatEuroFromCents(cumulCents) +
      " HT n'excède pas 20 % de la valeur totale.";
  } else {
    const pb: string[] = [];
    if (tropGrands.length) {
      pb.push("le lot " + tropGrands.join(", le lot ") + " atteint ou dépasse " + formatEuroFromCents(seuil.seuilCents) + " HT");
    }
    if (!cumulOk) {
      pb.push(
        "le cumul dépasse de " +
          formatEuroFromCents(cumulCents - plafondCents) +
          " HT le plafond de 20 % (" +
          formatEuroFromCents(plafondCents) +
          " HT)",
      );
    }
    verdict = "La règle des petits lots ne couvre pas cet ensemble : " + pb.join(" ; ") + ".";
  }
  if (total < seuil.seuilCents) {
    verdict += " L'ensemble est lui-même sous le seuil de dispense : vérifiez d'abord le calcul global.";
  }
  return {
    error: null,
    cumulCents,
    plafondCents,
    resteCents: plafondCents - cumulCents,
    seuilCents: seuil.seuilCents,
    cumul: eurosFromCents(cumulCents),
    plafond: eurosFromCents(plafondCents),
    reste: eurosFromCents(plafondCents - cumulCents),
    seuil: seuil.seuil,
    ok,
    cumulOk,
    tropGrands,
    niveau: ok ? "ok" : "neg",
    verdict,
    date: input.date,
    periode: seuil.periode === "2027" ? "2027" : "2026",
  };
}

function periodeLabel(periode: "2026" | "2027" | "fournitures") {
  if (periode === "fournitures") return "fournitures ou services, seuil de 60 000,00 € HT";
  if (periode === "2027") return "travaux, consultation à partir du 1er janvier 2027, seuil de 140 000,00 € HT";
  return "travaux, consultation jusqu'au 31 décembre 2026, seuil de 100 000,00 € HT";
}

export function buildView(globalInput: GlobalInput, lotsInput: LotsInput): ToolOk | CalcError {
  const global = computeGlobal(globalInput);
  if (!isGlobalOk(global)) return global;
  const lots = computeLots(lotsInput);
  if (!isLotsOk(lots)) return { error: lots.error };
  const optionsCents = centsFromInput(globalInput.options);
  const dispositionCents = centsFromInput(globalInput.disposition);
  const questionLead = global.nature === "fournitures" ? TEXTE_QUESTION_FOURNITURES : TEXTE_QUESTION;
  const lotsLead =
    global.nature === "fournitures"
      ? " Le bloc des petits lots ci-dessus porte sur des travaux et ne s'applique pas à ce marché de fournitures ou de services."
      : " Petits lots, date " +
        lots.date +
        " : cumul " +
        formatEuroFromCents(lots.cumulCents) +
        " HT, plafond de 20 % " +
        formatEuroFromCents(lots.plafondCents) +
        " HT, seuil par lot " +
        formatEuroFromCents(lots.seuilCents) +
        " HT. " +
        (lots.ok
          ? "Les deux conditions de montant des petits lots sont remplies."
          : "La règle des petits lots ne couvre pas cet ensemble.");
  const textes = [
    {
      title: "Question à l'acheteur",
      text:
        questionLead +
        " Date saisie pour le besoin global : " +
        global.date +
        " (" +
        periodeLabel(global.periode) +
        "). Valeur estimée retenue : " +
        formatEuroFromCents(global.totalCents) +
        " HT. " +
        (global.dispense
          ? "Le montant reste sous le seuil de dispense applicable."
          : "Le montant atteint ou dépasse le seuil de dispense applicable."),
    },
    {
      title: "Options chiffrées à part",
      text:
        TEXTE_OPTIONS +
        " Options et reconductions saisies : " +
        formatEuroFromCents(Number.isFinite(optionsCents) ? optionsCents : 0) +
        " HT, déjà comprises dans la valeur estimée de " +
        formatEuroFromCents(global.totalCents) +
        " HT." +
        lotsLead,
    },
    {
      title: "Fournitures remises par l'acheteur",
      text:
        global.nature === "fournitures"
          ? "Le marché est saisi comme fournitures ou services. Le champ des fournitures mises à disposition par l'acheteur reste à zéro, car il concerne les marchés de travaux."
          : TEXTE_FOURNITURES +
            " Fournitures et services nécessaires mis à disposition saisis : " +
            formatEuroFromCents(Number.isFinite(dispositionCents) ? dispositionCents : 0) +
            " HT, déjà compris dans la valeur estimée de " +
            formatEuroFromCents(global.totalCents) +
            " HT.",
    },
  ];
  const alertes: string[] = [];
  if (global.date !== lots.date) {
    alertes.push(
      "Les deux blocs n'utilisent pas la même date de consultation. Chaque diagnostic suit la date de son propre bloc.",
    );
  }
  if (global.periode !== "fournitures" && lots.periode !== global.periode) {
    alertes.push(
      "Le besoin global et les petits lots n'utilisent pas le même millésime de seuil. Relisez chaque diagnostic avec la date de son bloc.",
    );
  }
  if (global.nature === "fournitures") {
    alertes.push("Le bloc 2 porte uniquement sur des lots de travaux. Il ne s'applique pas à un marché de fournitures ou de services.");
  }
  if (global.dispense !== global.totalCents < global.seuilCents) {
    alertes.push("Incohérence interne : le diagnostic du besoin global ne suit pas la comparaison au seuil.");
  }
  if (lots.ok !== (lots.cumulOk && lots.tropGrands.length === 0)) {
    alertes.push("Incohérence interne : le diagnostic des petits lots ne suit pas les deux conditions de montant.");
  }
  if (global.dispense && global.verdict.includes("Pas de dispense")) {
    alertes.push("Incohérence interne : une dispense possible ne peut pas être décrite comme absente.");
  }
  if (!global.dispense && global.verdict.includes("Dispense possible")) {
    alertes.push("Incohérence interne : l'absence de dispense ne peut pas être décrite comme possible.");
  }
  if (lots.ok && lots.verdict.includes("ne couvre pas")) {
    alertes.push("Incohérence interne : un résultat favorable de petits lots ne peut pas dire que la règle ne couvre pas l'ensemble.");
  }
  if (!lots.ok && lots.verdict.includes("sont remplies")) {
    alertes.push("Incohérence interne : un dépassement de petits lots ne peut pas dire que les conditions sont remplies.");
  }
  const niveau: AlertTone = !lots.ok ? "neg" : global.niveau;
  return { error: null, global, lots, textes, alertes, niveau };
}
