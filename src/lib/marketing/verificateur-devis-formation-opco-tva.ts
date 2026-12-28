export const SLUG = "verificateur-devis-formation-opco-tva";

export const CONTEXT_OPTS = {
  opco_subrogation: "Financement OPCO avec subrogation de paiement",
  opco_direct: "Financement OPCO sans subrogation (avance par l'entreprise)",
  fonds_propres: "Financement intégral sur fonds propres de l'entreprise",
  sous_traitance: "Sous-traitance pour un organisme donneur d'ordre",
} as const;

export type ContextId = keyof typeof CONTEXT_OPTS;

export const GUARD_KEYS = [
  "nda",
  "qualiopi",
  "programme",
  "dureeTauxFoad",
  "suiviSanction",
  "prixReglement",
  "clauseL6354",
] as const;

export type GuardId = (typeof GUARD_KEYS)[number];

export const GUARD_LABELS: Record<GuardId, string> = {
  nda: "Numéro NDA et mention légale",
  qualiopi: "Mention Qualiopi (ou non-éligibilité OPCO)",
  programme: "Intitulé, objectifs, contenu et moyens",
  dureeTauxFoad: "Durée, période et taux à distance (%)",
  suiviSanction: "Modalités de suivi et de sanction",
  prixReglement: "Prix, TVA exacte et reste à charge",
  clauseL6354: "Clause L. 6354-1 et dédit séparé",
};

export const DEFAULT_CHECKS: Record<GuardId, boolean> = {
  nda: true,
  qualiopi: true,
  programme: true,
  dureeTauxFoad: true,
  suiviSanction: true,
  prixReglement: true,
  clauseL6354: true,
};

export const DEFAULTS = {
  contexte: "opco_subrogation" as ContextId,
  ndaActif: true,
  qualiopiActif: true,
  attestationTvaDreets: true,
  franchiseTva: false,
  fraisAnnexesLies: false,
  montantPedagoHt: "3200",
  fraisAnnexesHt: "0",
  dureeTotaleH: "14",
  heuresDistancielH: "0",
  plafondOpcoHt: "2100",
  heuresNonRealiseesH: "0",
  tauxDeditPct: "50",
};

export type FormationInput = {
  contexte?: string;
  ndaActif?: boolean;
  qualiopiActif?: boolean;
  attestationTvaDreets?: boolean;
  franchiseTva?: boolean;
  fraisAnnexesLies?: boolean;
  montantPedagoHt?: number | string;
  fraisAnnexesHt?: number | string;
  dureeTotaleH?: number | string;
  heuresDistancielH?: number | string;
  plafondOpcoHt?: number | string;
  heuresNonRealiseesH?: number | string;
  tauxDeditPct?: number | string;
  checks?: Partial<Record<GuardId, boolean>> | null;
};

export type DiagStatut = "ok" | "warn" | "bad";

export type DiagnoseResult = {
  statut: DiagStatut;
  titre: string;
  resume: string;
  regimeTva: "exonere_261" | "franchise_293b" | "tva_20";
  tauxTvaPedago: number;
  alertes: string[];
  notes: string[];
  contexte: ContextId;
  isOpco: boolean;
  nda: boolean;
  qualiopi: boolean;
};

export type ScoreResult = {
  score: number;
  total: number;
  statut: DiagStatut;
  verdict: string;
  manquants: string[];
};

export type SimResult = {
  pedagoHt: number;
  fraisHt: number;
  dureeH: number;
  distH: number;
  nonRealH: number;
  tauxFoadPct: number;
  tauxTvaPedago: number;
  tauxTvaFrais: number;
  tvaPedago: number;
  tvaFrais: number;
  totalHt: number;
  totalTva: number;
  totalTtc: number;
  totalFacturableHt: number;
  tvaFacturable: number;
  totalTtcFacturable: number;
  partPlafondHt: number;
  partOpcoHt: number;
  resteAChargeEntrepriseHt: number;
  resteAChargeEntrepriseTtc: number;
  montantRealiseHt: number;
  montantInexecuteHt: number;
  indemniteDeditClient: number;
};

export type MoneyView = {
  blocked: boolean;
  partOpcoHt: number;
  resteHt: number;
  resteTtc: number;
  aReglerTtc: number;
  coutNetTtc: number;
  showNet: boolean;
  partLabel: string;
  aReglerLabel: string;
  netLabel: string;
};

