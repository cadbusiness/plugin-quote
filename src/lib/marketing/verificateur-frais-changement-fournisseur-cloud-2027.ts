export const SLUG = "verificateur-frais-changement-fournisseur-cloud-2027";
export const CUTOFF = "2027-01-12";
export const ARRETE_FR = "2025-12-01";

export const KIND_OPTS = {
  "": "(ligne vide)",
  reversibilite: "Forfait de sortie ou de réversibilité (fournisseur d'origine)",
  export: "Export ou transfert des données vers le nouveau fournisseur",
  assistance: "Assistance pendant la période transitoire, facturée en plus",
  abonnement: "Abonnement pendant le préavis et la période transitoire",
  penalite: "Pénalité de résiliation anticipée",
  multicloud: "Transfert de données en utilisation simultanée (multi-cloud)",
  destination: "Travail du nouveau prestataire (reprise, paramétrage, formation)",
  specifique: "Prestation spécifique demandée à l'ancien fournisseur, au-delà du règlement",
} as const;

export const SERVICE_OPTS = {
  standard: "Service standard (catalogue, IaaS, PaaS, SaaS)",
  surmesure: "Service conçu sur mesure pour ce client",
  essai: "Version d'essai limitée dans le temps",
} as const;

export const STATUS_LABEL = {
  interdit: "Ne peut plus être imposé",
  plafonne: "Possible, limité aux coûts",
  zerofr: "Plafonné à zéro euro en France",
  possible: "Facturable",
  autre: "Prestation du nouveau prestataire",
  averifier: "À vérifier",
  horschamp: "Hors du chapitre sur le changement de fournisseur",
  hors29: "Interdiction des frais non applicable (sur mesure)",
} as const;

export type KindId = keyof typeof KIND_OPTS;
export type ServiceId = keyof typeof SERVICE_OPTS;
export type StatusId = keyof typeof STATUS_LABEL;
export type PresetId = "exemple1" | "exemple2" | "avant2027" | "surmesure" | "multicloud" | "penalite";

export type LineInput = {
  kind: KindId | string;
  amount: string;
  announced: boolean;
};

export type ToolInput = {
  requestDate: string;
  service: ServiceId | string;
  noticeMonths: string;
  transitionDays: string;
  retrievalDays: string;
  technical: boolean;
  formats: string;
  lines: [LineInput, LineInput, LineInput, LineInput, LineInput];
};

export type ClassifiedLine = {
  kind: string;
  label: string;
  amount: number;
  status: StatusId;
  statusLabel: string;
  reason: string;
};

export type TimelineOk = {
  error: null;
  warnings: string[];
  request: string;
  noticeEnd: string;
  transitionEnd: string;
  retrievalEnd: string;
  technicalDeadline: string;
  labels: {
    request: string;
    noticeEnd: string;
    transitionEnd: string;
    retrievalEnd: string;
    technicalDeadline: string;
  };
};

export type ToolError = { error: string };
export type ToolOk = {
  error: null;
  rows: ClassifiedLine[];
  totals: Record<StatusId, number>;
  all: number;
  removed: number;
  keep: number;
  timeline: TimelineOk;
  texts: [string, string, string];
  summary: string;
};

const MONTHS = [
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

export function emptyLine(): LineInput {
  return { kind: "", amount: "", announced: false };
}

export function emptyTool(): ToolInput {
  return {
    requestDate: "",
    service: "standard",
    noticeMonths: "",
    transitionDays: "",
    retrievalDays: "",
    technical: false,
    formats: "",
    lines: [emptyLine(), emptyLine(), emptyLine(), emptyLine(), emptyLine()],
  };
}

export function parseNum(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : NaN;
  const s = String(value ?? "")
    .trim()
    .replace(/[\s\u00a0\u202f]/g, "")
    .replace(",", ".");
  if (s === "") return NaN;
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}

export function parseDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
  return d;
}

export function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function formatDateFr(value: string | Date): string {
  const d = typeof value === "string" ? parseDate(value) : value;
  if (!d) return "";
  const day = d.getUTCDate();
  return (day === 1 ? "1er" : String(day)) + " " + MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear();
}

export function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * 86400000);
}

export function addMonths(d: Date, n: number): Date {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + n;
  const day = d.getUTCDate();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(day, last)));
}

export function easter(y: number): Date {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(y, month - 1, day));
}

