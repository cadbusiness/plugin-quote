/* eslint-disable */
// @ts-nocheck

  var SLUG = "calculateur-prix-plancher-enchere-inversee-alignement";
  var LABEL_SETS = {
    contexte: { enchere: "Enchère inversée électronique (article L442-8)", alignement: "Demande d'alignement sur un concurrent", renegociation: "Renégociation du prix au renouvellement" },
    elements: { oui: "Oui, plans, volumes et livraison reçus", non: "Non, il manque des éléments" },
    conditions: { oui: "Oui, durée, paiement, pénalités et CGA reçus", non: "Non, conditions d'achat non jointes" },
    criteres: { oui: "Oui, critères et pondération écrits", non: "Non, critères flous" },
    regles: { oui: "Oui, départ, pas, durée et prolongation écrits", non: "Non, règles incomplètes" },
    agricole: { non: "Non", oui: "Oui, produit agricole listé ou aliment de première transformation" },
    automatique: { non: "Non", oui: "Oui, le prix le plus bas s'applique de plein droit" }
  };
  var STATUT_LABELS = { ok: "Rien à signaler", warn: "À revoir", bad: "Problème", info: "Information" };
  var NUM_BOUNDS = {
    quantite: [1, 100000000, "18000"], coutVariable: [0, 10000000, "11.40"], fraisFixes: [0, 100000000, "21600"], margeMin: [0, 95, "8"],
    prixDepart: [0.01, 10000000, "15.20"], pas: [0.01, 1000000, "0.10"], prixDemande: [0, 10000000, "13.60"], caPasse: [0, 1000000000, "259200"],
    remiseRetro: [0, 100, "2"], partMatiere: [0, 10000000, "6.10"], hausseMatiere: [0, 500, "0"], heures: [0, 10000, "14"], tauxHoraire: [0, 10000, "62"]
  };
  var NUM_IDS = ["quantite", "coutVariable", "fraisFixes", "margeMin", "prixDepart", "pas", "prixDemande", "caPasse", "remiseRetro", "partMatiere", "hausseMatiere", "heures", "tauxHoraire"];
  var SEL_IDS = ["contexte", "elements", "conditions", "criteres", "regles", "agricole", "automatique"];
  var DATE_IDS = ["dateEnchere"];
  var DEFAULTS = { contexte: "enchere", elements: "oui", conditions: "non", criteres: "oui", regles: "oui", agricole: "non", automatique: "non", dateEnchere: "2027-01-28" };
  NUM_IDS.forEach(function (k) { DEFAULTS[k] = NUM_BOUNDS[k][2]; });
  var VALIDITE_JOURS = 30;
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  var MOIS_NOMS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  function round2(n) { return Math.round(n * 100 + (n >= 0 ? 1e-9 : -1e-9)) / 100; }
  function ceilCents(x) { return Math.ceil(Math.round(x * 1e6) / 1e4 - 1e-7); }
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
  function plusUnAn(n) { var p = fromDay(n); var d = Math.min(p.d, dim(p.y + 1, p.m)); return Math.round(Date.UTC(p.y + 1, p.m - 1, d) / 86400000); }
  function grp(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function fmtEur(x) {
    var neg = x < 0; var v = round2(Math.abs(x)); var e = Math.floor(v + 1e-9); var c = Math.round((v - e) * 100);
    if (c === 100) { e += 1; c = 0; }
    return (neg && (e > 0 || c > 0) ? "-" : "") + grp(String(e)) + "," + (c < 10 ? "0" : "") + c + " €";
  }
  function fmtPct(x) { var v = round2(x); var s = Math.abs(v).toFixed(2).replace(".", ","); var parts = s.split(","); return (v < 0 ? "-" : "") + grp(parts[0]) + "," + parts[1] + " %"; }
  function fmtNb(x) { return grp(String(Math.round(x))); }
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
    if (o.quantite !== null && Math.floor(o.quantite) !== o.quantite) errs.push("quantite");
    return { v: o, errs: errs };
  }
  function computePlancher(raw) {
    var n = normalize(raw || {}), v = n.v, r = { v: v, errs: n.errs, ok: n.errs.length === 0 };
    if (!r.ok) { r.verdict = { niveau: "bad", texte: "Saisie à corriger : " + n.errs.join(", ") + "." }; return r; }
    var Q = v.quantite, m = v.margeMin / 100;
    r.fixeUnitaire = v.fraisFixes / Q;
    r.coutComplet = v.coutVariable + r.fixeUnitaire;
    r.plancherC = ceilCents(r.coutComplet / (1 - m));
    r.plancher = r.plancherC / 100;
    r.departC = Math.round(v.prixDepart * 100);
    r.pasC = Math.max(1, Math.round(v.pas * 100));
    r.entrer = r.departC >= r.plancherC;
    r.nbPas = r.entrer ? Math.floor((r.departC - r.plancherC) / r.pasC) : 0;
    r.dernierPrix = (r.departC - r.nbPas * r.pasC) / 100;
    r.margeDernierUnit = r.dernierPrix - r.coutComplet;
    r.pctDernier = r.dernierPrix > 0 ? round2(r.margeDernierUnit / r.dernierPrix * 100) : null;
    r.caDepart = round2(Q * v.prixDepart);
    r.margeDepart = round2(Q * (v.prixDepart - r.coutComplet));
    r.pctDepart = round2((v.prixDepart - r.coutComplet) / v.prixDepart * 100);
    r.caPlancher = round2(Q * r.plancher);
    r.margePlancher = round2(Q * (r.plancher - r.coutComplet));
    r.pctPlancher = round2((r.plancher - r.coutComplet) / r.plancher * 100);
    r.seuilCa = round2(Q * r.coutComplet);
    r.ecartDepartPlancher = round2(Q * (v.prixDepart - r.plancher));
    r.margeDemande = round2(Q * (v.prixDemande - r.coutComplet));
    r.pctDemande = v.prixDemande > 0 ? round2((v.prixDemande - r.coutComplet) / v.prixDemande * 100) : null;
    r.ecartDemande = round2(v.prixDemande - r.plancher);
    r.retroCout = round2(v.caPasse * v.remiseRetro / 100);
    r.retroPartMarge = r.margePlancher > 0 ? round2(r.retroCout / r.margePlancher * 100) : null;
    r.hausseUnit = v.partMatiere * v.hausseMatiere / 100;
    r.coutComplet2 = r.coutComplet + r.hausseUnit;
    r.pctApresHausse = round2((r.plancher - r.coutComplet2) / r.plancher * 100);
    r.plancher2 = ceilCents(r.coutComplet2 / (1 - m)) / 100;
    r.coutReponse = round2(v.heures * v.tauxHoraire);
    r.enregistrement = fmtDate(plusUnAn(v.dateEnchere));
    r.validite = fmtDate(v.dateEnchere + VALIDITE_JOURS);
    r.jourEnchere = fmtDate(v.dateEnchere);
    var C = [], enc = v.contexte === "enchere";
    var L8 = [["elements", "Éléments déterminants", "les éléments déterminants des produits ou prestations (plans, volumes, livraison)"], ["conditions", "Conditions et modalités d'achat", "les conditions et modalités d'achat (durée, paiement, pénalités, conditions générales d'achat)"], ["criteres", "Critères de sélection détaillés", "les critères de sélection détaillés"], ["regles", "Règles de l'enchère", "les règles de déroulement (départ, pas, durée, prolongation, visibilité)"]];
    r.manquants = [];
    L8.forEach(function (x) {
      if (!enc) { C.push({ label: x[1], statut: "info", texte: "L'article L442-8 ne vise que les enchères inversées à distance. Demandez quand même ces informations avant de chiffrer." }); return; }
      var okk = v[x[0]] === "oui";
      if (!okk) r.manquants.push(x[2]);
      C.push({ label: x[1], statut: okk ? "ok" : "warn", texte: okk ? "Reçu. Gardez le document daté." : "À demander par écrit avant la date limite des questions : l'acheteur doit communiquer " + x[2] + " à tous les candidats admis (article L442-8, I, 1°). À défaut, le contrat issu de l'enchère est nul." });
    });
    C.push({ label: "Produit agricole ou alimentaire", statut: v.agricole === "oui" ? (enc ? "bad" : "warn") : "ok", texte: v.agricole === "oui" ? (enc ? "L'enchère inversée organisée par l'acheteur est interdite pour les produits agricoles listés par décret et les produits alimentaires de consommation courante issus de leur première transformation (article L442-8, III). Vérifiez la liste du décret." : "Si le client passe à une enchère inversée, vérifiez la liste du décret (article L442-8, III).") : "Pas concerné d'après votre saisie." });
    C.push({ label: "Plancher et prix de départ", statut: r.entrer ? "ok" : "bad", texte: r.entrer ? "Plancher " + fmtEur(r.plancher) + " pour une marge minimale de " + fmtPct(v.margeMin) + " : " + r.nbPas + " pas de " + fmtEur(r.pasC / 100) + " sous le prix de départ, dernier prix possible " + fmtEur(r.dernierPrix) + "." : "Votre plancher (" + fmtEur(r.plancher) + ") est au dessus du prix de départ (" + fmtEur(v.prixDepart) + ") : à ce prix, vous ne gagnez pas votre marge minimale. Ne pas entrer, ou revoir le périmètre." });
    var stD = v.prixDemande < r.coutComplet - 1e-9 ? "bad" : (v.prixDemande < r.plancher - 1e-9 ? "warn" : "ok");
    C.push({ label: "Prix demandé par le client", statut: stD, texte: "À " + fmtEur(v.prixDemande) + ", la marge est de " + fmtEur(r.margeDemande) + (r.pctDemande === null ? "" : " (" + fmtPct(r.pctDemande) + ")") + (stD === "bad" ? " : sous le coût complet, chaque unité vendue fait perdre de l'argent." : (stD === "warn" ? " : sous votre plancher. Contre-proposition avec contreparties, ou refus. Si le gagnant d'une enchère fait défaut, nul n'est tenu de reprendre le marché au dernier prix (article L442-8, I, 2°)." : " : au dessus de votre plancher.")) });
    C.push({ label: "Remise sur le passé", statut: v.remiseRetro > 0 ? "warn" : "ok", texte: v.remiseRetro > 0 ? "Remise de " + fmtPct(v.remiseRetro) + " sur " + fmtEur(v.caPasse) + " déjà facturés : " + fmtEur(r.retroCout) + (r.retroPartMarge === null ? "" : ", soit " + fmtPct(r.retroPartMarge) + " de la marge annuelle au plancher") + ". La clause qui permet de bénéficier rétroactivement de remises est nulle (article L442-3, a) ; sans contrepartie, voir aussi l'article L442-1, I, 1°." : "Aucune remise sur des commandes déjà facturées." });
    C.push({ label: "Alignement automatique", statut: v.automatique === "oui" ? "warn" : "ok", texte: v.automatique === "oui" ? "La clause qui fait bénéficier automatiquement le client des conditions plus favorables consenties à ses concurrents est nulle (article L442-3, b ; Cass. com., 8 juillet 2020, n° 17-31.536). Refusez-la ou réécrivez-la avant de signer." : "Pas de clause d'alignement automatique déclarée." });
    var stM = v.hausseMatiere > 0 ? (r.pctApresHausse < v.margeMin - 1e-9 ? "warn" : "ok") : "info";
    C.push({ label: "Hausse de la matière", statut: stM, texte: v.hausseMatiere > 0 ? "Avec " + fmtPct(v.hausseMatiere) + " sur une part matière de " + fmtEur(v.partMatiere) + ", le coût complet passe à " + fmtEur(r.coutComplet2) + " et la marge au plancher à " + fmtPct(r.pctApresHausse) + ". Plancher recalculé : " + fmtEur(r.plancher2) + ". Écrivez une indexation de la part matière dans l'offre." : "Aucune hausse saisie. Écrivez dans l'offre la part matière (" + fmtEur(v.partMatiere) + " par unité) et la règle d'indexation." });
    r.controles = C;
    var niveau = C.some(function (c) { return c.statut === "bad"; }) ? "bad" : (C.some(function (c) { return c.statut === "warn"; }) ? "warn" : "ok");
    var nb = C.filter(function (c) { return c.statut === "bad" || c.statut === "warn"; }).length;
    r.verdict = { niveau: niveau, texte: (niveau === "ok" ? "Rien de bloquant." : (niveau === "warn" ? nb + " point(s) à revoir avant d'enchérir ou de répondre." : "Au moins un point bloquant.")) + " Prix plancher : " + fmtEur(r.plancher) + (r.entrer ? " (" + r.nbPas + " pas sous le prix de départ)." : " (au dessus du prix de départ).") };
    r.clause = ("Offre préalable" + (enc ? " à l'enchère du " + r.jourEnchere : "") + " : prix pour " + fmtNb(Q) + " unités, les autres conditions restant celles de la présente offre. Le prix comprend une part matière de " + fmtEur(v.partMatiere) + " par unité, révisée selon l'indice convenu. " +
      (v.fraisFixes > 0 ? "Les frais propres au contrat (" + fmtEur(v.fraisFixes) + ") sont amortis sur cette quantité ; à défaut de l'atteindre, le solde non amorti est facturé. " : "") +
      "L'offre est valable jusqu'au " + r.validite + " et devient caduque au delà. Aucune remise ne s'applique aux commandes déjà facturées. " +
      (enc ? "En cas de défaillance d'un autre candidat, le fournisseur n'est pas tenu de reprendre le marché au dernier prix ni à la dernière enchère." : "Toute baisse de prix est liée aux contreparties écrites dans la présente offre.")).replace(/\s+/g, " ").trim();
    r.message = ("Bonjour, " + (enc ? "nous confirmons notre participation à l'enchère du " + r.jourEnchere + ". " + (r.manquants.length ? "Pour préparer notre offre, merci de nous communiquer " + r.manquants.join(", ") + ", comme pour les autres candidats. " : "") : "nous avons bien reçu votre demande. ") +
      (v.prixDemande < r.plancher - 1e-9 ? "Nous ne pouvons pas proposer " + fmtEur(v.prixDemande) + " aux conditions actuelles ; nous pouvons revoir le prix contre un engagement de volume, des lots plus grands ou un paiement plus rapide. " : "") +
      (v.remiseRetro > 0 ? "Nous ne consentons pas de remise sur les commandes déjà livrées et facturées. " : "") +
      (v.automatique === "oui" ? "Nous ne pouvons pas accepter l'alignement automatique de nos prix sur ceux d'autres clients : nos prix dépendent des volumes et des conditions de chaque client. " : "") +
      "Bien cordialement.").replace(/\s+/g, " ").trim();
    r.recap = "Contexte : " + LABEL_SETS.contexte[v.contexte] + ". Coût complet " + fmtEur(r.coutComplet) + " (variable " + fmtEur(v.coutVariable) + ", fixe " + fmtEur(r.fixeUnitaire) + " par unité). Plancher " + fmtEur(r.plancher) + " pour " + fmtPct(v.margeMin) + " de marge ; " + (r.entrer ? r.nbPas + " pas de " + fmtEur(r.pasC / 100) + " sous " + fmtEur(v.prixDepart) : "plancher au dessus du départ") + ". Marge au plancher " + fmtEur(r.margePlancher) + ", au départ " + fmtEur(r.margeDepart) + ". Prix demandé " + fmtEur(v.prixDemande) + " : marge " + fmtEur(r.margeDemande) + ". Remise sur le passé : " + fmtEur(r.retroCout) + ". Coût de la réponse " + fmtEur(r.coutReponse) + ". Hypothèses saisies.";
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
  VALIDITE_JOURS,
  JOURS,
  MOIS_NOMS,
  round2,
  ceilCents,
  dim,
  toDay,
  fromDay,
  fmtDate,
  plusUnAn,
  fmtEur,
  fmtPct,
  fmtNb,
  clampNum,
  normalize,
  computePlancher,
};
