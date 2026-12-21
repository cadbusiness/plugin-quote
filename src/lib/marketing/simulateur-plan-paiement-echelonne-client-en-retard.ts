/* eslint-disable */
// @ts-nocheck


  var SLUG = "simulateur-plan-paiement-echelonne-client-en-retard";
  var LABEL_SETS = {
    ecrit: { habilite: "Plan signé par une personne dont le pouvoir est vérifié", nonverifie: "Plan signé, pouvoir du signataire non vérifié", email: "Simple échange d'e-mails", oral: "Accord oral ou par téléphone" },
    reconnaissance: { oui: "Oui, le plan reprend le montant, la facture et la reconnaissance de la dette", non: "Non, le plan ne mentionne que les échéances" },
    contestation: { non: "Non, le client ne conteste pas la facture", oui: "Oui, il conteste tout ou partie de la facture" },
    renonciation: { conditionnelle: "Pénalités abandonnées seulement si le plan est tenu", definitive: "Pénalités abandonnées dès la signature", aucune: "Pénalités maintenues" },
    imputation: { oui: "Oui, chaque paiement s'impute d'abord sur la facture du plan", non: "Non, rien n'est dit" },
    decheance: { oui: "Oui, tout devient exigible dès une échéance manquée", non: "Non" },
    garantie: { aucune: "Aucune", caution: "Caution ou garantie à première demande", lcr: "Effets de commerce (LCR) acceptés", reserve: "Réserve de propriété sur les biens livrés" },
    procedure: { aucune: "Aucune", conciliation: "Le client annonce une conciliation", collective: "Procédure collective ouverte" },
    livraisons: { aucune: "Aucune livraison en cours", suspendues: "Suspendues jusqu'au solde", continuent: "Elles continuent sans paiement comptant" }
  };
  var STATUT_LABELS = { ok: "Rien à signaler", warn: "À revoir", bad: "Problème", info: "Information" };
  var NUM_BOUNDS = {
    montant: [0.01, 1000000, "58320"], acompte: [0, 1000000, "15000"], nb: [1, 60, "6"], jour: [1, 28, "5"],
    tauxPen: [0, 30, "12"], tauxFin: [0, 30, "7"], indemnite: [0, 1000, "40"], nbClient: [1, 60, "12"]
  };
  var NUM_IDS = ["montant", "acompte", "nb", "jour", "tauxPen", "tauxFin", "indemnite", "nbClient"];
  var SEL_IDS = ["ecrit", "reconnaissance", "contestation", "renonciation", "imputation", "decheance", "garantie", "procedure", "livraisons"];
  var DATE_IDS = ["echeance", "signature", "dateAcompte"];
  var DEFAULTS = { ecrit: "habilite", reconnaissance: "oui", contestation: "non", renonciation: "conditionnelle", imputation: "oui", decheance: "oui", garantie: "aucune", procedure: "aucune", livraisons: "suspendues", echeance: "2026-11-16", signature: "2026-12-11", dateAcompte: "2026-12-18" };
  NUM_IDS.forEach(function (k) { DEFAULTS[k] = NUM_BOUNDS[k][2]; });
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  var MOIS_NOMS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  function dim(y, m) { return [31, (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; }
  function toDay(s) {
    if (typeof s !== "string") return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (y < 2000 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > dim(y, mo)) return null;
    return Math.round(Date.UTC(y, mo - 1, d) / 86400000);
  }
  function fromDay(n) { var dt = new Date(n * 86400000); return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), w: dt.getUTCDay() }; }
  function fmtDate(n) { var p = fromDay(n); return JOURS[p.w] + " " + (p.d === 1 ? "1er" : p.d) + " " + MOIS_NOMS[p.m - 1] + " " + p.y; }
  function grp(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function fmtC(c) {
    var neg = c < 0; var a = Math.abs(c); var e = Math.floor(a / 100); var k = a % 100;
    return (neg && a > 0 ? "-" : "") + grp(String(e)) + "," + (k < 10 ? "0" : "") + k + " €";
  }
  function fmtNb(x) { return grp(String(Math.round(x))); }
  function toCents(x) { return Math.round(x * 100 + 1e-9); }
  function toCents100(x) { return Math.round(x * 100 + 1e-9); }
  function divRound(a, b) { return Math.floor((2 * a + b) / (2 * b)); }
  function clampNum(v, k) {
    var b = NUM_BOUNDS[k];
    if (v === "" || v === null || v === undefined) return null;
    var x = typeof v === "number" ? v : Number(String(v).replace(",", "."));
    if (!isFinite(x) || x < b[0] || x > b[1]) return null;
    if (k === "nb" || k === "jour" || k === "nbClient") { if (Math.floor(x) !== x) return null; }
    return x;
  }
  function nextDates(after, jour, n) {
    var p = fromDay(after), y = p.y, m = p.m, out = [];
    while (out.length < n) {
      var d = Math.round(Date.UTC(y, m - 1, jour) / 86400000);
      if (d > after) out.push(d);
      m += 1; if (m === 13) { y += 1; m = 1; }
    }
    return out;
  }
  function shiftWeekend(d) { var w = fromDay(d).w; return w === 6 ? d + 2 : (w === 0 ? d + 1 : d); }
  // montantC, acompteC en centimes ; tp100, tf100 = taux annuels en centièmes de pour cent
  function plan(montantC, acompteC, dateAcompte, n, jour, echeance, tp100, tf100) {
    var reste = montantC - acompteC;
    var m = Math.floor(reste / n), last = reste - (n - 1) * m;
    var pays = [];
    if (acompteC > 0) pays.push({ date: dateAcompte, c: acompteC, decale: false, acompte: true });
    nextDates(dateAcompte, jour, n).forEach(function (d, i) {
      var s = shiftWeekend(d);
      pays.push({ date: s, c: i < n - 1 ? m : last, decale: s !== d, acompte: false });
    });
    var pen = 0, port = 0, wd = 0;
    pays.forEach(function (p) {
      p.jours = Math.max(0, p.date - echeance);
      p.pen = divRound(p.c * tp100 * p.jours, 3650000);
      p.port = divRound(p.c * tf100 * p.jours, 3650000);
      pen += p.pen; port += p.port; wd += p.c * p.jours;
    });
    return { m: m, last: last, pays: pays, pen: pen, port: port, moyen: divRound(wd, montantC), fin: pays[pays.length - 1].date };
  }
  function normalize(raw) {
    var o = {}, errs = [];
    SEL_IDS.forEach(function (k) { var v = raw[k]; o[k] = (v !== undefined && Object.prototype.hasOwnProperty.call(LABEL_SETS[k], v)) ? v : DEFAULTS[k]; });
    NUM_IDS.forEach(function (k) { var x = clampNum(raw[k], k); if (x === null) errs.push(k); o[k] = x; });
    DATE_IDS.forEach(function (k) { var d = toDay(raw[k]); if (d === null) errs.push(k); o[k] = d; });
    if (errs.length === 0) {
      if (toCents(o.acompte) >= toCents(o.montant)) errs.push("acompte");
      if (o.dateAcompte < o.signature) errs.push("dateAcompte");
      if (o.signature < o.echeance) errs.push("signature");
    }
    return { v: o, errs: errs };
  }
  function computePlan(raw) {
    var N = normalize(raw || {}), v = N.v, r = { ok: false, errs: N.errs, v: v };
    if (N.errs.length) { r.verdict = { niveau: "bad", texte: "Vérifiez les champs : " + N.errs.join(", ") + "." }; return r; }
    r.ok = true;
    var M = toCents(v.montant), A = toCents(v.acompte), tp = toCents100(v.tauxPen), tf = toCents100(v.tauxFin);
    r.montantC = M; r.acompteC = A; r.resteC = M - A;
    var P = plan(M, A, v.dateAcompte, v.nb, v.jour, v.echeance, tp, tf);
    r.plan = P; r.mensualiteC = P.m; r.derniereC = P.last; r.finJour = P.fin;
    r.joursRetardSignature = Math.max(0, v.signature - v.echeance);
    r.accrueC = divRound(M * tp * r.joursRetardSignature, 3650000);
    r.indemniteC = r.joursRetardSignature > 0 ? toCents(v.indemnite) : 0;
    r.dureeJours = P.fin - v.signature;
    r.client = plan(M, 0, v.signature, v.nbClient, v.jour, v.echeance, tp, tf);
    r.juge = plan(M, 0, v.signature, 24, v.jour, v.echeance, tp, tf);
    r.economieVsClientC = r.client.port - P.port;
    r.economieVsJugeC = r.juge.port - P.port;
    r.penAbandonneesC = v.renonciation === "aucune" ? 0 : P.pen;
    var C = [];
    C.push({ label: "Écrit signé", statut: v.ecrit === "habilite" ? "ok" : (v.ecrit === "oral" ? "bad" : "warn"), texte: v.ecrit === "habilite" ? "Gardez le plan signé et la preuve du pouvoir du signataire (article 2240 du code civil ; Cass. com., 27 mars 2024, n° 22-19.635)." : (v.ecrit === "oral" ? "Un accord oral ne laisse rien à produire. Faites signer un plan, ou au minimum confirmez-le par e-mail à une personne qui peut engager le client." : "La reconnaissance de la dette doit venir du débiteur ou de son représentant : vérifiez que la personne qui signe ou qui écrit a le pouvoir d'engager le client (Cass. com., 27 mars 2024, n° 22-19.635).") });
    C.push({ label: "Reconnaissance de la dette", statut: v.reconnaissance === "oui" ? "ok" : "warn", texte: v.reconnaissance === "oui" ? "Le plan reprend le montant, la facture et l'aveu de la dette. La reconnaissance par le débiteur du droit du créancier interrompt la prescription (article 2240)." : "Un plan qui ne parle que des échéances prouve moins. Ajoutez une phrase par laquelle le client reconnaît devoir la somme au titre de la facture." });
    C.push({ label: "Contestation de la facture", statut: v.contestation === "non" ? "ok" : "warn", texte: v.contestation === "non" ? "Pas de contestation signalée." : "Un client qui conteste la facture ne reconnaît pas la dette : un paiement partiel peut ne pas valoir reconnaissance (Cass. com., 18 novembre 2020, n° 19-12.404). Traitez d'abord le litige, ou faites écrire que le plan ne vaut ni renonciation ni aveu pour la partie contestée." });
    C.push({ label: "Pénalités et indemnité", statut: v.renonciation === "definitive" ? "warn" : "ok", texte: v.renonciation === "conditionnelle" ? "Pénalités acquises à la signature : " + fmtC(r.accrueC) + (r.indemniteC ? " plus " + fmtC(r.indemniteC) + " d'indemnité forfaitaire" : "") + ". Abandonnées seulement si le plan est tenu : le client garde une raison de payer à l'heure (article L441-10, II)." : (v.renonciation === "definitive" ? "Abandonner les pénalités dès la signature (" + fmtC(r.accrueC) + " déjà acquises, " + fmtC(P.pen) + " sur tout le plan) retire au client sa raison de payer à l'heure. Préférez un abandon conditionnel." : "Pénalités maintenues : " + fmtC(P.pen) + " sur la durée du plan, au taux de " + String(v.tauxPen).replace(".", ",") + " %. Elles sont exigibles sans rappel (article L441-10, II), mais un client qui peut obtenir un plan sans elles peut refuser de signer.") });
    C.push({ label: "Imputation des paiements", statut: v.imputation === "oui" ? "ok" : "warn", texte: v.imputation === "oui" ? "Les paiements s'imputent sur la facture du plan, ce qui évite qu'ils soient imputés ailleurs (article 1342-10)." : "Sans mention, un client qui doit plusieurs factures peut choisir celle qu'il paie, et à défaut l'imputation suit l'article 1342-10. Écrivez sur quelle facture chaque paiement s'impute." });
    C.push({ label: "Déchéance du terme", statut: v.decheance === "oui" ? "ok" : "warn", texte: v.decheance === "oui" ? "Une échéance manquée rend le solde exigible : écrivez le délai de grâce que vous laissez et la mise en demeure qui suit. Une somme forfaitaire ajoutée serait une clause pénale que le juge peut modérer (article 1231-5)." : "Sans clause, rien ne prévoit ce qui se passe quand une échéance n'est pas payée : le client peut ne payer que ce qu'il veut. Ajoutez la déchéance du terme, avec le délai de grâce que vous laissez." });
    C.push({ label: "Garantie", statut: v.garantie === "aucune" ? "warn" : "ok", texte: v.garantie === "aucune" ? "Aucune garantie : le solde de " + fmtC(r.resteC) + " reste une créance non garantie. Demandez une caution, des effets acceptés ou la réserve de propriété." : "Garantie prévue : " + LABEL_SETS.garantie[v.garantie] + ". Écrivez-la dans le plan. Une déchéance du terme n'est pas opposable à la caution (article 1305-5)." });
    C.push({ label: "Procédure collective ou conciliation", statut: v.procedure === "aucune" ? "ok" : (v.procedure === "collective" ? "bad" : "warn"), texte: v.procedure === "aucune" ? "Aucune procédure signalée." : (v.procedure === "collective" ? "Une procédure collective change tout : déclarez votre créance dans les délais et ne signez pas de plan sans votre conseil." : "Pendant une conciliation, le débiteur peut demander au juge de reporter ou d'échelonner les créances (article L611-7). Demandez les coordonnées du conciliateur avant de signer.") });
    C.push({ label: "Livraisons en cours", statut: v.livraisons === "continuent" ? "warn" : "ok", texte: v.livraisons === "continuent" ? "Continuer à livrer sans paiement comptant, c'est augmenter la créance non garantie. Livrez contre paiement, ou suspendez jusqu'au solde." : (v.livraisons === "suspendues" ? "Les livraisons sont suspendues : écrivez-le, avec les conditions de reprise." : "Aucune livraison en cours.") });
    var longue = r.dureeJours > 730;
    C.push({ label: "Durée et coût du plan", statut: longue || r.economieVsClientC < 0 ? "warn" : "ok", texte: "Dernier paiement le " + fmtDate(P.fin) + ", soit " + fmtNb(r.dureeJours) + " jours après la signature. Coût de portage " + fmtC(P.port) + " contre " + fmtC(r.client.port) + " pour le plan demandé par le client (" + v.nbClient + " échéances) et " + fmtC(r.juge.port) + " pour 24 échéances égales." + (longue ? " Le plan dépasse 24 mois, durée maximale que l'article 1343-5 laisse au juge." : "") });
    r.controles = C;
    var niveau = C.some(function (c) { return c.statut === "bad"; }) ? "bad" : (C.some(function (c) { return c.statut === "warn"; }) ? "warn" : "ok");
    var nb = C.filter(function (c) { return c.statut === "bad" || c.statut === "warn"; }).length;
    var nbtxt = v.nb === 1 ? "1 échéance" : v.nb + " échéances";
    r.verdict = { niveau: niveau, texte: (niveau === "ok" ? "Rien de bloquant." : (niveau === "warn" ? nb + " point(s) à revoir avant de signer." : "Au moins un point bloquant.")) + " " + (A > 0 ? "Acompte de " + fmtC(A) + " le " + fmtDate(v.dateAcompte) + ", puis " : "") + nbtxt + " de " + fmtC(P.m) + (P.last !== P.m ? " (dernière de " + fmtC(P.last) + ")" : "") + ", dernière le " + fmtDate(P.fin) + ". Coût de portage : " + fmtC(P.port) + "." };
    var sched = P.pays.map(function (p) { return fmtDate(p.date) + " : " + fmtC(p.c) + (p.decale ? " (reportée du week-end)" : ""); }).join(" ; ");
    r.clause = ("Plan de paiement. Le client reconnaît devoir au fournisseur la somme de " + fmtC(M) + " TTC au titre de la facture [numéro] du [date], exigible depuis le " + fmtDate(v.echeance) + ". Il la règle ainsi : " + sched + ". Chaque paiement s'impute d'abord sur cette facture. " +
      (v.renonciation === "conditionnelle" ? "Si toutes les échéances sont payées à leur date, le fournisseur renonce aux pénalités de retard et à l'indemnité forfaitaire pour frais de recouvrement ; à défaut, elles restent dues depuis le " + fmtDate(v.echeance) + " au taux de " + String(v.tauxPen).replace(".", ",") + " % par an. " : (v.renonciation === "definitive" ? "Le fournisseur renonce aux pénalités de retard échues à la signature. " : "Les pénalités de retard continuent de courir au taux de " + String(v.tauxPen).replace(".", ",") + " % par an. ")) +
      (v.decheance === "oui" ? "Si une échéance n'est pas payée huit jours après une mise en demeure, le solde devient immédiatement exigible. " : "") +
      (v.garantie !== "aucune" ? "Garantie : " + LABEL_SETS.garantie[v.garantie].toLowerCase() + ". " : "") +
      "Le signataire déclare avoir le pouvoir d'engager le client. Fait le " + fmtDate(v.signature) + ".").replace(/\s+/g, " ").trim();
    r.message = ("Bonjour, nous avons bien reçu votre demande de délai pour la facture [numéro] de " + fmtC(M) + " TTC, échue depuis le " + fmtDate(v.echeance) + ". Nous pouvons vous proposer " + (A > 0 ? "un premier paiement de " + fmtC(A) + " le " + fmtDate(v.dateAcompte) + ", puis " : "") + nbtxt + " de " + fmtC(P.m) + ", la dernière le " + fmtDate(P.fin) + ". " +
      (v.livraisons === "suspendues" ? "Les livraisons restent suspendues jusqu'au solde. " : (v.livraisons === "continuent" ? "Les nouvelles livraisons se feront contre paiement comptant. " : "")) +
      "Le plan vaut reconnaissance de la dette : merci de nous le retourner signé par une personne habilitée à engager votre société. Bien cordialement.").replace(/\s+/g, " ").trim();
    r.recap = "Facture " + fmtC(M) + " TTC échue le " + fmtDate(v.echeance) + ", plan signé le " + fmtDate(v.signature) + ". " + (A > 0 ? "Acompte " + fmtC(A) + " le " + fmtDate(v.dateAcompte) + ". " : "") + nbtxt + " de " + fmtC(P.m) + ", fin le " + fmtDate(P.fin) + ". Pénalités acquises à la signature " + fmtC(r.accrueC) + ", sur tout le plan " + fmtC(P.pen) + ". Portage " + fmtC(P.port) + " (client : " + fmtC(r.client.port) + ", 24 mois : " + fmtC(r.juge.port) + "). Contrôles à revoir : " + (C.filter(function (c) { return c.statut === "warn" || c.statut === "bad"; }).map(function (c) { return c.label; }).join(", ") || "aucun") + ".";
    return r;
  }

export {
  SLUG,
  LABEL_SETS,
  STATUT_LABELS,
  NUM_BOUNDS,
  NUM_IDS,
  SEL_IDS,
  DATE_IDS,
  DEFAULTS,
  JOURS,
  MOIS_NOMS,
  dim,
  toDay,
  fromDay,
  fmtDate,
  grp,
  fmtC,
  fmtNb,
  toCents,
  toCents100,
  divRound,
  clampNum,
  nextDates,
  shiftWeekend,
  plan,
  normalize,
  computePlan,
};