export function holidaysFR(y: number): string[] {
  const e = easter(y);
  return [
    y + "-01-01",
    iso(addDays(e, 1)),
    y + "-05-01",
    y + "-05-08",
    iso(addDays(e, 39)),
    iso(addDays(e, 50)),
    y + "-07-14",
    y + "-08-15",
    y + "-11-01",
    y + "-11-11",
    y + "-12-25",
  ];
}

export function isWorkingDay(d: Date): boolean {
  const w = d.getUTCDay();
  if (w === 0 || w === 6) return false;
  return holidaysFR(d.getUTCFullYear()).indexOf(iso(d)) < 0;
}

export function addWorkingDays(d: Date, n: number): Date {
  let cur = d;
  let count = 0;
  while (count < n) {
    cur = addDays(cur, 1);
    if (isWorkingDay(cur)) count++;
  }
  return cur;
}

export function formatCents(value: number): string {
  const neg = value < 0;
  const x = Math.abs(Math.round(value * 100));
  let ent = String(Math.floor(x / 100));
  const dec = String(x % 100).padStart(2, "0");
  ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (neg ? "-" : "") + ent + "," + dec + " €";
}

export function timeline(input: Pick<ToolInput, "requestDate" | "noticeMonths" | "transitionDays" | "retrievalDays" | "technical">): TimelineOk | ToolError {
  const req = parseDate(input.requestDate);
  if (!req) return { error: "Date de la demande invalide." };
  const notice = parseNum(input.noticeMonths);
  const trans = parseNum(input.transitionDays);
  const retr = parseNum(input.retrievalDays);
  if (!Number.isFinite(notice) || notice < 0 || Math.floor(notice) !== notice) {
    return { error: "Préavis invalide : indiquez un nombre entier de mois." };
  }
  if (!Number.isFinite(trans) || trans < 1 || Math.floor(trans) !== trans) {
    return { error: "Période transitoire invalide." };
  }
  if (!Number.isFinite(retr) || retr < 1 || Math.floor(retr) !== retr) {
    return { error: "Période de récupération invalide." };
  }
  const warnings: string[] = [];
  if (notice > 2) warnings.push("Le préavis dépasse le maximum de deux mois prévu à l'article 25 du règlement (UE) 2023/2854.");
  if (trans > 30 && !input.technical) {
    warnings.push("Une période transitoire de plus de trente jours n'est possible qu'en cas d'impossibilité technique justifiée, ou à la demande du client.");
  }
  if (input.technical && trans > 214) {
    warnings.push("Même en cas d'impossibilité technique, l'autre période transitoire ne peut pas dépasser sept mois.");
  }
  if (retr < 30) warnings.push("La période de récupération des données doit durer au moins trente jours calendaires.");
  const noticeEnd = addMonths(req, notice);
  const transitionEnd = addDays(noticeEnd, trans);
  const retrievalEnd = addDays(transitionEnd, retr);
  const technicalDeadline = addWorkingDays(req, 14);
  return {
    error: null,
    warnings,
    request: iso(req),
    noticeEnd: iso(noticeEnd),
    transitionEnd: iso(transitionEnd),
    retrievalEnd: iso(retrievalEnd),
    technicalDeadline: iso(technicalDeadline),
    labels: {
      request: formatDateFr(req),
      noticeEnd: formatDateFr(noticeEnd),
      transitionEnd: formatDateFr(transitionEnd),
      retrievalEnd: formatDateFr(retrievalEnd),
      technicalDeadline: formatDateFr(technicalDeadline),
    },
  };
}

