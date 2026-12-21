/* eslint-disable */
// @ts-nocheck


  var SLUG = "verificateur-regime-machine-directive-reglement-2027";
  var SEUIL = { y: 2027, m: 1, d: 20 };
  var LABEL_SETS = {
    objet: { machine: "Machine neuve", ensemble: "Ensemble de machines vendu comme un tout", quasi: "Quasi-machine à incorporer", occasion: "Machine d'occasion", modif: "Modification d'une machine existante" },
    role: { fabricant: "Fabricant", donneur: "Donneur d'ordre qui fait fabriquer et vend sous sa marque", importateur: "Importateur (produit hors de l'Union)", distributeur: "Distributeur (revente sous la marque du fabricant)", distributeur_marque: "Distributeur qui vend sous son propre nom", modificateur: "Prestataire qui modifie la machine d'un client" },
    annexe: { aucune: "Aucune catégorie de l'annexe I", B: "Annexe I, partie B", A: "Annexe I, partie A" },
    connectee: { non: "Non", oui: "Oui" },
    notice: { numerique: "Numérique", papier: "Papier" },
    langue: { fr: "Français", autre: "Autre langue" },
    cause: { client: "Le client", fournisseur: "Le fournisseur" }
  };
  var STATUT_LABELS = { ok: "Conforme au texte", warn: "À revoir", bad: "Problème", info: "Information" };
  var NUM_BOUNDS = {
    prix: [0, 100000000, "96000"], marge: [0, 100, "18"], h1: [0, 100000, "38"], t1: [0, 10000, "85"],
    h2: [0, 100000, "14"], t2: [0, 10000, "110"], coutAvance: [0, 100000000, "5200"], penPct: [0, 100, "1"], penCap: [0, 100, "10"]
  };
  var NUM_IDS = ["prix", "marge", "h1", "t1", "h2", "t2", "coutAvance", "penPct", "penCap"];
  var SEL_IDS = ["objet", "role", "annexe", "connectee", "notice", "langue", "cause"];
  var DATE_IDS = ["dateCommande", "dateInitiale", "dateLivraison"];
  var DEFAULTS = { objet: "machine", role: "fabricant", annexe: "aucune", connectee: "oui", notice: "numerique", langue: "fr", cause: "client", dateCommande: "2026-11-19", dateInitiale: "2027-01-13", dateLivraison: "2027-02-05" };
  NUM_IDS.forEach(function (k) { DEFAULTS[k] = NUM_BOUNDS[k][2]; });
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  var MOIS_NOMS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  function round2(n) { return Math.round(n * 100 + (n >= 0 ? 1e-9 : -1e-9)) / 100; }
  function dim(y, m) { return [31, (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; }
  function toDay(s) {
    if (typeof s !== "string") return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (y < 1900 || y > 2200 || mo < 1 || mo > 12 || d < 1 || d > dim(y, mo)) return null;
    return Math.round(Date.UTC(y, mo - 1, d) / 86400000);
  }
  function fromDay(n) { var t = new Date(n * 86400000); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay() }; }
  function fmtDate(n) { var x = fromDay(n); return JOURS[x.w] + " " + (x.d === 1 ? "1er" : x.d) + " " + MOIS_NOMS[x.m - 1] + " " + x.y; }
  function addYears(n, k) { var x = fromDay(n); var y = x.y + k; var d = Math.min(x.d, dim(y, x.m)); return Math.round(Date.UTC(y, x.m - 1, d) / 86400000); }
  var SEUIL_DAY = toDay("2027-01-20");
  function fmtInt(n) { var s = String(Math.abs(Math.round(n))); var o = ""; for (var i = 0; i < s.length; i++) { if (i > 0 && (s.length - i) % 3 === 0) o += "\u202f"; o += s[i]; } return (n < 0 ? "moins " : "") + o; }
  function fmtEur(n) { var v = round2(n); var neg = v < 0; v = Math.abs(v); var ip = Math.floor(v + 1e-9); var c = Math.round((v - ip) * 100); var out = fmtInt(ip) + "," + (c < 10 ? "0" : "") + c + " €"; return neg ? "moins " + out : out; }
  function fmtPct(n) { var v = round2(n); var s = String(Math.abs(v).toFixed(2)).replace(".", ","); return (v < 0 ? "moins " : "") + s + " %"; }
  function fmtJours(n) { return n + (Math.abs(n) > 1 ? " jours" : " jour"); }
  function clampNum(v, lo, hi) { var x = parseFloat(String(v).replace(",", ".")); if (!isFinite(x)) return null; return Math.min(hi, Math.max(lo, x)); }
  function cents(x) { return Math.round(x * 100 + (x >= 0 ? 1e-9 : -1e-9)); }

  function normalize(raw) {
    var o = {};
    SEL_IDS.forEach(function (k) { o[k] = LABEL_SETS[k][raw[k]] !== undefined ? raw[k] : DEFAULTS[k]; });
    DATE_IDS.forEach(function (k) { o[k] = (raw[k] === undefined || raw[k] === null) ? "" : String(raw[k]).trim(); });
    o.invalides = [];
    NUM_IDS.forEach(function (k) {
      var b = NUM_BOUNDS[k], v = clampNum(raw[k], b[0], b[1]);
      if (v === null) { o.invalides.push(k); v = parseFloat(b[2]); }
      o[k] = v;
    });
    return o;
  }

  function computeRegime(raw) {
    var o = normalize(raw);
    var liv = toDay(o.dateLivraison), ini = o.dateInitiale === "" ? null : toDay(o.dateInitiale), cmd = o.dateCommande === "" ? null : toDay(o.dateCommande);
    var r = { entree: o, erreurs: [], controles: [], documents: [], ok: true };
    if (liv === null) { r.ok = false; r.erreurs.push("Date de livraison absente ou invalide."); }
    if (o.dateInitiale !== "" && ini === null) r.erreurs.push("Date d'origine invalide : ignorée.");
    if (o.dateCommande !== "" && cmd === null) r.erreurs.push("Date de commande invalide : ignorée.");
    if (!r.ok) { r.verdict = { niveau: "bad", texte: "Saisissez une date de livraison valide (aaaa-mm-jj)." }; return r; }
    var regime = liv >= SEUIL_DAY ? "reglement" : "directive";
    r.regime = regime;
    r.regimeLabel = regime === "reglement" ? "Règlement (UE) 2023/1230" : "Directive 2006/42/CE (mise sur le marché avant le 20 janvier 2027)";
    r.jourLivraison = fmtDate(liv);
    r.ecartSeuil = liv - SEUIL_DAY;
    var franchit = ini !== null && ini < SEUIL_DAY && liv >= SEUIL_DAY;
    var inverse = ini !== null && ini >= SEUIL_DAY && liv < SEUIL_DAY;
    r.franchit = franchit; r.inverse = inverse;
    r.report = ini === null ? null : liv - ini;
    r.iniLabel = ini === null ? null : fmtDate(ini);
    r.cmdAvantSeuil = cmd === null ? null : SEUIL_DAY - cmd;
    // surcoût
    var c1 = cents(o.h1 * o.t1), c2 = cents(o.h2 * o.t2);
    r.cout1 = c1 / 100; r.cout2 = c2 / 100;
    var surC = (franchit || (ini === null && regime === "reglement")) ? c1 + c2 : 0;
    r.surcout = surC / 100;
    r.surcoutTotalDossier = (c1 + c2) / 100;
    r.pctPrix = o.prix > 0 ? round2(r.surcout / o.prix * 100) : null;
    r.margeEur = round2(o.prix * o.marge / 100);
    r.pctMarge = r.margeEur > 0 ? round2(r.surcout / r.margeEur * 100) : null;
    r.totalAvenant = round2(o.prix + r.surcout);
    r.margeApres = round2(r.margeEur - r.surcout);
    r.ecartOptions = franchit ? round2(o.coutAvance - r.surcout) : null;
    r.pctAvance = o.prix > 0 ? round2(o.coutAvance / o.prix * 100) : null;
    // pénalités si le report vient du fournisseur
    r.semaines = null; r.penPctEff = null; r.penEur = null; r.totalFournisseur = null;
    if (r.report !== null && r.report > 0) {
      r.semaines = Math.ceil(r.report / 7);
      r.penPctEff = Math.min(r.semaines * o.penPct, o.penCap);
      r.penEur = round2(o.prix * r.penPctEff / 100);
      r.totalFournisseur = round2(r.penEur + r.surcout);
      r.pctFournisseur = o.prix > 0 ? round2(r.totalFournisseur / o.prix * 100) : null;
    }
    r.l4311 = addYears(liv, 1); r.l4311Label = fmtDate(r.l4311);
    r.conserv = addYears(liv, 10); r.conservLabel = fmtDate(r.conserv);
    r.conservOk = regime === "reglement";
    // procédure
    if (o.objet === "quasi") r.procedure = "Quasi-machine : documentation technique de l'annexe IV partie B, déclaration UE d'incorporation, notice d'assemblage (articles 11 et 22).";
    else if (o.annexe === "A") r.procedure = "Annexe I partie A : examen UE de type suivi du contrôle interne, assurance complète de la qualité, ou vérification à l'unité (article 25, paragraphe 2). Un organisme notifié intervient : prévoyez son délai.";
    else if (o.annexe === "B") r.procedure = "Annexe I partie B : contrôle interne de la production si la machine suit des normes harmonisées ou spécifications communes qui couvrent toutes les exigences, sinon examen UE de type, assurance qualité ou vérification à l'unité (article 25, paragraphe 3).";
    else r.procedure = "Hors annexe I : contrôle interne de la production, module A (article 25, paragraphe 4).";
    // documents
    var docs = r.documents;
    if (regime === "directive") {
      docs.push("Mise sur le marché avant le 20 janvier 2027 : les documents sont ceux de la directive 2006/42/CE et de ses textes français, que cet outil ne détaille pas. Écrivez-les dans le devis avec la date de livraison.");
    } else if (o.objet === "quasi") {
      docs.push("Déclaration UE d'incorporation, modèle de l'annexe V partie B, en français.");
      docs.push("Notice d'assemblage de l'annexe XI.");
      docs.push("Mention : ne pas mettre en service avant que la machine finale ait été déclarée conforme.");
      docs.push("Identification de la quasi-machine (désignation, année de construction, modèle, série ou lot) et coordonnées du fabricant.");
    } else {
      docs.push("Déclaration UE de conformité, modèle de l'annexe V partie A, en français, ou adresse internet ou code qui y mène dans la notice (article 10, paragraphe 8).");
      docs.push(o.notice === "numerique" ? "Notice d'instructions numérique : indiquer comment y accéder, format imprimable, téléchargeable et sauvegardable, accessible en ligne au moins dix ans ; version papier gratuite sur demande à l'achat, dans un délai d'un mois (article 10, paragraphe 7)." : "Notice d'instructions sur papier, en français, avec les informations de l'annexe III.");
      docs.push("Marquage CE visible, lisible et indélébile (article 24), identification (désignation, type, année de construction, numéro de série) et coordonnées du fabricant (article 10, paragraphes 5 et 6).");
      docs.push("Documentation technique de l'annexe IV partie A : conservée, non remise, tenue à disposition des autorités au moins dix ans (article 10, paragraphe 3).");
    }
    if (o.objet === "occasion") docs.push("Machine d'occasion : écrire « d'occasion », l'année de construction, l'origine et les documents réellement disponibles (code du travail, R4311-2). Les règles propres à l'occasion n'ont pas été lues.");
    if (o.objet === "modif") docs.push("Modification d'une machine existante : si elle est substantielle (article 3, point 16), vous devenez fabricant pour cette machine (article 18) et vous appliquez l'évaluation de la conformité et la déclaration.");
    // contrôles
    var C = r.controles;
    function add(id, label, statut, texte) { C.push({ id: id, label: label, statut: statut, texte: texte }); }
    add("regime", "Texte applicable", "info", regime === "reglement" ? "Livraison le " + r.jourLivraison + " : à partir du 20 janvier 2027, le règlement (UE) 2023/1230 s'applique (article 54) et la directive est abrogée (article 51)." : "Livraison le " + r.jourLivraison + " : avant le 20 janvier 2027, la mise sur le marché relève de la directive 2006/42/CE (article 52, paragraphe 1).");
    if (ini === null) add("report", "Report de livraison", "info", "Pas de date d'origine saisie : le calcul ne vérifie pas de report.");
    else if (franchit) add("report", "Report de livraison", "bad", "Le report de " + fmtJours(r.report) + " franchit le 20 janvier 2027 : la machine passe de la directive au règlement. Prévoyez un avenant et chiffrez le dossier.");
    else if (inverse) add("report", "Report de livraison", "warn", "La livraison est avancée avant le 20 janvier 2027 : la directive s'applique à la nouvelle date. Vérifiez que le dossier est prêt à temps.");
    else add("report", "Report de livraison", "ok", r.report === 0 ? "Pas de changement de date." : "Le changement de date ne franchit pas le 20 janvier 2027.");
    var roleTxt = {
      fabricant: ["ok", "Vous êtes fabricant : documentation technique, procédure d'évaluation, déclaration et marquage vous reviennent (article 10)."],
      donneur: ["warn", "Vous faites fabriquer et vendez sous votre marque : vous êtes fabricant (article 3, point 18). Écrivez qui prépare le dossier chez le sous-traitant."],
      importateur: ["warn", "Importateur : vous vérifiez la procédure, le dossier, le marquage, la déclaration et la notice, et vous indiquez vos coordonnées (article 13)."],
      distributeur: ["info", "Distributeur : vous vérifiez le marquage CE, la déclaration, la notice dans la langue du pays et l'identification (article 15)."],
      distributeur_marque: ["bad", "Vendre sous votre propre nom vous fait considérer comme fabricant (article 17) : le dossier est le vôtre."],
      modificateur: ["warn", "Une modification substantielle vous rend fabricant pour la machine concernée (article 18). Faites l'analyse avant de chiffrer."]
    }[o.role];
    add("role", "Qui est le fabricant", roleTxt[0], roleTxt[1]);
    if (regime === "reglement" && o.langue !== "fr") add("langue", "Langue de la notice", "bad", "Pour une livraison en France, la notice est dans la langue déterminée par l'État membre : le français (article 10, paragraphe 7).");
    else add("langue", "Langue de la notice", "ok", "Français : conforme pour une livraison en France.");
    if (o.connectee === "oui") add("logiciel", "Logiciel et connexion", regime === "reglement" ? "warn" : "info", regime === "reglement" ? "Annexe III, point 1.1.9 : logiciels essentiels identifiés et protégés, preuve d'intervention, raccordement sans danger. À prouver dans le dossier." : "Machine connectée : le point 1.1.9 de l'annexe III s'applique au règlement. À anticiper si la date de livraison glisse.");
    else add("logiciel", "Logiciel et connexion", "ok", "Pas de logiciel de sécurité ni de connexion déclarés.");
    if (o.annexe === "A") add("annexe", "Annexe I", "bad", "Partie A : un organisme notifié est nécessaire. Ne promettez pas la date sans le certificat ou son délai.");
    else if (o.annexe === "B") add("annexe", "Annexe I", "warn", "Partie B : vérifiez que les normes harmonisées couvrent toutes les exigences, sinon un organisme notifié intervient.");
    else add("annexe", "Annexe I", "ok", "Hors annexe I : contrôle interne de la production suffit.");
    add("l4311", "Résolution de la vente (L4311-5)", "info", "L'acheteur peut demander la résolution dans l'année à compter de la livraison, nonobstant toute clause contraire : jusqu'au " + r.l4311Label + " à partir de cette livraison.");
    if (cmd !== null) add("commande", "Commande avant le 20 janvier 2027", cmd < SEUIL_DAY ? (regime === "reglement" ? "warn" : "ok") : "info", cmd < SEUIL_DAY ? (regime === "reglement" ? "Commandée " + fmtJours(r.cmdAvantSeuil) + " avant le 20 janvier 2027, mais livrée après : c'est la date de mise sur le marché qui compte, pas la commande." : "Commandée et livrée avant le 20 janvier 2027.") : "Commandée à partir du 20 janvier 2027.");
    // verdict
    if (franchit) r.verdict = { niveau: "bad", texte: "Le report franchit le 20 janvier 2027 : règlement applicable. Surcoût de dossier : " + fmtEur(r.surcout) + " (" + fmtPct(r.pctPrix === null ? 0 : r.pctPrix) + " du prix)." };
    else if (regime === "reglement") r.verdict = { niveau: "warn", texte: "Livraison à partir du 20 janvier 2027 : règlement applicable. Dossier, déclaration et notice à établir selon ce texte." };
    else r.verdict = { niveau: "ok", texte: "Livraison avant le 20 janvier 2027 : directive applicable à la mise sur le marché. Gardez la date de livraison dans le procès-verbal." };
    r.clause = buildClause(r, o);
    r.message = buildMessage(r, o);
    r.recap = buildRecap(r, o);
    return r;
  }

  function buildClause(r, o) {
    var l = [];
    l.push("Objet : " + LABEL_SETS.objet[o.objet].toLowerCase() + ". Fabricant au sens du règlement (UE) 2023/1230 : [raison sociale et adresse].");
    l.push("Date de première livraison prévue : " + r.jourLivraison + ". À cette date, le texte applicable est " + (r.regime === "reglement" ? "le règlement (UE) 2023/1230." : "la directive 2006/42/CE."));
    l.push("Si la livraison a lieu à partir du 20 janvier 2027, quelle qu'en soit la cause, le dossier de conformité est établi selon le règlement (UE) 2023/1230.");
    l.push("Si la livraison est reportée à la demande du client à une date postérieure au 19 janvier 2027, le surcoût de mise en conformité est facturé en supplément, sur justificatif d'heures.");
    l.push("Documents remis à la livraison : " + (o.objet === "quasi" ? "déclaration UE d'incorporation et notice d'assemblage" : "déclaration UE de conformité et notice d'instructions") + " en français" + (o.notice === "numerique" && o.objet !== "quasi" ? " (notice numérique, version papier gratuite sur demande à l'achat, délai d'un mois)" : "") + ". La documentation technique est conservée au moins dix ans et tenue à la disposition des autorités.");
    l.push("Toute modification de la machine, de ses protections ou de son logiciel de sécurité par le client ou par un tiers relève de la responsabilité de celui qui la réalise.");
    l.push("La date de livraison est constatée au procès-verbal de réception.");
    return l.join("\n");
  }
  function buildMessage(r, o) {
    if (r.franchit) return "Bonjour,\nVous demandez de reporter la livraison du " + r.iniLabel + " au " + r.jourLivraison + ". La nouvelle date tombe à partir du 20 janvier 2027 : le règlement (UE) 2023/1230 s'applique alors à la machine, à la place de la directive 2006/42/CE. Nous devons reprendre le dossier technique, la déclaration et la notice, pour " + fmtEur(r.surcout) + " HT (" + fmtEur(r.cout1) + " pour le dossier et " + fmtEur(r.cout2) + " pour la revue du logiciel). Deux options : tenir le " + r.iniLabel + " pour un surcoût de " + fmtEur(o.coutAvance) + " HT, ou livrer le " + r.jourLivraison + " avec un avenant de " + fmtEur(r.surcout) + " HT. Dites-nous votre choix.\nCordialement";
    return "Bonjour,\nLa livraison est prévue le " + r.jourLivraison + ". À cette date, le texte applicable est " + (r.regime === "reglement" ? "le règlement (UE) 2023/1230" : "la directive 2006/42/CE") + ". Les documents remis sont ceux indiqués dans notre devis. Si la date change, nous vous préviendrons de l'effet éventuel sur le dossier.\nCordialement";
  }
  function buildRecap(r, o) {
    var l = [];
    l.push("Livraison : " + r.jourLivraison + " (" + (r.ecartSeuil >= 0 ? fmtJours(r.ecartSeuil) + " après" : fmtJours(-r.ecartSeuil) + " avant") + " le 20 janvier 2027)");
    l.push("Texte applicable : " + r.regimeLabel);
    l.push("Report : " + (r.report === null ? "aucun" : fmtJours(r.report) + (r.franchit ? ", franchit le 20 janvier 2027" : ", ne franchit pas le 20 janvier 2027")));
    l.push("Surcoût de dossier : " + fmtEur(r.surcout) + (r.pctPrix === null ? "" : " (" + fmtPct(r.pctPrix) + " du prix)"));
    l.push("Procédure : " + r.procedure);
    l.push("Fin du délai de l'article L4311-5 : " + r.l4311Label);
    l.push(r.conservOk ? "Conservation des documents jusqu'au : " + r.conservLabel + " au moins" : "Conservation : règles de la directive, non détaillées ici");
    return l.join("\n");
  }

export {
  SLUG,
  SEUIL,
  SEUIL_DAY,
  LABEL_SETS,
  STATUT_LABELS,
  NUM_BOUNDS,
  NUM_IDS,
  SEL_IDS,
  DATE_IDS,
  DEFAULTS,
  JOURS,
  MOIS_NOMS,
  round2,
  dim,
  toDay,
  fromDay,
  fmtDate,
  addYears,
  fmtInt,
  fmtEur,
  fmtPct,
  fmtJours,
  clampNum,
  cents,
  normalize,
  computeRegime,
};
