/* eslint-disable */
// @ts-nocheck


  var SLUG = "verificateur-avis-penalite-logistique-distributeur";
  var LABEL_SETS = {
    client: { distributeur: "Distributeur (enseigne, magasins, centrale d'achat de détaillants)", grossiste: "Grossiste au sens de l'article L441-1-2" },
    convention: { distincte: "Convention logistique écrite, distincte de la convention annuelle", annuelle: "Pénalités prévues seulement dans la convention annuelle ou les conditions d'achat", aucune: "Aucune convention écrite sur la logistique" },
    marge: { oui: "La convention prévoit une tolérance (marge d'erreur)", non: "Aucune tolérance prévue" },
    preuves: { non: "L'avis n'apporte ni la preuve du manquement ni celle du préjudice", manquement: "L'avis apporte la preuve du manquement seulement", toutes: "L'avis apporte la preuve du manquement et celle du préjudice" },
    rupture: { averifier: "Ruptures de stock non démontrées à ce stade", oui: "Ruptures de stock démontrées pour les manquants", non: "Aucune rupture de stock" },
    prejudice: { non: "Aucun préjudice démontré et documenté par écrit", oui: "Le distributeur démontre et documente par écrit un préjudice" },
    retardsRupture: { non: "Les retards n'ont causé aucune rupture de stock", oui: "Les retards ont causé des ruptures de stock" },
    forceMajeure: { non: "Pas de force majeure", oui: "Force majeure à l'origine des manquements" },
    retour: { non: "Pas de refus ni de retour de marchandises", motif: "Refus ou retour pour non-conformité ou date de livraison non respectée", autre: "Refus ou retour pour un autre motif" }
  };
  var STATUT_LABELS = { ok: "Rien à signaler", warn: "À vérifier", bad: "À contester", info: "Information" };
  var NUM_BOUNDS = {
    valeur: [0.01, 100000000, "86400"], manquantsDeclares: [0, 100000000, "4300"], manquantsReels: [0, 100000000, "3700"],
    tauxPen: [0, 100, "30"], seuil: [0, 100, "98.5"], nbRetards: [0, 1000, "4"], montantRetard: [0, 100000, "150"],
    retardsExcuses: [0, 1000, "1"], ancienMontant: [0, 10000000, "380"], deduction: [0, 100000000, "2270"],
    delaiDemande: [0, 365, "10"], delaiDistributeur: [0, 365, "45"]
  };
  var NUM_IDS = ["valeur", "manquantsDeclares", "manquantsReels", "tauxPen", "seuil", "nbRetards", "montantRetard", "retardsExcuses", "ancienMontant", "deduction", "delaiDemande", "delaiDistributeur"];
  var INT_IDS = ["nbRetards", "retardsExcuses", "delaiDemande", "delaiDistributeur"];
  var SEL_IDS = ["client", "convention", "marge", "preuves", "rupture", "prejudice", "retardsRupture", "forceMajeure", "retour"];
  var DATE_IDS = ["dateAvis", "dateAncien"];
  var DEFAULTS = { client: "distributeur", convention: "distincte", marge: "oui", preuves: "non", rupture: "averifier", prejudice: "non", retardsRupture: "non", forceMajeure: "non", retour: "non", dateAvis: "2026-12-03", dateAncien: "2025-09-30" };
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
  function unAnAvant(n) { var p = fromDay(n); var d = Math.min(p.d, dim(p.y - 1, p.m)); return Math.round(Date.UTC(p.y - 1, p.m - 1, d) / 86400000); }
  function grp(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function fmtC(c) {
    var neg = c < 0; var a = Math.abs(c); var e = Math.floor(a / 100); var k = a % 100;
    return (neg && a > 0 ? "-" : "") + grp(String(e)) + "," + (k < 10 ? "0" : "") + k + " €";
  }
  function fmtPct(num, den) { var x = divRound(num * 10000, den); var e = Math.floor(x / 100), k = x % 100; return e + "," + (k < 10 ? "0" : "") + k + " %"; }
  function toCents(x) { return Math.round(x * 100 + 1e-9); }
  function divRound(a, b) { return Math.floor((2 * a + b) / (2 * b)); }
  function clampNum(v, k) {
    var b = NUM_BOUNDS[k];
    if (v === "" || v === null || v === undefined) return null;
    var x = typeof v === "number" ? v : Number(String(v).replace(",", "."));
    if (!isFinite(x) || x < b[0] || x > b[1]) return null;
    if (INT_IDS.indexOf(k) >= 0 && Math.floor(x) !== x) return null;
    return x;
  }
  var NOMS = { valeur: "valeur des produits commandés", manquantsDeclares: "manquants déclarés", manquantsReels: "manquants réels", tauxPen: "taux de pénalité", seuil: "taux de service convenu", nbRetards: "nombre de retards", montantRetard: "pénalité par retard", retardsExcuses: "retards dus à une circonstance indépendante", ancienMontant: "montant de l'incident ancien", deduction: "montant déduit", delaiDemande: "délai de paiement demandé", delaiDistributeur: "délai de paiement du distributeur" };

  function compute(raw) {
    var v = {}, k, i;
    for (i = 0; i < SEL_IDS.length; i++) { k = SEL_IDS[i]; v[k] = LABEL_SETS[k][raw[k]] ? raw[k] : DEFAULTS[k]; }
    for (i = 0; i < NUM_IDS.length; i++) {
      k = NUM_IDS[i]; v[k] = clampNum(raw[k], k);
      if (v[k] === null) return { ok: false, verdict: { niveau: "bad", texte: "Vérifiez le champ « " + NOMS[k] + " » : valeur manquante ou hors limites." } };
    }
    v.dateAvis = toDay(raw.dateAvis); v.dateAncien = toDay(raw.dateAncien);
    if (v.dateAvis === null) return { ok: false, verdict: { niveau: "bad", texte: "Vérifiez la date de l'avis de pénalité." } };
    if (v.dateAncien === null) return { ok: false, verdict: { niveau: "bad", texte: "Vérifiez la date de l'incident le plus ancien." } };
    var V = toCents(v.valeur), Md = toCents(v.manquantsDeclares), Mr = toCents(v.manquantsReels);
    if (Md > V || Mr > V) return { ok: false, verdict: { niveau: "bad", texte: "Les manquants ne peuvent pas dépasser la valeur des produits commandés." } };
    if (v.retardsExcuses > v.nbRetards) return { ok: false, verdict: { niveau: "bad", texte: "Le nombre de retards dus à une circonstance indépendante dépasse le nombre de retards." } };
    var tp = Math.round(v.tauxPen * 100), seuil = Math.round(v.seuil * 100);
    var r = { ok: true, v: v };
    r.valeurC = V;
    r.plafondC = divRound(V * 2, 100);
    r.partManqDeclC = divRound(Md * tp, 10000);
    r.retardsTotalC = v.nbRetards * toCents(v.montantRetard);
    r.ancienC = toCents(v.ancienMontant);
    r.avisC = r.partManqDeclC + r.retardsTotalC + r.ancienC;
    r.depassementC = Math.max(0, r.avisC - r.plafondC);
    r.sousSeuil = (V - Mr) * 10000 < seuil * V;
    r.sousSeuilDecl = (V - Md) * 10000 < seuil * V;
    r.partManqReelC = r.sousSeuil ? divRound(Mr * tp, 10000) : 0;
    r.retardsRetenusC = (v.nbRetards - v.retardsExcuses) * toCents(v.montantRetard);
    r.limiteAn = unAnAvant(v.dateAvis);
    r.tropAncien = r.ancienC > 0 && v.dateAncien < r.limiteAn;
    var grossiste = v.client === "grossiste";
    var fm = v.forceMajeure === "oui";
    var manqOk = v.rupture !== "non" || v.prejudice === "oui";
    var retOk = v.retardsRupture === "oui" || v.prejudice === "oui";
    var somme = 0;
    if (!fm) {
      if (grossiste) somme = r.partManqReelC + r.retardsRetenusC + r.ancienC;
      else somme = (manqOk ? r.partManqReelC : 0) + (retOk ? r.retardsRetenusC : 0) + (r.tropAncien ? 0 : r.ancienC);
    }
    r.sommeC = somme;
    r.maxC = grossiste ? somme : Math.min(somme, r.plafondC);
    r.justifieC = v.preuves === "toutes" ? r.maxC : 0;
    r.deductionC = toCents(v.deduction);
    r.restitutionC = grossiste ? 0 : r.deductionC;
    r.apresAccordC = Math.max(0, r.deductionC - r.maxC);
    var C = [];
    if (grossiste) C.push({ label: "Champ d'application", statut: "info", texte: "L'article L441-17 ne s'applique pas aux relations avec les grossistes (IV de l'article). Ce sont alors votre contrat et le droit commun qui jouent : une pénalité stipulée peut être modérée par le juge si elle est manifestement excessive (article 1231-5 du code civil)." });
    else C.push({ label: "Champ d'application et convention", statut: v.convention === "distincte" ? "ok" : (v.convention === "annuelle" ? "warn" : "bad"), texte: v.convention === "distincte" ? "Les obligations logistiques et le montant des pénalités figurent dans une convention écrite distincte, comme le prévoit le I bis de l'article L441-3." : (v.convention === "annuelle" ? "Le I bis de l'article L441-3 veut une convention écrite distincte pour la logistique et le montant des pénalités. Demandez-la avant la prochaine campagne." : "Aucune convention écrite sur la logistique : l'avis n'a pas de base contractuelle claire. Le I bis de l'article L441-3 impose une convention écrite distincte.") });
    C.push({ label: "Marge d'erreur", statut: grossiste ? "info" : (v.marge === "oui" ? "ok" : "bad"), texte: grossiste ? "Pas d'obligation légale de tolérance hors du champ de l'article L441-17 : elle dépend de votre contrat." : (v.marge === "oui" ? "La convention prévoit une tolérance. Son caractère suffisant s'apprécie au regard du volume de livraisons (Conseil constitutionnel, décision n° 2024-1087 QPC du 30 avril 2024)." : "Le contrat doit prévoir une marge d'erreur suffisante au regard du volume de livraisons (article L441-17, I). Sans tolérance, la clause est contestable.") });
    C.push({ label: "Plafond de 2 %", statut: grossiste ? "info" : (r.depassementC > 0 ? "bad" : "ok"), texte: grossiste ? "Pas de plafond légal de 2 % pour un grossiste." : "Plafond : 2 % de " + fmtC(V) + ", soit " + fmtC(r.plafondC) + ". L'avis réclame " + fmtC(r.avisC) + (r.depassementC > 0 ? ", soit " + fmtC(r.depassementC) + " au-dessus du plafond." : ", sous le plafond.") });
    C.push({ label: "Délai d'un an", statut: grossiste ? "info" : (r.tropAncien ? "bad" : "ok"), texte: grossiste ? "Pas de délai d'un an propre aux pénalités logistiques hors du champ de l'article L441-17." : (r.ancienC === 0 ? "Aucun incident ancien dans l'avis." : (r.tropAncien ? "L'incident du " + fmtDate(v.dateAncien) + " est antérieur au " + fmtDate(r.limiteAn) + " : il est survenu plus d'un an avant l'avis. Aucune pénalité ne peut être infligée pour ces " + fmtC(r.ancienC) + "." : "L'incident du " + fmtDate(v.dateAncien) + " date de moins d'un an avant l'avis.")) });
    C.push({ label: "Preuves jointes à l'avis", statut: v.preuves === "toutes" ? "ok" : (v.preuves === "manquement" ? "warn" : "bad"), texte: grossiste ? "Hors article L441-17, celui qui réclame doit prouver (article 1353 du code civil). Demandez les pièces." : (v.preuves === "toutes" ? "L'avis apporte en même temps la preuve du manquement et celle du préjudice (article L441-17, I)." : (v.preuves === "manquement" ? "Il manque la preuve du préjudice, que le distributeur doit apporter en même temps que l'avis (article L441-17, I)." : "Le distributeur doit apporter en même temps que l'avis la preuve du manquement et celle du préjudice (article L441-17, I). Rien n'est justifié en l'état.")) });
    C.push({ label: "Rupture de stock ou préjudice écrit", statut: grossiste ? "info" : ((v.rupture === "oui" || v.prejudice === "oui") ? "ok" : (v.rupture === "averifier" ? "warn" : "bad")), texte: grossiste ? "La règle de la rupture de stock est propre à l'article L441-17." : ((v.rupture === "oui" || v.prejudice === "oui") ? "Les manquants retenus reposent sur une rupture de stock démontrée ou sur un préjudice documenté par écrit." : (v.rupture === "averifier" ? "Seules les situations ayant entraîné des ruptures de stock peuvent justifier des pénalités, sauf préjudice démontré et documenté par écrit. Demandez le relevé des ruptures par magasin." : "Sans rupture de stock ni préjudice documenté par écrit, la pénalité sur les manquants n'est pas justifiée.")) + (retOk ? "" : " Les retards n'ont causé aucune rupture et aucun préjudice écrit n'est produit : " + fmtC(r.retardsTotalC) + " de pénalités de retard ne sont pas justifiées.") });
    C.push({ label: "Circonstances indépendantes et force majeure", statut: fm ? "bad" : (v.retardsExcuses > 0 ? "warn" : "ok"), texte: fm ? "En cas de force majeure, aucune pénalité logistique ne peut être infligée (article L441-17, I)." : (v.retardsExcuses > 0 ? (v.retardsExcuses > 1 ? v.retardsExcuses + " retards dus" : "Un retard dû") + " à une circonstance indépendante de la volonté des parties : il doit en être tenu compte (article L441-17, I). Gardez la preuve (lettre de voiture, information routière, message au distributeur)." : "Aucune circonstance indépendante signalée.") });
    C.push({ label: "Déduction d'office", statut: r.deductionC > 0 ? (grossiste ? "warn" : "bad") : "ok", texte: r.deductionC > 0 ? (grossiste ? "Hors article L441-17, une compensation suppose des dettes certaines, liquides et exigibles (articles 1347 et 1347-1 du code civil). Une pénalité contestée ne l'est pas." : "Il est interdit de déduire d'office du montant de votre facture les pénalités ou rabais (article L441-17, I). Demandez la restitution de " + fmtC(r.deductionC) + ".") : "Aucune déduction sur vos factures." });
    C.push({ label: "Délai de paiement exigé", statut: grossiste ? "info" : (v.delaiDemande < v.delaiDistributeur ? "bad" : "ok"), texte: grossiste ? "Hors article L441-17, le délai de paiement d'une pénalité dépend de votre contrat." : (v.delaiDemande < v.delaiDistributeur ? "Le distributeur exige un paiement à " + v.delaiDemande + " jours alors qu'il paie ses fournisseurs à " + v.delaiDistributeur + " jours : il ne peut pas exiger un délai plus court (article L441-17, II)." : "Le délai demandé n'est pas plus court que celui que le distributeur applique.") });
    C.push({ label: "Refus ou retour de marchandises", statut: v.retour === "autre" ? (grossiste ? "warn" : "bad") : "ok", texte: v.retour === "non" ? "Aucun refus ni retour." : (v.retour === "motif" ? "Refus ou retour pour non-conformité ou date non respectée : c'est l'un des deux cas permis (article L441-17, I). Vérifiez les réserves écrites sur le bon de livraison." : (grossiste ? "Hors article L441-17, un refus doit reposer sur votre contrat ou sur un défaut de conformité." : "Le refus ou le retour de marchandises est interdit, sauf non-conformité ou non-respect de la date de livraison (article L441-17, I).")) });
    r.controles = C;
    var nb = C.filter(function (c) { return c.statut === "bad" || c.statut === "warn"; }).length;
    var anyBad = C.some(function (c) { return c.statut === "bad"; });
    r.nbPoints = nb;
    r.verdict = { niveau: anyBad ? "bad" : (nb ? "warn" : "ok"), texte: (nb ? nb + " point(s) à contester ou à vérifier dans cet avis. " : "Rien à contester dans cet avis au vu de vos réponses. ") + "Montant maximal défendable : " + fmtC(r.maxC) + (grossiste ? " (pas de plafond légal pour un grossiste)." : " (plafond légal " + fmtC(r.plafondC) + ").") + (r.restitutionC > 0 ? " Déduction d'office à restituer : " + fmtC(r.restitutionC) + "." : "") };
    var points = [];
    if (!grossiste) {
      if (r.restitutionC > 0) points.push("vous avez déduit " + fmtC(r.deductionC) + " de notre facture alors que l'article L441-17 du code de commerce interdit toute déduction d'office : merci de nous les reverser");
      if (r.depassementC > 0) points.push("le total réclamé, " + fmtC(r.avisC) + ", dépasse le plafond de 2 % de la valeur des produits commandés de la catégorie, soit " + fmtC(r.plafondC));
      if (r.tropAncien) points.push("l'incident du " + fmtDate(v.dateAncien) + " date de plus d'un an : " + fmtC(r.ancienC) + " sont à retirer");
      if (v.preuves !== "toutes") points.push("l'avis ne joint pas la preuve " + (v.preuves === "manquement" ? "du préjudice" : "du manquement ni celle du préjudice"));
      if (Mr < Md) points.push("nos bons de livraison signés montrent " + fmtC(Md - Mr) + " de produits livrés parmi les manquants déclarés, soit un taux de service de " + fmtPct(V - Mr, V) + " et non de " + fmtPct(V - Md, V));
      if (!retOk && r.retardsTotalC > 0) points.push("les retards n'ont causé aucune rupture de stock et aucun préjudice écrit n'est produit");
      if (v.retardsExcuses > 0) points.push((v.retardsExcuses > 1 ? v.retardsExcuses + " retards tiennent" : "un retard tient") + " à une circonstance indépendante de notre volonté");
      if (v.delaiDemande < v.delaiDistributeur) points.push("vous ne pouvez pas exiger un paiement à " + v.delaiDemande + " jours alors que vous payez à " + v.delaiDistributeur + " jours");
    }
    r.reponse = ("Objet : avis de pénalité logistique du " + fmtDate(v.dateAvis) + ". Bonjour, nous avons bien reçu votre avis de " + fmtC(r.avisC) + ". " + (points.length ? "Nous le contestons pour les raisons suivantes : " + points.join(" ; ") + ". " : "") + (r.maxC > 0 ? "Sous réserve des justificatifs, nous pouvons discuter d'un montant de " + fmtC(r.maxC) + " au plus. " : "En l'état, aucune pénalité n'est justifiée. ") + "Nous restons disponibles pour en parler avec la personne désignée dans la convention. Bien cordialement.").replace(/\s+/g, " ").trim();
    r.clause = ("Convention logistique. Taux de service convenu : " + String(v.seuil).replace(".", ",") + " %, mesuré par mois et par catégorie de produits, rapport entre la valeur livrée conforme et la valeur commandée. En dessous, pénalité de " + String(v.tauxPen).replace(".", ",") + " % de la valeur des produits manquants, uniquement en cas de rupture de stock démontrée ou de préjudice démontré et documenté par écrit, dans la limite de 2 % de la valeur des produits commandés de la catégorie sur le mois. L'avis de pénalité est envoyé avec la preuve du manquement et du préjudice ; le fournisseur dispose de trente jours pour vérifier et contester. Aucune pénalité pour un incident de plus d'un an. Aucune déduction sur les factures du fournisseur. Les pénalités se paient dans le même délai que les factures du fournisseur. Les circonstances indépendantes de la volonté des parties et la force majeure excluent la pénalité.").replace(/\s+/g, " ").trim();
    r.recap = ("Avis du " + fmtDate(v.dateAvis) + " : " + fmtC(r.avisC) + " réclamés (manquants " + fmtC(r.partManqDeclC) + ", retards " + fmtC(r.retardsTotalC) + ", incident ancien " + fmtC(r.ancienC) + "). Plafond 2 % : " + fmtC(r.plafondC) + ". Montant maximal défendable : " + fmtC(r.maxC) + ", justifié en l'état : " + fmtC(r.justifieC) + ". " + (r.restitutionC > 0 ? "Déduction d'office à faire restituer : " + fmtC(r.restitutionC) + " ; après accord écrit, solde à reverser " + fmtC(r.apresAccordC) + ". " : "") + nb + " point(s) contestés ou à vérifier.").replace(/\s+/g, " ").trim();
    return r;
  }

export {
  SLUG,
  LABEL_SETS,
  STATUT_LABELS,
  NUM_BOUNDS,
  NUM_IDS,
  INT_IDS,
  SEL_IDS,
  DATE_IDS,
  DEFAULTS,
  JOURS,
  MOIS_NOMS,
  NOMS,
  dim,
  toDay,
  fromDay,
  fmtDate,
  unAnAvant,
  grp,
  fmtC,
  fmtPct,
  toCents,
  divRound,
  clampNum,
  compute,
};