export function classify(line: LineInput, ctx: Pick<ToolInput, "requestDate" | "service">): { status: StatusId; reason: string } {
  const k = line.kind;
  const date = ctx.requestDate;
  const service = ctx.service || "standard";
  if (!(k in KIND_OPTS) || k === "") return { status: "averifier", reason: "Type de ligne inconnu." };
  if (k === "destination") {
    return { status: "autre", reason: "Le nouveau prestataire facture son propre travail. Cette ligne fait l'objet d'un devis normal." };
  }
  if (service === "essai") {
    return {
      status: "horschamp",
      reason:
        "Version d'essai non destinée à la production et pour une durée limitée : le chapitre VI ne s'applique pas (article 31, paragraphe 2). Le client doit en être informé avant le contrat.",
    };
  }
  if (k === "abonnement") {
    return {
      status: "possible",
      reason:
        "Frais de service standard : ils sont exclus de la définition des frais de changement de fournisseur. Le service continue pendant le préavis et la période transitoire.",
    };
  }
  if (k === "penalite") {
    return line.announced
      ? {
          status: "possible",
          reason:
            "Les pénalités de résiliation anticipée sont exclues de la définition. Elle a été annoncée avant le contrat, comme le demande l'article 29, paragraphe 4. Son montant reste soumis au droit des contrats.",
        }
      : {
          status: "averifier",
          reason:
            "La pénalité doit avoir été annoncée clairement avant la conclusion du contrat (article 29, paragraphe 4). Vérifiez la proposition commerciale signée.",
        };
  }
  if (k === "multicloud") {
    return {
      status: "plafonne",
      reason:
        "En utilisation simultanée, les frais de transfert ne peuvent que répercuter les coûts de sortie occasionnés, sans les dépasser (article 34, paragraphe 2).",
    };
  }
  if (k === "specifique") {
    return {
      status: "averifier",
      reason:
        "Le règlement ne tranche pas en détail ce cas. Décrivez la prestation, faites-la accepter par un devis séparé et ne la présentez pas comme une condition du départ.",
    };
  }
  if (service === "surmesure") {
    return {
      status: "hors29",
      reason:
        "Service conçu sur mesure et non proposé à grande échelle : l'article 29 ne s'applique pas (article 31, paragraphe 1). Les clauses de l'article 25 restent obligatoires et le client doit être informé avant le contrat.",
    };
  }
  if (!parseDate(date)) return { status: "averifier", reason: "Date de la demande invalide." };
  if (date >= CUTOFF) {
    return {
      status: "interdit",
      reason:
        "À compter du 12 janvier 2027, aucun frais de changement de fournisseur ne peut être imposé au client, y compris les frais de transfert des données (article 29, paragraphe 1, et article 2, point 36).",
    };
  }
  if (k === "export" && date >= ARRETE_FR) {
    return {
      status: "zerofr",
      reason:
        "En France, le plafond des frais de transfert de données lors d'un changement de fournisseur est de zéro euro depuis le 1er décembre 2025, lendemain de la publication de l'arrêté du 17 novembre 2025, jusqu'au 12 janvier 2027. Ce montant n'est pas facturable.",
    };
  }
  return {
    status: "plafonne",
    reason:
      "Avant le 12 janvier 2027, des frais de changement réduits restent possibles, sans dépasser les coûts directement liés au changement (article 29, paragraphes 2 et 3).",
  };
}

function emptyTotals(): Record<StatusId, number> {
  return { interdit: 0, plafonne: 0, zerofr: 0, possible: 0, autre: 0, averifier: 0, horschamp: 0, hors29: 0 };
}

