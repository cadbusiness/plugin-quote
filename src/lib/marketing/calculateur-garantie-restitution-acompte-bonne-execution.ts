/* eslint-disable */
// @ts-nocheck


  var SLUG = "calculateur-garantie-restitution-acompte-bonne-execution";
  var LABEL_SETS = {
    forme: { premiere_demande: "Garantie autonome à première demande", justifiee: "Garantie autonome sur demande accompagnée d'une déclaration", cautionnement: "Cautionnement (caution bancaire au sens de l'article 2288)" },
    objet: { acompte_seul: "Restitution de l'acompte seulement, pénalités exclues", large: "Toutes les obligations du fournisseur" },
    mainlevee: { oui: "Oui, dans un délai court", non: "Non, rien n'est prévu" }
  };
  var STATUT_LABELS = { ok: "Conforme à ce qui est négocié", warn: "À revoir", bad: "Problème", info: "Information" };
  var NUM_BOUNDS = {
    prix: [0, 100000000, "184000"], acompte: [0, 100, "30"], gbe: [0, 100, "10"], marge: [0, 100, "22"],
    commission: [0, 10, "0.45"], frais: [0, 100000, "180"], dureeMois: [0, 120, "12"]
  };
  var NUM_IDS = ["prix", "acompte", "gbe", "marge", "commission", "frais", "dureeMois"];
  var SEL_IDS = ["forme", "objet", "mainlevee"];
  var DATE_IDS = ["graEmission", "graFinDemandee", "graFinNegociee", "livraison", "reception", "gbeFinDemandee", "gbeFinNegociee"];
  var DEFAULTS = { forme: "premiere_demande", objet: "acompte_seul", mainlevee: "oui", graEmission: "2027-01-29", graFinDemandee: "2027-09-30", graFinNegociee: "2027-06-29", livraison: "2027-06-14", reception: "2027-07-02", gbeFinDemandee: "2028-12-31", gbeFinNegociee: "2028-08-02" };
  NUM_IDS.forEach(function (k) { DEFAULTS[k] = NUM_BOUNDS[k][2]; });
  var MARGE_ALERTE = 30;
  var MOIS_APRES_GARANTIE = 1;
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
  function fromDay(n) { var dt = new Date(n * 86400000); return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), w: dt.getUTCDay() }; }
  function fmtDate(n) { var p = fromDay(n); return JOURS[p.w] + " " + (p.d === 1 ? "1er" : p.d) + " " + MOIS_NOMS[p.m - 1] + " " + p.y; }
  function addMonths(n, k) {
    var p = fromDay(n);
    var t = p.m - 1 + k;
    var y = p.y + Math.floor(t / 12), mo = ((t % 12) + 12) % 12 + 1;
    var d = Math.min(p.d, dim(y, mo));
    return Math.round(Date.UTC(y, mo - 1, d) / 86400000);
  }
  function trimestres(debut, fin) {
    if (debut === null || fin === null || fin < debut) return null;
    var n = 1;
    while (addMonths(debut, 3 * n) <= fin) n++;
    return n;
  }
  function grp(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function fmtEur(x) {
    var neg = x < 0; var v = round2(Math.abs(x)); var e = Math.floor(v + 1e-9); var c = Math.round((v - e) * 100);
    if (c === 100) { e += 1; c = 0; }
    return (neg && (e > 0 || c > 0) ? "-" : "") + grp(String(e)) + "," + (c < 10 ? "0" : "") + c + " €";
  }
  function fmtPct(x) { var v = round2(x); var s = Math.abs(v).toFixed(2).replace(".", ","); var parts = s.split(","); return (v < 0 ? "-" : "") + grp(parts[0]) + "," + parts[1] + " %"; }
  function fmtJours(n) { return n + (Math.abs(n) > 1 ? " jours" : " jour"); }
  function clampNum(v, k) {
    var b = NUM_BOUNDS[k];
    if (v === "" || v === null || v === undefined) return null;
    var x = typeof v === "number" ? v : Number(String(v).replace(",", "."));
    if (!isFinite(x)) return null;
    if (x < b[0] || x > b[1]) return null;
    return x;
  }
  function normalize(raw) {
    var o = {}, errs = [];
    SEL_IDS.forEach(function (k) { var v = raw[k]; o[k] = (v !== undefined && Object.prototype.hasOwnProperty.call(LABEL_SETS[k], v)) ? v : DEFAULTS[k]; });
    NUM_IDS.forEach(function (k) { var x = clampNum(raw[k], k); if (x === null) errs.push(k); o[k] = x; });
    DATE_IDS.forEach(function (k) { var d = toDay(raw[k]); if (d === null) errs.push(k); o[k] = d; });
    if (o.dureeMois !== null && Math.floor(o.dureeMois) !== o.dureeMois) errs.push("dureeMois");
    return { v: o, errs: errs };
  }
  function cout(montant, n, taux, frais) { return round2(round2(montant * taux / 100 * n) + frais); }

  function computeGaranties(raw) {
    var nz = normalize(raw || {}), v = nz.v;
    if (nz.errs.length) return { ok: false, errs: nz.errs, verdict: { niveau: "bad", texte: "Saisie incomplète ou hors limites : " + nz.errs.join(", ") + "." } };
    var r = { ok: true, errs: [] };
    var dateErrs = [];
    if (v.graFinDemandee < v.graEmission) dateErrs.push("graFinDemandee");
    if (v.graFinNegociee < v.graEmission) dateErrs.push("graFinNegociee");
    if (v.reception < v.livraison) dateErrs.push("reception");
    if (v.gbeFinDemandee < v.reception) dateErrs.push("gbeFinDemandee");
    if (v.gbeFinNegociee < v.reception) dateErrs.push("gbeFinNegociee");
    if (dateErrs.length) return { ok: false, errs: dateErrs, verdict: { niveau: "bad", texte: "Dates incohérentes : " + dateErrs.join(", ") + " (une fin ne peut précéder son début, la réception ne peut précéder la livraison)." } };
    r.graMontant = round2(v.prix * v.acompte / 100);
    r.gbeMontant = round2(v.prix * v.gbe / 100);
    r.margeEur = round2(v.prix * v.marge / 100);
    r.graTrimDem = trimestres(v.graEmission, v.graFinDemandee);
    r.graTrimNeg = trimestres(v.graEmission, v.graFinNegociee);
    r.gbeTrimDem = trimestres(v.reception, v.gbeFinDemandee);
    r.gbeTrimNeg = trimestres(v.reception, v.gbeFinNegociee);
    r.graCoutDem = cout(r.graMontant, r.graTrimDem, v.commission, v.frais);
    r.graCoutNeg = cout(r.graMontant, r.graTrimNeg, v.commission, v.frais);
    r.gbeCoutDem = cout(r.gbeMontant, r.gbeTrimDem, v.commission, v.frais);
    r.gbeCoutNeg = cout(r.gbeMontant, r.gbeTrimNeg, v.commission, v.frais);
    r.totalDem = round2(r.graCoutDem + r.gbeCoutDem);
    r.totalNeg = round2(r.graCoutNeg + r.gbeCoutNeg);
    r.economie = round2(r.totalDem - r.totalNeg);
    r.pctPrixDem = v.prix > 0 ? round2(r.totalDem / v.prix * 100) : null;
    r.pctPrixNeg = v.prix > 0 ? round2(r.totalNeg / v.prix * 100) : null;
    r.pctMargeDem = r.margeEur > 0 ? round2(r.totalDem / r.margeEur * 100) : null;
    r.pctMargeNeg = r.margeEur > 0 ? round2(r.totalNeg / r.margeEur * 100) : null;
    r.margeLivDem = v.graFinDemandee - v.livraison;
    r.margeLivNeg = v.graFinNegociee - v.livraison;
    r.finGarantie = addMonths(v.reception, v.dureeMois);
    r.limiteGbe = addMonths(r.finGarantie, MOIS_APRES_GARANTIE);
    r.gbeEcartDem = v.gbeFinDemandee - r.finGarantie;
    r.gbeEcartNeg = v.gbeFinNegociee - r.finGarantie;
    r.jours = { graEmission: fmtDate(v.graEmission), graFinDemandee: fmtDate(v.graFinDemandee), graFinNegociee: fmtDate(v.graFinNegociee), livraison: fmtDate(v.livraison), reception: fmtDate(v.reception), gbeFinDemandee: fmtDate(v.gbeFinDemandee), gbeFinNegociee: fmtDate(v.gbeFinNegociee), finGarantie: fmtDate(r.finGarantie), limiteGbe: fmtDate(r.limiteGbe) };
    var C = [];
    function add(id, label, statut, texte) { C.push({ id: id, label: label, statut: statut, texte: texte }); }
    add("montant", "Montant de la garantie de restitution d'acompte", "info", "Égal à l'acompte : " + fmtEur(r.graMontant) + " (" + fmtPct(v.acompte) + " du prix). Une garantie sur le prix entier multiplierait le coût et le risque.");
    if (v.forme === "premiere_demande") add("forme", "Forme", "warn", "Garantie autonome : la banque paie sur simple demande conforme, sans pouvoir discuter le contrat (code civil, article 2321). Seuls l'abus ou la fraude manifestes l'arrêtent. Demandez au moins une déclaration motivée.");
    else if (v.forme === "justifiee") add("forme", "Forme", "info", "Garantie autonome, mais l'appel doit être accompagné d'une déclaration indiquant en quoi le fournisseur a manqué. Le texte de la garantie doit le dire (Cass. com., 10 février 2015, n° 12-26.580).");
    else add("forme", "Forme", "ok", "Cautionnement : la caution peut opposer au client les exceptions qui appartiennent au fournisseur (code civil, article 2298).");
    function livStatut(m) { return m < 0 ? "bad" : (m < MARGE_ALERTE ? "warn" : "ok"); }
    function livTexte(m, quoi) { return m < 0 ? quoi + " expire " + fmtJours(-m) + " avant la livraison prévue : il faudra proroger ou le client appellera." : (m < MARGE_ALERTE ? quoi + " laisse " + fmtJours(m) + " de marge après la livraison prévue, moins de " + MARGE_ALERTE + " jours : un retard de vos fournisseurs suffit à la dépasser." : quoi + " laisse " + fmtJours(m) + " de marge après la livraison prévue."); }
    add("graNeg", "Fin négociée de la garantie d'acompte", livStatut(r.margeLivNeg), livTexte(r.margeLivNeg, "La date négociée"));
    add("graDem", "Fin demandée de la garantie d'acompte", livStatut(r.margeLivDem) === "ok" ? "info" : livStatut(r.margeLivDem), livTexte(r.margeLivDem, "La date demandée par le client"));
    function gbeStatut(e) { return e < 0 ? "bad" : (e > (r.limiteGbe - r.finGarantie) ? "warn" : "ok"); }
    function gbeTexte(e, quoi) { return e < 0 ? quoi + " tombe " + fmtJours(-e) + " avant la fin de la période de garantie (" + r.jours.finGarantie + ") : la garantie ne couvre pas toute la période." : (e > (r.limiteGbe - r.finGarantie) ? quoi + " dépasse de " + fmtJours(e) + " la fin de la période de garantie, plus d'un mois : chaque trimestre en trop se paie. Pour les marchés publics, les garants sont libérés un mois au plus tard après le délai de garantie (article R2191-42)." : quoi + " suit la fin de la période de garantie (" + fmtJours(e) + " après), dans le mois."); }
    add("gbeNeg", "Fin négociée de la garantie de bonne exécution", gbeStatut(r.gbeEcartNeg), gbeTexte(r.gbeEcartNeg, "La date négociée"));
    add("gbeDem", "Fin demandée de la garantie de bonne exécution", gbeStatut(r.gbeEcartDem) === "ok" ? "info" : gbeStatut(r.gbeEcartDem), gbeTexte(r.gbeEcartDem, "La date demandée par le client"));
    if (v.objet === "large") add("objet", "Objet de la garantie d'acompte", "warn", "Un objet large ouvre la garantie aux pénalités et aux dommages et intérêts. Le juge lit la garantie et le contrat de base pour savoir si l'appel correspond à l'objet (Cass. com., 1er avril 2026, n° 24-13.364).");
    else add("objet", "Objet de la garantie d'acompte", "ok", "Objet limité à la restitution de l'acompte, pénalités exclues : un appel pour autre chose sortirait de l'objet.");
    if (v.mainlevee === "non") add("mainlevee", "Mainlevée", "warn", "Sans engagement du client à donner mainlevée, la banque facture jusqu'à l'expiration et votre ligne de cautions reste occupée.");
    else add("mainlevee", "Mainlevée", "ok", "Le client s'engage à donner mainlevée : la commission peut s'arrêter avant la date butoir.");
    r.controles = C;
    var hasBad = C.some(function (c) { return c.statut === "bad"; }), hasWarn = C.some(function (c) { return c.statut === "warn"; });
    var niveau = hasBad ? "bad" : (hasWarn ? "warn" : "ok");
    var nb = C.filter(function (c) { return c.statut === "bad" || c.statut === "warn"; }).length;
    r.verdict = { niveau: niveau, texte: (niveau === "ok" ? "Conditions négociées cohérentes avec le planning." : (niveau === "warn" ? nb + " point(s) à revoir avant de signer." : "Au moins une garantie ne couvre pas la période prévue.")) + " Coût négocié : " + fmtEur(r.totalNeg) + ", contre " + fmtEur(r.totalDem) + " pour les conditions demandées." };
    r.clause = "Le fournisseur remettra, par sa banque, une garantie de restitution d'acompte de " + fmtEur(r.graMontant) + " (" + LABEL_SETS.forme[v.forme].toLowerCase() + "), prenant effet à l'encaissement de l'acompte, expirant à la livraison constatée par le bon de livraison signé et au plus tard le " + r.jours.graFinNegociee + ". Elle garantit " + (v.objet === "large" ? "les obligations du fournisseur au titre de la commande." : "la seule restitution de l'acompte, à l'exclusion des pénalités de retard et de tout dommage et intérêt.") + " Il remettra à la réception une garantie de bonne exécution de " + fmtEur(r.gbeMontant) + " (" + fmtPct(v.gbe) + " du prix HT), expirant le " + r.jours.gbeFinNegociee + ". L'appel se fait par écrit, signé d'un représentant habilité du client, avant l'expiration. " + (v.mainlevee === "oui" ? "Le client donne mainlevée dans les huit jours de la livraison, puis de la fin de la période de garantie." : "") + " Le coût des garanties est inclus dans le prix.";
    r.clause = r.clause.replace(/\s+/g, " ").trim();
    r.message = "Bonjour, nous acceptons de remettre les deux garanties demandées, avec quelques ajustements : garantie d'acompte de " + fmtEur(r.graMontant) + " jusqu'à la livraison et au plus tard le " + r.jours.graFinNegociee + ", garantie de bonne exécution de " + fmtEur(r.gbeMontant) + " jusqu'au " + r.jours.gbeFinNegociee + ", soit un mois après la fin de la garantie de " + v.dureeMois + " mois. Vous trouverez notre modèle en annexe. Bien cordialement.";
    r.recap = "Garanties : acompte " + fmtEur(r.graMontant) + ", bonne exécution " + fmtEur(r.gbeMontant) + ". Conditions demandées : " + r.graTrimDem + " + " + r.gbeTrimDem + " trimestres, " + fmtEur(r.totalDem) + (r.pctPrixDem === null ? "" : " (" + fmtPct(r.pctPrixDem) + " du prix") + (r.pctMargeDem === null ? (r.pctPrixDem === null ? "" : ")") : ", " + fmtPct(r.pctMargeDem) + " de la marge)") + ". Conditions négociées : " + r.graTrimNeg + " + " + r.gbeTrimNeg + " trimestres, " + fmtEur(r.totalNeg) + ". Écart : " + fmtEur(r.economie) + ". Taux saisi : " + fmtPct(v.commission) + " par trimestre entamé, frais " + fmtEur(v.frais) + " par acte (hypothèses).";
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
  MARGE_ALERTE,
  MOIS_APRES_GARANTIE,
  round2,
  dim,
  toDay,
  fromDay,
  fmtDate,
  addMonths,
  trimestres,
  fmtEur,
  fmtPct,
  fmtJours,
  clampNum,
  normalize,
  computeGaranties,
};
