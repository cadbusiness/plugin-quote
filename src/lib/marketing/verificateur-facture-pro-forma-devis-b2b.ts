export const SLUG = "verificateur-facture-pro-forma-devis-b2b";

export const CONTEXTS = {
  france_acompte: { label: "Vente France avec acompte", exonerated: false },
  export: { label: "Export hors UE / douane", exonerated: true },
  financement: { label: "Financement / crédit-bail / banque", exonerated: false },
  intracom: { label: "Livraison intracommunautaire UE", exonerated: true },
  echantillon: { label: "Échantillon sans valeur commerciale", exonerated: true },
} as const;

export type ContextId = keyof typeof CONTEXTS;

export const CONTEXT_OPTS: Record<ContextId, string> = {
  france_acompte: CONTEXTS.france_acompte.label,
  export: CONTEXTS.export.label,
  financement: CONTEXTS.financement.label,
  intracom: CONTEXTS.intracom.label,
  echantillon: CONTEXTS.echantillon.label,
};

export const ETAPE_OPTS = {
  avant: "Pas encore d'accord : le client compare ou prépare sa demande",
  apres: "Devis accepté ou commande confirmée",
} as const;

export const TAUX_TVA_OPTS = {
  "20": "20 % (taux normal)",
  "10": "10 % (taux intermédiaire)",
  "5.5": "5,5 % (taux réduit)",
  "0": "0 % (exonéré)",
} as const;

export const MENTION_VARIANT_OPTS = {
  france: "En-tête pro forma France",
  export: "Douane / export hors UE",
  conversion: "Conversion en factures",
} as const;

export const GUARDS = ["mention", "numerotation", "compta", "nonComptable", "validite", "export"] as const;
export type GuardId = (typeof GUARDS)[number];

export const GUARD_LABELS: Record<GuardId, string> = {
  mention: "Mention « Facture pro forma » visible en haut du document",
  numerotation: "Numérotation séparée (PF-...), hors série chronologique des factures",
  compta: "Pas de comptabilisation en chiffre d'affaires ni en TVA",
  nonComptable: "Mention de non-exigibilité : document non comptable, ne permet pas la déduction de la TVA",
  validite: "Date de validité indiquée, alignée sur le devis",
  export: "Incoterm et code SH indiqués (export hors UE)",
};

export const GUARD_HINTS: Partial<Record<GuardId, string>> = {
  numerotation: "Article 242 nonies A de l'annexe II au CGI pour les factures.",
  export: "Sans objet hors export.",
};

export const GUARD_SHORT: Record<GuardId, string> = {
  mention: "mention « Facture pro forma »",
  numerotation: "numérotation séparée PF-",
  compta: "absence de comptabilisation",
  nonComptable: "mention de document non comptable",
  validite: "date de validité",
  export: "Incoterm et code SH",
};

export const DEFAULT_GUARDS: Record<GuardId, boolean> = {
  mention: true,
  numerotation: true,
  compta: true,
  nonComptable: true,
  validite: true,
  export: false,
};

export const DEFAULTS = {
  contexte: "france_acompte",
  etape: "avant",
  acompteDemande: true,
  acompteEncaisse: false,
  confusionFacture: false,
  montantHt: "18000",
  tauxTva: "20",
  pctAcompte: "30",
  numeroPf: "PF-2026-042",
  mentionVariant: "france",
} as const;

export type ProformaInput = {
  contexte?: string;
  etape?: string;
  acompteDemande?: boolean | string;
  acompteEncaisse?: boolean | string;
  confusionFacture?: boolean | string;
  montantHt?: string | number;
  tauxTva?: string | number;
  pctAcompte?: string | number;
  numeroPf?: string;
  mentionVariant?: string;
  guards?: Partial<Record<GuardId, boolean>> | null;
};

export type DiagnoseResult = {
  contexte: ContextId;
  document: string;
  explication: string;
  risque: string;
};

export type ScoreResult = {
  ok: number;
  total: number;
  pct: number;
  manquants: GuardId[];
  niveau: string;
  exportApplicable: boolean;
};

export type SimulateResult = {
  contexte: ContextId;
  exonerated: boolean;
  tauxEffectif: number;
  montantHt: number;
  tvaTotale: number;
  proformaTtc: number;
  acompteHt: number;
  tvaAcompte: number;
  acompteTtc: number;
  resteHt: number;
  resteTva: number;
  resteTtc: number;
  alertes: string[];
};

export type ProformaView = DiagnoseResult &
  SimulateResult & {
    score: ScoreResult;
    mention: string;
    mentionFrance: string;
    mentionExport: string;
    mentionConversion: string;
    kpiTvaAcompte: string;
    scoreMsg: string;
    rows: [string, string][];
  };