export function makeTexts(input: ToolInput, result: ToolOk | ToolError): [string, string, string] {
  if (!isToolOk(result)) {
    return [
      "Corrigez les données pour obtenir un texte.",
      "Corrigez les données pour obtenir un texte.",
      "Corrigez les données pour obtenir un texte.",
    ];
  }
  const n = parseNum(input.noticeMonths);
  const r = parseNum(input.retrievalDays);
  const formats = String(input.formats || "").trim() || "formats indiqués dans le contrat";
  const labels = result.timeline.labels;
  const noticeBit = Number.isFinite(n) ? n + (n > 1 ? " mois" : " mois") : "le préavis prévu au contrat";
  let feeBit = "Aucun frais de changement de fournisseur n'est facturé pour une demande présentée à compter du 12 janvier 2027.";
  if (input.service === "essai") {
    feeBit =
      "Le service est une version d'essai non destinée à la production et limitée dans le temps. Le chapitre sur le changement de fournisseur ne s'applique pas. Le client en a été informé avant le contrat.";
  } else if (input.service === "surmesure") {
    feeBit =
      "Le service a été conçu pour les besoins propres du client et n'est pas proposé à grande échelle. L'interdiction des frais de changement de fournisseur prévue à l'article 29 ne s'applique donc pas. Les autres clauses de changement de fournisseur restent applicables.";
  } else if (input.requestDate < CUTOFF) {
    feeBit =
      "Pour une demande présentée avant le 12 janvier 2027, des frais de changement réduits peuvent encore s'appliquer, dans la limite des coûts directement liés au changement. En France, les frais de transfert de données d'un changement de fournisseur sont plafonnés à zéro euro depuis le 1er décembre 2025.";
  }
  if (result.totals.plafonne > 0) {
    feeBit +=
      " Certaines lignes restent possibles dans la limite des coûts, pour " + formatCents(result.totals.plafonne) + " HT";
    if (result.rows.some((row) => row.kind === "multicloud")) {
      feeBit += ", notamment un transfert en utilisation simultanée de deux services";
    }
    feeBit += ".";
  }
  if (result.totals.zerofr > 0) {
    feeBit +=
      " L'export ou le transfert des données vers le nouveau fournisseur est plafonné à zéro euro en France, pour " +
      formatCents(result.totals.zerofr) +
      " HT : ce montant n'est pas facturable.";
  }
  if (result.totals.averifier > 0) {
    feeBit += " Des lignes restent à vérifier, pour " + formatCents(result.totals.averifier) + " HT, avant d'être reprises dans le devis.";
  }
  if (result.totals.interdit > 0) {
    feeBit += " Les lignes qui ne peuvent plus être imposées représentent " + formatCents(result.totals.interdit) + " HT.";
  }
  const warnBit =
    result.timeline.warnings.length > 0
      ? " Les délais saisis dépassent un plafond du règlement : " + result.timeline.warnings.join(" ")
      : "";
  const c1 =
    "Le client peut demander à passer à un autre fournisseur, à rapatrier ses données sur sa propre infrastructure ou à les faire effacer. La demande est datée du " +
    labels.request +
    ". Le préavis pour lancer ce changement est de " +
    noticeBit +
    ", jusqu'au " +
    labels.noticeEnd +
    ". " +
    feeBit +
    " L'abonnement reste dû jusqu'à la fin de la période transitoire, le " +
    labels.transitionEnd +
    "." +
    warnBit;
  const c2 =
    "Les données exportables comprennent toutes les données saisies ou générées par le client lors de l'utilisation du service. Elles sont restituées dans les formats suivants : " +
    formats +
    ". Le client dispose de " +
    r +
    " jours après la fin de la période transitoire pour récupérer ses données, soit jusqu'au " +
    labels.retrievalEnd +
    ", avant leur effacement.";
  let c3 = "Le présent devis couvre le travail de reprise des données réalisé par nos équipes. Il ne comprend aucune somme due à votre fournisseur actuel.";
  if (input.service === "surmesure") {
    c3 =
      "Le service décrit dans ce devis a été conçu pour les besoins propres du client et n'est pas proposé dans notre catalogue. L'interdiction des frais de changement de fournisseur prévue à l'article 29 du règlement (UE) 2023/2854 ne s'applique donc pas. Les autres clauses de changement de fournisseur restent applicables.";
  } else if (input.service === "essai") {
    c3 =
      "Le service décrit dans ce devis est une version d'essai non destinée à la production, fournie pour une durée limitée. Les obligations du chapitre sur le changement de fournisseur ne s'appliquent pas. Le client en est informé avant la conclusion du contrat.";
  } else if (result.totals.autre > 0) {
    c3 =
      "Le présent devis couvre le travail de reprise des données réalisé par nos équipes, pour " +
      formatCents(result.totals.autre) +
      " HT. Il ne comprend aucune somme due à votre fournisseur actuel.";
  }
  return [c1, c2, c3];
}

export function compute(input: ToolInput): ToolOk | ToolError {
  const errs: string[] = [];
  if (!parseDate(input.requestDate)) errs.push("Date de la demande invalide.");
  const rows: ClassifiedLine[] = [];
  const totals = emptyTotals();
  let all = 0;
  input.lines.forEach((line, i) => {
    if (!line || !line.kind) return;
    const amount = parseNum(line.amount);
    if (!Number.isFinite(amount) || amount < 0) {
      errs.push("Montant invalide à la ligne " + (i + 1) + ".");
      return;
    }
    const c = classify(line, input);
    rows.push({
      kind: line.kind,
      label: KIND_OPTS[line.kind as KindId] || line.kind,
      amount,
      status: c.status,
      statusLabel: STATUS_LABEL[c.status],
      reason: c.reason,
    });
    totals[c.status] += amount;
    all += amount;
  });
  if (errs.length) return { error: errs.join(" ") };
  const tl = timeline(input);
  if ("error" in tl && tl.error) return { error: tl.error };
  if (!("labels" in tl)) return { error: "Date de la demande invalide." };
  const keep = totals.possible + totals.plafonne + totals.hors29 + totals.horschamp;
  const ok: ToolOk = {
    error: null,
    rows,
    totals,
    all: Math.round(all * 100) / 100,
    removed: totals.interdit,
    keep: Math.round(keep * 100) / 100,
    timeline: tl,
    texts: ["", "", ""],
    summary: "",
  };
  ok.texts = makeTexts(input, ok);
  ok.summary =
    "Total des lignes : " +
    formatCents(ok.all) +
    ". Ne peut plus être imposé : " +
    formatCents(ok.removed) +
    ". Reste facturable ou plafonné : " +
    formatCents(ok.keep) +
    ".";
  return ok;
}