export type ClauseSet = {
  convention: string;
  opcoTva: string;
  dedit: string;
};

export type FormationView = {
  diag: DiagnoseResult;
  score: ScoreResult;
  sim: SimResult;
  money: MoneyView;
  clauses: ClauseSet;
  badge: string;
  scoreLine: string;
  inexecText: string | null;
  tvaLabel: string;
};

function clampNum(v: unknown, min?: number, max?: number): number {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? ""));
  let x = Number.isFinite(n) ? n : 0;
  if (typeof min === "number" && x < min) x = min;
  if (typeof max === "number" && x > max) x = max;
  return x;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatFrNumber(n: number, decimals: number): string {
  const val = Number.isFinite(n) ? n : 0;
  const neg = val < 0;
  const abs = Math.abs(val);
  const fixed = abs.toFixed(decimals);
  const parts = fixed.split(".");
  parts[0] = (parts[0] ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const out = decimals > 0 ? parts[0] + "," + parts[1] : parts[0];
  return (neg ? "-" : "") + out;
}

export function formatEuro(n: number): string {
  return formatFrNumber(round2(n), 2) + " €";
}

export function formatPct(n: number): string {
  const r = Math.round((clampNum(n, 0, 100) + Number.EPSILON) * 10) / 10;
  const isInt = Math.abs(r - Math.round(r)) < 0.0001;
  return (isInt ? String(Math.round(r)) : formatFrNumber(r, 1)) + " %";
}

function formatHeures(n: number): string {
  const dec = Math.abs(n % 1) < 0.0001 ? 0 : 1;
  return formatFrNumber(n, dec) + " h";
}

function asContext(value: string | undefined): ContextId {
  if (value && value in CONTEXT_OPTS) return value as ContextId;
  return "opco_subrogation";
}

export function diagnoseFormationDevis(input: FormationInput): DiagnoseResult {
  const contexte = asContext(input.contexte);
  const nda = Boolean(input.ndaActif);
  const qualiopi = Boolean(input.qualiopiActif);
  const attDreets = Boolean(input.attestationTvaDreets);
  const franchise = Boolean(input.franchiseTva);
  const isOpco = contexte === "opco_subrogation" || contexte === "opco_direct";
  const alertes: string[] = [];
  const notes: string[] = [];

  if (!nda) {
    alertes.push(
      "Aucun numéro de déclaration d'activité (NDA) : l'article L. 6351-1 impose son dépôt dès la première convention de formation.",
    );
  }
  if (isOpco && !qualiopi) {
    alertes.push("Sans certification Qualiopi active (art. L. 6316-1), l'OPCO refusera la prise en charge de l'action.");
  }
  if (attDreets && franchise) {
    notes.push(
      "Cumul inutile : avec l'attestation DREETS (CGI art. 261-4-4°a), l'exonération formation prime sur la franchise en base.",
    );
  }

  let regimeTva: DiagnoseResult["regimeTva"] = "tva_20";
  let tauxTvaPedago = 20;
  if (attDreets) {
    regimeTva = "exonere_261";
    tauxTvaPedago = 0;
  } else if (franchise) {
    regimeTva = "franchise_293b";
    tauxTvaPedago = 0;
  }

  let statut: DiagStatut = "ok";
  let titre = "Devis compatible avec un financement OPCO";
  let resume = "Le statut réglementaire de l'organisme permet d'émettre un devis valant convention (art. D. 6353-1).";

  if (!nda) {
    statut = "bad";
    if (isOpco) {
      titre = "Risque élevé de refus de prise en charge OPCO";
      resume = "Corrigez le statut NDA ou Qualiopi avant de promettre un financement OPCO au client.";
    } else if (contexte === "sous_traitance") {
      titre = "Déclaration d'activité manquante";
      resume =
        "L'article L. 6351-1 impose une déclaration d'activité dès la première convention. En sous-traitance, le devis lie votre structure au donneur d'ordre, mais le NDA reste exigé pour exercer l'activité de formation.";
    } else {
      titre = "Déclaration d'activité manquante";
      resume = qualiopi
        ? "L'article L. 6351-1 impose le dépôt d'une déclaration d'activité dès la première convention de formation, y compris lorsque l'entreprise finance l'action sur ses fonds propres."
        : "L'article L. 6351-1 impose le dépôt d'une déclaration d'activité dès la première convention de formation. Qualiopi n'est pas exigé sur fonds propres, mais le devis doit indiquer que l'action n'est pas finançable par un OPCO tant que la certification est absente.";
    }
  } else if (isOpco && !qualiopi) {
    statut = "bad";
    titre = "Risque élevé de refus de prise en charge OPCO";
    resume = "Corrigez le statut NDA ou Qualiopi avant de promettre un financement OPCO au client.";
  } else if (contexte === "fonds_propres") {
    statut = qualiopi ? "ok" : "warn";
    titre = "Financement sur fonds propres de l'entreprise";
    resume = qualiopi
      ? "Le financement ne passe pas par un OPCO ; un devis complet reste recommandé pour cadrer le périmètre et la TVA."
      : "Qualiopi n'est pas exigé sur fonds propres, mais indiquez clairement sur le devis que l'action n'est pas finançable par un OPCO.";
  } else if (contexte === "sous_traitance") {
    statut = "warn";
    titre = "Intervention en sous-traitance pour un donneur d'ordre";
    resume =
      "Votre devis lie votre structure à l'organisme donneur d'ordre (qui porte la convention client et les exigences Qualiopi vis-à-vis de l'OPCO).";
  } else if (contexte === "opco_direct") {
    statut = "ok";
    titre = "Financement OPCO sans subrogation (avance entreprise)";
    resume = "L'entreprise règle 100 % du devis et demande son remboursement à l'OPCO après remise du certificat de réalisation.";
  }

  return { statut, titre, resume, regimeTva, tauxTvaPedago, alertes, notes, contexte, isOpco, nda, qualiopi };
}

export function scoreMentionsConvention(checks: FormationInput["checks"]): ScoreResult {
  const manquants: string[] = [];
  let score = 0;
  for (const key of GUARD_KEYS) {
    if (checks && checks[key]) score += 1;
    else manquants.push(GUARD_LABELS[key]);
  }
  const statut: DiagStatut = score === GUARD_KEYS.length ? "ok" : score >= 5 ? "warn" : "bad";
  const verdict =
    score === GUARD_KEYS.length
      ? "Devis valant convention complet (7/7)"
      : score >= 5
        ? "À compléter avant envoi (" + score + "/7)"
        : "Incomplet pour un dossier OPCO (" + score + "/7)";
  return { score, total: GUARD_KEYS.length, statut, verdict, manquants };
}

export function simulateFormationDevis(input: FormationInput): SimResult {
  const ctx = asContext(input.contexte);
  const pedagoHt = round2(clampNum(input.montantPedagoHt, 0));
  const fraisHt = round2(clampNum(input.fraisAnnexesHt, 0));
  const dureeH = clampNum(input.dureeTotaleH, 0);
  const distH = clampNum(input.heuresDistancielH, 0, dureeH);
  const nonRealH = clampNum(input.heuresNonRealiseesH, 0, dureeH);
  const plafondOpco = round2(clampNum(input.plafondOpcoHt, 0));
  const tauxDedit = clampNum(input.tauxDeditPct, 0, 100);
  const attDreets = Boolean(input.attestationTvaDreets);
  const franchise = Boolean(input.franchiseTva);
  const fraisLies = Boolean(input.fraisAnnexesLies);

  const tauxFoadPct = dureeH > 0 ? Math.round(((distH / dureeH) * 100 + Number.EPSILON) * 10) / 10 : 0;
  const tauxTvaPedago = attDreets || franchise ? 0 : 20;
  const tauxTvaFrais = attDreets ? (fraisLies ? 0 : 20) : franchise ? 0 : 20;

  const tvaPedagoDevis = round2(pedagoHt * (tauxTvaPedago / 100));
  const tvaFrais = round2(fraisHt * (tauxTvaFrais / 100));
  const totalHt = round2(pedagoHt + fraisHt);
  const totalTvaDevis = round2(tvaPedagoDevis + tvaFrais);
  const totalTtcDevis = round2(totalHt + totalTvaDevis);

  const isOpco = ctx === "opco_subrogation" || ctx === "opco_direct";
  const ratioNonReal = dureeH > 0 ? nonRealH / dureeH : 0;
  const montantInexecuteHt = round2(pedagoHt * ratioNonReal);
  const montantRealiseHt = round2(pedagoHt - montantInexecuteHt);
  const inexecute = nonRealH > 0;
  const tvaPedago = inexecute ? round2(montantRealiseHt * (tauxTvaPedago / 100)) : tvaPedagoDevis;
  const totalTva = inexecute ? round2(tvaPedago + tvaFrais) : totalTvaDevis;
  const totalFacturableHt = inexecute ? round2(montantRealiseHt + fraisHt) : totalHt;
  const tvaFacturable = totalTva;
  const totalTtcFacturable = inexecute ? round2(totalFacturableHt + tvaFacturable) : totalTtcDevis;
  const totalTtc = totalTtcDevis;
  const partPlafondHt = isOpco ? round2(Math.min(pedagoHt, plafondOpco)) : 0;
  const partOpcoHt = isOpco ? round2(Math.min(partPlafondHt, montantRealiseHt)) : 0;
  const resteAChargeEntrepriseHt = round2(Math.max(0, totalFacturableHt - partOpcoHt));
  const resteAChargeEntrepriseTtc = round2(resteAChargeEntrepriseHt + tvaFacturable);
  const indemniteDeditClient = round2(montantInexecuteHt * (tauxDedit / 100));

  return {
    pedagoHt,
    fraisHt,
    dureeH,
    distH,
    nonRealH,
    tauxFoadPct,
    tauxTvaPedago,
    tauxTvaFrais,
    tvaPedago,
    tvaFrais,
    totalHt,
    totalTva: totalTvaDevis,
    totalTtc,
    totalFacturableHt,
    tvaFacturable,
    totalTtcFacturable,
    partPlafondHt,
    partOpcoHt,
    resteAChargeEntrepriseHt,
    resteAChargeEntrepriseTtc,
    montantRealiseHt,
    montantInexecuteHt,
    indemniteDeditClient,
  };
}

export function settleFormationDevis(input: FormationInput, sim: SimResult): MoneyView {
  const diag = diagnoseFormationDevis(input);
  const blocked = diag.isOpco && (!diag.nda || !diag.qualiopi);
  const partOpcoHt = blocked ? 0 : sim.partOpcoHt;
  const resteHt = round2(Math.max(0, sim.totalFacturableHt - partOpcoHt));
  const resteTtc = round2(resteHt + sim.tvaFacturable);
  const subro = diag.contexte === "opco_subrogation" && !blocked;
  const direct = diag.contexte === "opco_direct" && !blocked;
  const aReglerTtc = subro ? resteTtc : sim.totalTtcFacturable;
  const coutNetTtc = subro ? resteTtc : direct ? resteTtc : sim.totalTtcFacturable;

  let partLabel = "Part OPCO (HT)";
  let aReglerLabel = "À régler (TTC)";
  const netLabel = "Coût net après remboursement OPCO (TTC)";
  if (subro) {
    partLabel = "Part OPCO (HT)";
    aReglerLabel = "Reste à charge entreprise TTC";
  } else if (direct) {
    partLabel = "Remboursement OPCO estimé (HT)";
    aReglerLabel = "À régler à l'organisme (TTC)";
  } else if (blocked) {
    partLabel = "Part OPCO retenue (HT)";
    aReglerLabel = "À régler par l'entreprise (TTC)";
  } else if (diag.contexte === "sous_traitance") {
    partLabel = "Part OPCO (HT)";
    aReglerLabel = "Total facturé au donneur d'ordre (TTC)";
  } else {
    partLabel = "Part OPCO (HT)";
    aReglerLabel = "Total dû par l'entreprise (TTC)";
  }

  return {
    blocked,
    partOpcoHt,
    resteHt,
    resteTtc,
    aReglerTtc,
    coutNetTtc,
    showNet: direct,
    partLabel,
    aReglerLabel,
    netLabel,
  };
}

export function tvaMention(diag: DiagnoseResult, sim: SimResult): string {
  if (diag.regimeTva === "exonere_261") {
    if (sim.tauxTvaFrais > 0 && sim.fraisHt > 0) {
      return (
        "Prix pédagogique exonéré de TVA (article 261, 4, 4° a du CGI, attestation DREETS). Frais annexes non étroitement liés : TVA 20 % (" +
        formatEuro(sim.tvaFrais) +
        "). Total TTC : " +
        formatEuro(sim.totalTtcFacturable) +
        "."
      );
    }
    return "Exonération de TVA en application de l'article 261, 4, 4° a du CGI (attestation DREETS).";
  }
  if (diag.regimeTva === "franchise_293b") {
    return "TVA non applicable, art. 293 B du CGI.";
  }
  return "TVA au taux normal de 20 % (" + formatEuro(sim.tvaFacturable) + "), total TTC : " + formatEuro(sim.totalTtcFacturable) + ".";
}

export function generateFormationMentions(input: FormationInput, sim: SimResult): ClauseSet {
  const diag = diagnoseFormationDevis(input);
  const money = settleFormationDevis(input, sim);
  const ctx = diag.contexte;
  const tax = tvaMention(diag, sim);
  const convention =
    "Devis approuvé valant convention de formation professionnelle (art. L. 6353-1 et D. 6353-1 du code du travail).\n" +
    "Durée totale : " +
    formatHeures(sim.dureeH) +
    ", dont " +
    formatHeures(sim.distH) +
    " à distance (taux d'enseignements à distance : " +
    formatPct(sim.tauxFoadPct) +
    ").\n" +
    "Intitulé, objectifs, contenu, moyens prévus, période de réalisation, suivi (émargements) et sanction : détaillés au programme annexé.\n" +
    (sim.nonRealH > 0
      ? "Prix pédagogique HT du devis : " +
        formatEuro(sim.pedagoHt) +
        ". Montant facturable HT après inexécution (art. L. 6354-1) : " +
        formatEuro(sim.totalFacturableHt) +
        " (" +
        formatEuro(sim.montantRealiseHt) +
        " HT de formation réalisée + " +
        formatEuro(sim.fraisHt) +
        " HT de frais annexes). "
      : "Prix total HT : " + formatEuro(sim.totalHt) + ". ") +
    tax;

  let opcoTva = "";
  if (ctx === "opco_subrogation") {
    if (money.blocked) {
      opcoTva =
        "Financement OPCO avec subrogation demandé, mais la prise en charge est bloquée sans NDA actif ou sans certification Qualiopi (art. L. 6316-1 et L. 6351-1). Part OPCO retenue : " +
        formatEuro(money.partOpcoHt) +
        ". L'entreprise cliente reste redevable " +
        (sim.nonRealH > 0
          ? "du prix facturable restant dû (" + formatEuro(money.aReglerTtc) + ")"
          : "de l'intégralité du prix (" + formatEuro(money.aReglerTtc) + ")") +
        ".\n" +
        tax;
    } else {
      opcoTva =
        "Financement OPCO avec subrogation de paiement : la demande de prise en charge incombe à l'entreprise cliente avant le démarrage. Part estimée OPCO (HT) : " +
        formatEuro(money.partOpcoHt) +
        ". Reste à charge estimé entreprise (TTC, TVA incluse) : " +
        formatEuro(money.aReglerTtc) +
        ". À défaut d'accord reçu avant le début de la session, ou en cas de refus ou de réduction par l'OPCO, l'entreprise cliente reste redevable " +
        (sim.nonRealH > 0
          ? "du prix facturable restant dû (" + formatEuro(sim.totalTtcFacturable) + ")"
          : "de l'intégralité du prix (" + formatEuro(sim.totalTtc) + ")") +
        ".\n" +
        tax;
    }
  } else if (ctx === "opco_direct") {
    if (money.blocked) {
      opcoTva =
        "Financement OPCO sans subrogation demandé, mais aucun remboursement ne peut être promis sans NDA actif et sans certification Qualiopi. Remboursement OPCO estimé : " +
        formatEuro(money.partOpcoHt) +
        ". L'entreprise cliente règle la totalité (" +
        formatEuro(money.aReglerTtc) +
        ").\n" +
        tax;
    } else {
      opcoTva =
        "Financement OPCO sans subrogation : l'entreprise cliente règle la totalité de la facture (" +
        formatEuro(money.aReglerTtc) +
        ") à l'organisme et sollicite ensuite son remboursement auprès de son OPCO (remboursement estimé : " +
        formatEuro(money.partOpcoHt) +
        ") sur présentation de la facture acquittée et du certificat de réalisation.\n" +
        tax;
    }
  } else if (ctx === "fonds_propres") {
    opcoTva =
      "Financement intégral sur fonds propres de l'entreprise cliente : total dû " +
      formatEuro(money.aReglerTtc) +
      ". " +
      (input.qualiopiActif ? "" : "Organisme non certifié Qualiopi : action non éligible aux financements OPCO ou publics. ") +
      tax;
  } else {
    opcoTva =
      "Prestation en sous-traitance pour organisme donneur d'ordre : facturation adressée exclusivement au donneur d'ordre pour un total de " +
      formatEuro(money.aReglerTtc) +
      ".\n" +
      tax;
  }

  if (sim.nonRealH > 0) {
    opcoTva +=
      "\nTout dédit éventuel (art. L. 6354-1) fait l'objet d'une facturation distincte à la seule charge de l'entreprise.";
  }

  const tauxDedit = clampNum(input.tauxDeditPct, 0, 100);
  const dedit =
    "Inexécution et annulation (art. L. 6354-1 du code du travail) : en cas d'inexécution totale ou partielle de la prestation de formation, l'organisme rembourse les sommes indûment perçues ; seules les heures réellement effectuées et justifiées sont facturées au titre de la formation. En cas d'annulation tardive du fait du client, une indemnité forfaitaire de dédit de " +
    formatPct(tauxDedit) +
    " des heures annulées est facturée séparément à l'entreprise cliente uniquement et ne peut jamais être imputée sur un financement OPCO.";

  return { convention, opcoTva, dedit };
}

function badgeLabel(statut: DiagStatut): string {
  if (statut === "ok") return "Conforme";
  if (statut === "warn") return "Vigilance";
  return "Blocage probable";
}

export function buildView(input: FormationInput): FormationView {
  const diag = diagnoseFormationDevis(input);
  const score = scoreMentionsConvention(input.checks);
  const sim = simulateFormationDevis(input);
  const money = settleFormationDevis(input, sim);
  const clauses = generateFormationMentions(input, sim);
  const tax = tvaMention(diag, sim);
  const notes = [...diag.notes];

  if (diag.nda && input.checks && input.checks.nda === false) {
    notes.push("Le NDA est actif, mais la checklist indique que le numéro ne figure pas encore sur le devis.");
  }
  if (!diag.nda && input.checks && input.checks.nda) {
    notes.push("La checklist coche une mention NDA, alors que le statut organisme indique que le NDA n'est pas actif.");
  }
  if (diag.isOpco && !money.blocked && sim.partPlafondHt === 0) {
    notes.push(
      sim.nonRealH > 0
        ? "Plafond OPCO à 0 € : la part OPCO estimée reste nulle et l'entreprise supporte le montant facturable après inexécution."
        : "Plafond OPCO à 0 € : la part OPCO estimée reste nulle et l'entreprise supporte l'intégralité du prix.",
    );
  }

  let inexecText: string | null = null;
  if (sim.nonRealH > 0) {
    inexecText =
      "Inexécution partielle (art. L. 6354-1) : " +
      formatEuro(sim.montantRealiseHt) +
      " HT effectivement réalisés ; " +
      formatEuro(sim.montantInexecuteHt) +
      " HT non facturables comme formation (à rembourser si perçus). Indemnité de dédit facturable séparément à l'entreprise cliente uniquement : " +
      formatEuro(sim.indemniteDeditClient) +
      ".";
    if (!money.blocked && sim.partOpcoHt < sim.partPlafondHt) {
      inexecText += " La part OPCO est limitée aux heures réalisées : " + formatEuro(money.partOpcoHt) + " HT.";
    }
  }

  const scoreLine =
    "Checklist D. 6353-1 : " + score.verdict + (score.manquants.length ? " (manque : " + score.manquants.join(", ") + ")" : "");

  return {
    diag: { ...diag, notes },
    score,
    sim,
    money,
    clauses,
    badge: badgeLabel(diag.statut),
    scoreLine,
    inexecText,
    tvaLabel: tax,
  };
}