function round2(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function num(v: unknown, def = 0) {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : def;
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function flag(v: unknown) {
  return v === true || v === "true" || v === "1" || v === "on";
}

export function formatEuro(n: number) {
  const s = round2(n).toFixed(2);
  const parts = s.split(".");
  parts[0] = (parts[0] ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return parts[0] + "," + (parts[1] ?? "00") + " €";
}

export const fmtEur = formatEuro;

export function formatPct(n: number) {
  return String(round2(n)).replace(".", ",") + " %";
}

export const fmtPct = formatPct;

export function fmtPlain(n: number) {
  return String(round2(n)).replace(".", ",");
}

function resolveContext(value: string | undefined): ContextId {
  return value && value in CONTEXTS ? (value as ContextId) : "france_acompte";
}

export function acompteEffectifPct(input: ProformaInput) {
  const demande = flag(input.acompteDemande);
  const encaisse = flag(input.acompteEncaisse);
  if (!demande && !encaisse) return 0;
  return clamp(num(input.pctAcompte, 0), 0, 100);
}

function explicationAcompteEncaisse(ctx: ContextId) {
  if (ctx === "export") {
    return "L'acompte est encaissé : une facture d'acompte doit être émise (article 289 du CGI), numérotée dans la série des factures. Pour un export hors UE, cette facture est établie sans TVA française quand l'exonération de l'article 262 du CGI s'applique. La pro forma ne remplace pas cette facture.";
  }
  if (ctx === "intracom") {
    return "L'acompte est encaissé : une facture d'acompte doit être émise (article 289 du CGI), numérotée dans la série des factures. Pour une livraison intracommunautaire, cette facture est établie sans TVA française si l'exonération de l'article 262 ter du CGI s'applique. La pro forma ne remplace pas cette facture.";
  }
  if (ctx === "financement") {
    return "L'acompte est encaissé : une facture d'acompte doit être émise (article 289 du CGI), numérotée dans la série des factures. La TVA sur l'acompte est exigible à l'encaissement (article 269 du CGI). Si la pro forma était au nom du loueur, la facture d'acompte et la facture définitive doivent l'être aussi. La pro forma ne remplace pas cette facture.";
  }
  if (ctx === "echantillon") {
    return "L'acompte est encaissé : une facture d'acompte doit être émise (article 289 du CGI), numérotée dans la série des factures. Pour des échantillons hors UE, la facture suit le régime de TVA applicable à l'envoi. La pro forma ne remplace pas cette facture.";
  }
  return "L'acompte est encaissé : une facture d'acompte doit être émise (article 289 du CGI), numérotée dans la série des factures. La TVA sur l'acompte est exigible à l'encaissement (article 269 du CGI). La pro forma ne remplace pas cette facture.";
}

export function diagnoseProforma(input: ProformaInput): DiagnoseResult {
  const ctx = resolveContext(input.contexte);
  const avant = input.etape !== "apres";
  const acompte = flag(input.acompteDemande);
  const encaisse = flag(input.acompteEncaisse);
  const pctEffectif = acompteEffectifPct(input);
  let doc: string;
  let explication: string;
  let risque: string;

  if (encaisse) {
    doc = "Facture d'acompte";
    explication = explicationAcompteEncaisse(ctx);
    risque = "moyen";
  } else if (ctx === "export") {
    doc = "Facture pro forma";
    explication =
      "Pour un export hors UE, la pro forma sert à la douane, au transitaire ou à la banque du client. Elle est établie sans TVA française quand l'exonération de l'article 262 du CGI s'applique, avec l'Incoterm, le code SH et le pays d'origine. La facture définitive est émise à l'expédition, dans la série des factures.";
    risque = "moyen";
  } else if (ctx === "intracom") {
    doc = avant ? "Devis" : "Facture pro forma";
    explication = avant
      ? "Avant l'accord, un devis suffit. Si le client demande une pro forma, établissez-la sans TVA française si l'exonération de l'article 262 ter du CGI s'applique, avec le numéro de TVA intracommunautaire du client."
      : "La pro forma peut servir au client ou à son transitaire. Elle est établie sans TVA française si l'exonération de l'article 262 ter du CGI s'applique (client assujetti identifié dans un autre État membre, numéro de TVA communiqué).";
    risque = "moyen";
  } else if (ctx === "financement") {
    doc = "Facture pro forma";
    explication =
      "La banque ou le loueur demande souvent une pro forma, parfois à son nom, avec le nom du client utilisateur et le lieu d'installation. Si le document est établi au nom du loueur, la facture définitive devra l'être aussi. Tant que le financement n'est pas accordé, ne lancez pas la fabrication d'un matériel spécifique.";
    risque = "faible";
  } else if (ctx === "echantillon") {
    doc = "Facture pro forma";
    explication =
      "Pour des échantillons gratuits envoyés hors UE, la pro forma indique une valeur à des fins douanières uniquement, avec la mention « Échantillons sans valeur commerciale ». La valeur doit rester cohérente avec le coût réel des produits.";
    risque = "faible";
  } else if (avant && (!acompte || pctEffectif === 0)) {
    doc = "Devis";
    explication =
      "Avant l'accord et sans acompte à demander, le devis est le bon document. Un devis qui contient les éléments essentiels et montre la volonté d'être lié est une offre (articles 1113 et 1114 du code civil).";
    risque = "faible";
  } else {
    doc = "Facture pro forma";
    explication =
      "La pro forma peut servir à demander l'acompte prévu au devis. À réception du paiement, émettez une facture d'acompte, puis la facture définitive à la livraison, qui déduit l'acompte facturé.";
    risque = "faible";
  }

  if (flag(input.confusionFacture)) {
    risque = "élevé";
  }
  return { contexte: ctx, document: doc, explication, risque };
}

export function scoreGuards(guards: Partial<Record<GuardId, boolean>> | null | undefined, contexte: string): ScoreResult {
  const isExport = contexte === "export" || contexte === "echantillon";
  const applicable = GUARDS.filter((g) => g !== "export" || isExport);
  const ok = applicable.filter((g) => !!(guards && guards[g])).length;
  const manquants = applicable.filter((g) => !(guards && guards[g]));
  const pct = applicable.length ? Math.round((ok / applicable.length) * 100) : 0;
  const niveau = pct === 100 ? "conforme" : pct >= 60 ? "a_corriger" : "risque";
  return { ok, total: applicable.length, pct, manquants, niveau, exportApplicable: isExport };
}

export function simulateProforma(input: ProformaInput): SimulateResult {
  const ctx = resolveContext(input.contexte);
  const ht = Math.max(0, num(input.montantHt, 0));
  const taux = clamp(num(input.tauxTva, 20), 0, 100);
  const pctSaisi = clamp(num(input.pctAcompte, 0), 0, 100);
  const pct = acompteEffectifPct(input);
  const exonerated = CONTEXTS[ctx].exonerated;
  const tauxEffectif = exonerated ? 0 : taux;
  const tvaTotale = round2((ht * tauxEffectif) / 100);
  const ttc = round2(ht + tvaTotale);
  const acompteHt = round2((ht * pct) / 100);
  const tvaAcompte = round2((acompteHt * tauxEffectif) / 100);
  const acompteTtc = round2(acompteHt + tvaAcompte);
  const resteHt = round2(ht - acompteHt);
  const resteTva = round2(tvaTotale - tvaAcompte);
  const resteTtc = round2(ttc - acompteTtc);
  const alertes: string[] = [];
  if (exonerated && taux > 0) {
    alertes.push(
      "Ce contexte est en principe sans TVA française : un taux de " +
        formatPct(taux) +
        " saisi n'est pas appliqué. Si cette TVA passe sur la facture définitive, elle est due par celui qui la mentionne (CGI 283, 3).",
    );
  }
  if (flag(input.confusionFacture)) {
    alertes.push(
      "Risque CGI 283, 3 : si le document est traité comme une facture, la TVA qui y figure peut être due du seul fait de sa mention, et un numéro pris dans la série des factures casse la séquence chronologique.",
    );
  }
  if (!flag(input.acompteDemande) && !flag(input.acompteEncaisse) && pctSaisi > 0) {
    alertes.push(
      "La case « Un acompte est demandé avant la livraison » est décochée : le taux d'acompte saisi n'est pas appliqué. L'acompte demandé est de 0,00 €.",
    );
  }
  if (ctx === "france_acompte" && pct === 0 && input.etape !== "apres" && !flag(input.acompteEncaisse)) {
    alertes.push("Aucun acompte demandé : un devis suffit en général avant l'accord.");
  }
  return {
    contexte: ctx,
    exonerated,
    tauxEffectif,
    montantHt: round2(ht),
    tvaTotale,
    proformaTtc: ttc,
    acompteHt,
    tvaAcompte,
    acompteTtc,
    resteHt,
    resteTva,
    resteTtc,
    alertes,
  };
}

export function generateProformaMention(input: ProformaInput, variant: string) {
  const sim = simulateProforma(input);
  const numero = (input.numeroPf && String(input.numeroPf).trim()) || "PF-2026-042";
  const pct = acompteEffectifPct(input);
  if (variant === "export") {
    return (
      "FACTURE PRO FORMA N° " +
      numero +
      " - EXPORT\n" +
      "Livraison exonérée de TVA, article 262 I du code général des impôts (biens expédiés hors de l'Union européenne).\n" +
      "Montant total : " +
      formatEuro(sim.montantHt) +
      " HT, TVA : 0,00 €.\n" +
      "Incoterm : [Incoterm] [lieu convenu], Incoterms 2020.\n" +
      "Code SH : [code] - Pays d'origine : [France] - Nombre de colis : [n] - Poids brut : [kg].\n" +
      "Document établi pour les formalités douanières et bancaires. Il ne constitue pas une facture définitive et ne donne lieu à aucune comptabilisation."
    );
  }
  if (variant === "conversion") {
    return (
      "Acompte et facturation. À l'acceptation du devis n° [D-2026-118], un acompte de " +
      formatPct(pct) +
      " du montant TTC, soit " +
      formatEuro(sim.acompteTtc) +
      " TTC, est demandé au moyen de la facture pro forma n° " +
      numero +
      ". " +
      "À réception de l'acompte, le fournisseur émet une facture d'acompte numérotée dans la série de ses factures. " +
      "À la livraison, la facture définitive reprend le montant total de " +
      formatEuro(sim.proformaTtc) +
      " TTC et déduit l'acompte facturé ; le reste à payer est de " +
      formatEuro(sim.resteTtc) +
      " TTC. " +
      "La facture pro forma ne remplace ni la facture d'acompte ni la facture définitive."
    );
  }
  return (
    "FACTURE PRO FORMA N° " +
    numero +
    "\n" +
    "Document établi à partir du devis n° [D-2026-118].\n" +
    "Montant total : " +
    formatEuro(sim.montantHt) +
    " HT, TVA " +
    formatPct(sim.tauxEffectif) +
    " : " +
    formatEuro(sim.tvaTotale) +
    ", soit " +
    formatEuro(sim.proformaTtc) +
    " TTC (TVA indicative).\n" +
    (pct > 0 ? "Acompte demandé à la commande : " + formatPct(pct) + ", soit " + formatEuro(sim.acompteTtc) + " TTC.\n" : "") +
    "Cette facture pro forma est un document d'information. Elle ne constitue pas une facture au sens de l'article 289 du code général des impôts, ne donne lieu à aucune comptabilisation et ne permet pas la déduction de la TVA. Une facture d'acompte sera émise à réception du paiement, et la facture définitive sera émise à la livraison.\n" +
    "Validité : jusqu'au [date], dans les conditions du devis n° [D-2026-118]."
  );
}

export function compute(input: ProformaInput = {}): ProformaView {
  const merged: ProformaInput = {
    contexte: input.contexte ?? DEFAULTS.contexte,
    etape: input.etape ?? DEFAULTS.etape,
    acompteDemande: input.acompteDemande ?? DEFAULTS.acompteDemande,
    acompteEncaisse: input.acompteEncaisse ?? DEFAULTS.acompteEncaisse,
    confusionFacture: input.confusionFacture ?? DEFAULTS.confusionFacture,
    montantHt: input.montantHt ?? DEFAULTS.montantHt,
    tauxTva: input.tauxTva ?? DEFAULTS.tauxTva,
    pctAcompte: input.pctAcompte ?? DEFAULTS.pctAcompte,
    numeroPf: input.numeroPf ?? DEFAULTS.numeroPf,
    mentionVariant: input.mentionVariant ?? DEFAULTS.mentionVariant,
    guards: input.guards ?? DEFAULT_GUARDS,
  };
  const diag = diagnoseProforma(merged);
  const sim = simulateProforma(merged);
  const score = scoreGuards(merged.guards, merged.contexte ?? DEFAULTS.contexte);
  const mentionFrance = generateProformaMention(merged, "france");
  const mentionExport = generateProformaMention(merged, "export");
  const mentionConversion = generateProformaMention(merged, "conversion");
  const variant = merged.mentionVariant ?? "france";
  const mention = variant === "export" ? mentionExport : variant === "conversion" ? mentionConversion : mentionFrance;
  const scoreMsg = score.manquants.length
    ? "À compléter : " + score.manquants.map((g) => GUARD_SHORT[g]).join(", ") + "."
    : "Tous les garde-fous applicables sont cochés.";
  return {
    ...diag,
    ...sim,
    score,
    mention,
    mentionFrance,
    mentionExport,
    mentionConversion,
    kpiTvaAcompte: sim.exonerated ? "0,00 € (exonéré)" : formatEuro(sim.tvaAcompte),
    scoreMsg,
    rows: [
      ["Montant total HT", formatEuro(sim.montantHt)],
      ["TVA sur le total (" + formatPct(sim.tauxEffectif) + ")", formatEuro(sim.tvaTotale)],
      ["Acompte HT", formatEuro(sim.acompteHt)],
      ["TVA sur l'acompte, exigible à l'encaissement", formatEuro(sim.tvaAcompte)],
      ["Reste à payer HT après acompte", formatEuro(sim.resteHt)],
      ["Reste à payer TTC après acompte", formatEuro(sim.resteTtc)],
    ],
  };
}