export function isToolOk(result: ToolOk | ToolError): result is ToolOk {
  return result.error === null;
}

function line(kind: string, amount: string, announced = false): LineInput {
  return { kind, amount, announced };
}

export const PRESET_EXEMPLE1: ToolInput = {
  requestDate: "2027-01-18",
  service: "standard",
  noticeMonths: "2",
  transitionDays: "30",
  retrievalDays: "30",
  technical: false,
  formats: "CSV et export complet de la base de données",
  lines: [
    line("reversibilite", "1500"),
    line("export", "350"),
    line("abonnement", "1350"),
    line("penalite", "900", true),
    emptyLine(),
  ],
};

export const PRESET_EXEMPLE2: ToolInput = {
  requestDate: "2027-01-18",
  service: "standard",
  noticeMonths: "1",
  transitionDays: "30",
  retrievalDays: "30",
  technical: false,
  formats: "CSV et export complet de la base de données",
  lines: [line("destination", "960"), line("destination", "1920"), line("destination", "1280"), line("destination", "320"), emptyLine()],
};

export const PRESET_AVANT: ToolInput = {
  requestDate: "2026-12-15",
  service: "standard",
  noticeMonths: "2",
  transitionDays: "30",
  retrievalDays: "30",
  technical: false,
  formats: "CSV et export complet de la base de données",
  lines: [line("reversibilite", "1500"), line("abonnement", "1350"), emptyLine(), emptyLine(), emptyLine()],
};

export const PRESET_SURMESURE: ToolInput = {
  requestDate: "2027-02-01",
  service: "surmesure",
  noticeMonths: "2",
  transitionDays: "30",
  retrievalDays: "30",
  technical: false,
  formats: "CSV et export complet de la base de données",
  lines: [line("reversibilite", "1200"), line("abonnement", "900"), emptyLine(), emptyLine(), emptyLine()],
};

export const PRESET_MULTICLOUD: ToolInput = {
  requestDate: "2027-03-01",
  service: "standard",
  noticeMonths: "2",
  transitionDays: "30",
  retrievalDays: "30",
  technical: false,
  formats: "CSV et export complet de la base de données",
  lines: [line("multicloud", "180"), line("abonnement", "450"), emptyLine(), emptyLine(), emptyLine()],
};

export const PRESET_PENALITE: ToolInput = {
  requestDate: "2027-01-25",
  service: "standard",
  noticeMonths: "3",
  transitionDays: "30",
  retrievalDays: "15",
  technical: false,
  formats: "CSV et export complet de la base de données",
  lines: [line("penalite", "900", false), line("specifique", "640"), emptyLine(), emptyLine(), emptyLine()],
};

const PRESETS: Record<PresetId, ToolInput> = {
  exemple1: PRESET_EXEMPLE1,
  exemple2: PRESET_EXEMPLE2,
  avant2027: PRESET_AVANT,
  surmesure: PRESET_SURMESURE,
  multicloud: PRESET_MULTICLOUD,
  penalite: PRESET_PENALITE,
};

export function cloneTool(input: ToolInput): ToolInput {
  return {
    ...input,
    lines: [
      { ...input.lines[0] },
      { ...input.lines[1] },
      { ...input.lines[2] },
      { ...input.lines[3] },
      { ...input.lines[4] },
    ],
  };
}

export function preset(id: PresetId | string): ToolInput {
  if (id in PRESETS) return cloneTool(PRESETS[id as PresetId]);
  return cloneTool(PRESET_EXEMPLE1);
}
