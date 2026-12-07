/* eslint-disable */
// @ts-nocheck

var SLUG = "calculateur-tolerance-quantite-livree";
var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
var POINTS = [
  { id: "base", label: "Où la tolérance est écrite (articles 1119 et 1194)" },
  { id: "fourchette", label: "Fourchette admise" },
  { id: "situation", label: "Quantité livrée par rapport à la fourchette" },
  { id: "facturation", label: "Quantité et prix facturés" },
  { id: "acceptation", label: "Réaction du client à la réception" },
  { id: "minimum", label: "Quantité minimale ferme" },
  { id: "vente", label: "Vente en France ou internationale (CVIM)" },
  { id: "facture", label: "Facture et TVA" }
];
var LABEL_SETS = {
  base: {
    devis: "Écrite dans le devis accepté ou un contrat signé",
    cgv: "Écrite dans vos CGV seulement",
    usage: "Usage de votre profession, rien d'écrit",
    cga: "Vos CGV la prévoient, les conditions d'achat du client l'excluent",
    aucune: "Rien d'écrit, aucun usage connu"
  },
  sens: {
    deux: "En plus ou en moins",
    plus: "En plus seulement (jamais moins que commandé)",
    moins: "En moins seulement (jamais plus que commandé)"
  },
  minimum: {
    non: "Pas de quantité minimale ferme",
    oui: "Le client a besoin d'au moins la quantité commandée"
  },
  vente: {
    france: "Vente entre professionnels en France",
    cvim: "Vente internationale (CVIM applicable)",
    exclue: "Vente internationale, CVIM écartée par écrit"
  },
  facturation: {
    unitaire: "Prix unitaire : vous facturez les pièces livrées",
    forfait: "Prix global pour la quantité commandée"
  },
  acceptation: {
    aucune: "Pas encore de réaction du client",
    reserve: "Réserves écrites à la réception",
    refus: "Le client refuse l'écart",
    accord: "Accord écrit du client sur la quantité livrée"
  }
};
var DEFAULTS = {
  base: "cgv",
  sens: "deux",
  minimum: "non",
  vente: "france",
  facturation: "unitaire",
  acceptation: "aucune",
  tolerancePlus: "10",
  toleranceMoins: "10",
  quantiteCommandee: "5000",
  quantiteLivree: "5320",
  prixUnitaire: "0.84",
  tva: "20",
  coutRevient: "0.52",
  coutRelance: "180"
};
var NUM_IDS = ["tolerancePlus", "toleranceMoins", "quantiteCommandee", "quantiteLivree", "prixUnitaire", "tva", "coutRevient", "coutRelance"];

function dec(v) {
  if (v === null || v === undefined) return NaN;
  var s = String(v).replace(/[\s\u00a0\u202f]/g, "").replace(",", ".");
  if (s === "" || !/^-?\d*\.?\d+$/.test(s)) return NaN;
  return parseFloat(s);
}
function round2(n) { return Math.round(n * 100) / 100; }
function fmtNum(n) {
  var r = round2(n);
  var neg = r < 0; r = Math.abs(r);
  var ip = Math.floor(r), fp = Math.round((r - ip) * 100);
  if (fp === 100) { ip += 1; fp = 0; }
  var s = String(ip).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  if (fp > 0) s += "," + (fp < 10 ? "0" : "") + fp;
  return (neg ? "-" : "") + s;
}
function fmtEur(n) { return fmtNum(n) + " €"; }
function fmtPct(n) { return fmtNum(n) + " %"; }
function fmtSigne(n) { return (round2(n) > 0 ? "+" : "") + fmtNum(n); }
function pluriel(n, s, p) { return fmtNum(n) + " " + (n > 1 ? (p || s + "s") : s); }
function clampNum(v, min, max, dflt) {
  var n = dec(v);
  if (!isFinite(n)) return dflt;
  return Math.min(max, Math.max(min, n));
}
function normalize(raw) {
  var r = raw || {};
  var x = {};
  Object.keys(LABEL_SETS).forEach(function (k) {
    x[k] = Object.prototype.hasOwnProperty.call(LABEL_SETS[k], r[k]) ? r[k] : DEFAULTS[k];
  });
  x.tolP = clampNum(r.tolerancePlus, 0, 50, 0);
  x.tolM = clampNum(r.toleranceMoins, 0, 50, 0);
  x.Qc = Math.round(clampNum(r.quantiteCommandee, 0, 10000000, 0));
  x.Ql = Math.round(clampNum(r.quantiteLivree, 0, 10000000, 0));
  x.P = clampNum(r.prixUnitaire, 0, 1000000, 0);
  x.tva = clampNum(r.tva, 0, 25, 0);
  x.C = clampNum(r.coutRevient, 0, 1000000, 0);
  x.relance = clampNum(r.coutRelance, 0, 10000000, 0);
  return x;
}
function bornes(Qc, tPlus, tMoins) {
  var bas = Math.ceil(Math.round(Qc * (100 - tMoins) * 1000) / 100000 - 1e-9);
  var haut = Math.floor(Math.round(Qc * (100 + tPlus) * 1000) / 100000 + 1e-9);
  return { qMin: Math.max(0, bas), qMax: haut };
}

function computeTolerance(raw) {
  var x = normalize(raw);
  var c = [];
  var add = function (id, statut, texte) {
    var p = POINTS.filter(function (q) { return q.id === id; })[0];
    c.push({ id: id, point: p.label, statut: statut, texte: texte });
  };

  var tolOpp = x.base !== "aucune" && x.base !== "cga";
  var tPlus = tolOpp && x.sens !== "moins" ? x.tolP : 0;
  var tMoins = tolOpp && x.sens !== "plus" && x.minimum !== "oui" ? x.tolM : 0;
  var b = bornes(x.Qc, tPlus, tMoins);
  var qMin = b.qMin, qMax = b.qMax;
  var sansObjet = x.Qc === 0 || x.Ql === 0;
  var ecart = x.Ql - x.Qc;
  var ecartPct = x.Qc > 0 ? round2(ecart / x.Qc * 100) : 0;
  var situation = sansObjet ? "sansObjet" : ecart === 0 ? "exacte" : x.Ql > qMax ? "surplus" : x.Ql < qMin ? "manquant" : "dans";
  var accord = x.acceptation === "accord";
  var surplusHors = situation === "surplus" ? x.Ql - qMax : 0;
  var manquantHors = situation === "manquant" ? qMin - x.Ql : 0;
  var reliquat = x.Ql < x.Qc ? x.Qc - x.Ql : 0;

  var qFact;
  if (sansObjet) qFact = 0;
  else if (x.facturation === "unitaire") qFact = situation === "surplus" && !accord ? qMax : x.Ql;
  else qFact = situation === "manquant" ? x.Ql : x.Qc;
  var montantCommande = round2(x.Qc * x.P);
  var montantHt = round2(qFact * x.P);
  var ecartMontant = round2(montantHt - (sansObjet ? 0 : montantCommande));
  var montantTva = round2(montantHt * x.tva / 100);
  var montantTtc = round2(montantHt + montantTva);
  var nonFacture = sansObjet ? 0 : Math.max(0, x.Ql - qFact);
  var coutSurplus = round2(nonFacture * x.C);
  var coutReliquat = situation === "manquant" && !accord ? round2(x.relance + reliquat * x.C) : 0;
  var coutEcart = round2(coutSurplus + coutReliquat);
  var margeSurplus = round2(Math.max(0, qFact - x.Qc) * (x.P - x.C));

  var tolTexte = "moins " + fmtPct(tMoins) + ", plus " + fmtPct(tPlus);
  var ecartTexte = fmtSigne(ecart) + " pièce" + (Math.abs(ecart) > 1 ? "s" : "") + " (" + fmtSigne(ecartPct) + " %)";

  // 1. Base
  if (x.base === "devis") add("base", "ok", "Tolérance écrite dans un document particulier accepté par le client : elle l'emporte sur les conditions générales des deux parties (article 1119, alinéa 3).");
  else if (x.base === "cgv") add("base", "warn", "Tolérance écrite dans vos CGV seulement : elle ne vaut que si le client les a reçues et acceptées avant de commander (article 1119, alinéa 1). Gardez la preuve : devis signé qui y renvoie, courriel d'envoi.");
  else if (x.base === "usage") add("base", "warn", "Rien d'écrit, mais un usage de votre profession : le contrat oblige aussi aux suites que lui donne l'usage (article 1194). C'est à vous de prouver l'usage et que le client le connaissait. Écrivez la tolérance au prochain devis.");
  else if (x.base === "cga") add("base", "warn", "Vos CGV et les conditions d'achat du client se contredisent : les clauses incompatibles sont sans effet (article 1119, alinéa 2). L'outil retient une tolérance de 0 %. Pour la rétablir, écrivez-la dans le devis accepté.");
  else add("base", situation === "exacte" || sansObjet ? "info" : "warn", situation === "exacte" || sansObjet ? "Aucune tolérance écrite : sans conséquence tant que la quantité livrée est exacte. Écrivez-en une au prochain devis." : "Aucune tolérance : toute différence avec la quantité commandée est un écart. L'outil retient 0 %.");

  // 2. Fourchette
  if (sansObjet) add("fourchette", "info", "Saisissez la quantité commandée et la quantité livrée.");
  else add("fourchette", "info", "Fourchette admise : de " + fmtNum(qMin) + " à " + fmtNum(qMax) + " pièces (" + tolTexte + ")." + (x.minimum === "oui" ? " La quantité minimale ferme supprime la tolérance en moins." : "") + (!tolOpp ? " Aucune tolérance n'est retenue." : ""));

  // 3. Situation
  if (sansObjet) add("situation", "info", x.Qc === 0 ? "Quantité commandée nulle : rien à contrôler." : "Rien n'a été livré : ce n'est plus une question de tolérance, mais de délivrance (article 1604) et de retard.");
  else if (situation === "exacte") add("situation", "ok", "Quantité exacte : rien à régler.");
  else if (situation === "dans") add("situation", "ok", "Écart de " + ecartTexte + ", dans la fourchette : si la tolérance s'applique, la livraison vaut exécution complète.");
  else if (situation === "surplus") add("situation", accord ? "ok" : "bad", accord ? pluriel(surplusHors, "pièce") + " au-delà de la fourchette, acceptées par écrit : facturables au prix du contrat." : pluriel(surplusHors, "pièce") + " au-delà de la fourchette : le client peut les refuser. Ne les facturez pas sans son accord écrit ; proposez leur reprise ou leur cession au prix du devis.");
  else add("situation", accord ? "ok" : "bad", accord ? "Manquant de " + pluriel(manquantHors, "pièce") + " sous la fourchette, accepté par écrit : la commande est soldée à la quantité livrée." : "Il manque " + pluriel(manquantHors, "pièce") + " pour atteindre le bas de la fourchette (" + fmtNum(qMin) + "). Le client peut exiger le complément, réduire le prix ou demander réparation (articles 1217 et 1223). Proposez une date pour le reliquat ou un solde écrit.");

  // 4. Facturation
  if (sansObjet) add("facturation", "info", "Rien à facturer pour l'instant.");
  else if (x.facturation === "unitaire") add("facturation", "ok", "Prix unitaire : vous facturez " + fmtNum(qFact) + " pièces, soit " + fmtEur(montantHt) + " HT." + (nonFacture > 0 ? " Les " + fmtNum(nonFacture) + " pièces hors fourchette ne sont pas facturées." : ""));
  else if (situation === "manquant") add("facturation", "warn", "Prix global et manquant hors fourchette : l'outil applique une réduction en proportion des pièces livrées (article 1223), soit " + fmtEur(montantHt) + " HT au lieu de " + fmtEur(montantCommande) + ".");
  else if (ecart < 0) add("facturation", "warn", "Prix global et livraison inférieure à la commande : écrivez que le prix global couvre toute la fourchette, sinon le client discutera le prix des pièces manquantes.");
  else if (ecart > 0) add("facturation", "info", "Prix global : les " + fmtNum(ecart) + " pièces en plus ne sont pas facturées. Elles vous coûtent " + fmtEur(coutSurplus) + " au coût de revient.");
  else add("facturation", "ok", "Prix global pour la quantité exacte : " + fmtEur(montantHt) + " HT.");

  // 5. Acceptation
  var hors = situation === "surplus" || situation === "manquant";
  if (x.acceptation === "aucune") add("acceptation", "info", "Pas encore de réaction : envoyez la facture avec le bon de livraison signé et le décompte des colis.");
  else if (x.acceptation === "reserve") add("acceptation", "warn", "Réserves écrites : répondez par écrit avec le décompte (bon de livraison signé, nombre de colis, comptage ou pesée).");
  else if (x.acceptation === "refus") add("acceptation", hors ? "bad" : "warn", hors ? "Refus d'un écart hors fourchette : pour la partie hors tolérance, le client a de quoi refuser. Reprenez le surplus ou livrez le reliquat." : "Le client refuse un écart qui reste dans la fourchette : rappelez la clause et la quantité facturée, avec la preuve qu'il l'a acceptée.");
  else add("acceptation", "ok", "Accord écrit : joignez-le à la facture.");

  // 6. Minimum
  if (x.minimum === "non") add("minimum", "info", "Pas de minimum ferme : la tolérance en moins s'applique si elle est opposable.");
  else if (sansObjet || x.Ql >= x.Qc) add("minimum", "ok", "Minimum ferme respecté : la quantité livrée atteint la commande.");
  else add("minimum", accord ? "warn" : "bad", accord ? "Minimum ferme non atteint, mais le client a accepté la quantité livrée par écrit." : "Minimum ferme non atteint : il manque " + pluriel(reliquat, "pièce") + ". Le client a besoin de la quantité commandée, la tolérance en moins ne joue pas.");

  // 7. Vente
  if (x.vente === "france") add("vente", "info", "Vente en France : code civil (délivrance, article 1604 ; sanctions de l'inexécution, article 1217).");
  else if (x.vente === "exclue") add("vente", "info", "CVIM écartée par écrit : vérifiez la loi choisie au contrat, l'outil ne la traite pas.");
  else if (ecart > 0) add("vente", "info", "CVIM, article 52 : le client peut accepter ou refuser l'excédent ; s'il le garde, il le paie au tarif du contrat.");
  else if (ecart < 0) add("vente", "warn", "CVIM : un manquant est un défaut de conformité (article 35). Le client doit le dénoncer dans un délai raisonnable (article 39) ; les articles 46 à 50 s'appliquent à la partie manquante (article 51).");
  else add("vente", "info", "CVIM : la quantité livrée est celle du contrat (article 35).");

  // 8. Facture
  if (montantHt === 0) add("facture", "info", "Rien à facturer.");
  else add("facture", "info", "Facture : " + fmtNum(qFact) + " pièces à " + fmtEur(x.P) + " HT = " + fmtEur(montantHt) + " HT, TVA " + fmtEur(montantTva) + ", " + fmtEur(montantTtc) + " TTC. Le bon de livraison signé appuie la quantité facturée.");

  var nbOk = 0, nbWarn = 0, nbBad = 0, nbInfo = 0;
  c.forEach(function (p) { if (p.statut === "ok") nbOk++; else if (p.statut === "warn") nbWarn++; else if (p.statut === "bad") nbBad++; else nbInfo++; });
  var etat = sansObjet ? "neutral" : nbBad > 0 ? "bad" : nbWarn > 0 ? "warn" : "ok";
  var niveau = sansObjet ? "Sans objet" : nbBad > 0 ? "Écart à régler" : nbWarn > 0 ? "À cadrer" : "Conforme";
  var verdict;
  if (sansObjet) verdict = "Saisissez une quantité commandée et une quantité livrée pour lancer le contrôle.";
  else if (nbBad > 0) verdict = "Écart à régler avant de facturer : " + pluriel(nbBad, "point bloquant", "points bloquants") + (nbWarn > 0 ? ", " + pluriel(nbWarn, "point") + " à revoir" : "") + ".";
  else if (nbWarn > 0) verdict = "Facturable sous conditions : " + pluriel(nbWarn, "point") + " à revoir.";
  else verdict = "Livraison dans la tolérance : facturez " + fmtNum(qFact) + " pièces.";

  // Clause
  var tolClause;
  if (x.minimum === "oui" || x.sens === "plus") tolClause = "la quantité livrée peut dépasser la quantité commandée de " + fmtPct(x.tolP) + " au plus ; elle n'est jamais inférieure à la quantité commandée, qui est un minimum ferme";
  else if (x.sens === "moins") tolClause = "la quantité livrée peut être inférieure à la quantité commandée de " + fmtPct(x.tolM) + " au plus ; elle ne la dépasse jamais";
  else if (x.tolP === x.tolM) tolClause = "la quantité livrée peut différer de la quantité commandée de plus ou moins " + fmtPct(x.tolP);
  else tolClause = "la quantité livrée peut dépasser la quantité commandée de " + fmtPct(x.tolP) + " au plus, ou lui être inférieure de " + fmtPct(x.tolM) + " au plus";
  var clause = "Tolérance de quantité. En raison des aléas de fabrication, " + tolClause + ". Dans cette limite, la livraison vaut exécution complète de la commande, et " +
    (x.facturation === "unitaire" ? "le prix est facturé sur la quantité réellement livrée, au prix unitaire du présent devis." : "le prix global reste dû quelle que soit la quantité livrée dans cette limite.") +
    " Au-delà, l'excédent n'est facturé qu'avec l'accord écrit du client, sinon il est repris à nos frais, et le manquant est livré dans un délai convenu par écrit ou déduit de la facture. La quantité livrée est celle du bon de livraison signé à la réception. Cette clause figure dans le devis accepté et prévaut sur les conditions générales des deux parties.";

  // Actions
  var actions = [];
  if (x.base === "cgv") actions.push("Vérifiez que le devis accepté renvoie à vos CGV et que le client les a reçues avant de commander.");
  if (x.base === "usage") actions.push("Écrivez la tolérance dans vos prochains devis, avec la clause ci-dessous, au lieu de compter sur l'usage.");
  if (x.base === "cga") actions.push("Mettez la tolérance dans le devis lui-même : un document particulier accepté l'emporte sur les conditions générales des deux parties.");
  if (x.base === "aucune" && !sansObjet && situation !== "exacte") actions.push("Faites accepter l'écart par écrit avant de facturer, puis ajoutez la clause à vos devis.");
  if (situation === "surplus" && !accord) actions.push("Proposez par écrit la reprise des " + fmtNum(surplusHors) + " pièces hors fourchette ou leur cession au prix du devis ; facturez " + fmtNum(qMax) + " pièces en attendant.");
  if (situation === "manquant" && !accord) actions.push("Fixez une date pour le reliquat de " + fmtNum(reliquat) + " pièces, ou obtenez un accord écrit pour solder la commande à la quantité livrée.");
  if (x.acceptation === "reserve" || x.acceptation === "refus") actions.push("Répondez aux réserves avec le bon de livraison signé, le nombre de colis et le comptage.");
  if (x.facturation === "forfait" && !sansObjet && ecart !== 0) actions.push("Pour un prix global, écrivez dans le devis que le prix couvre toute la fourchette.");
  if (!sansObjet) actions.push("Joignez le bon de livraison signé à la facture et gardez le comptage de sortie d'atelier.");

  // Courrier
  var lieu = x.base === "devis" ? "dans le devis accepté" : x.base === "cgv" ? "dans nos conditions générales de vente" : x.base === "usage" ? "par les usages de notre profession" : "au contrat";
  var corps;
  if (sansObjet) corps = "[Saisissez les quantités pour préparer le courrier.]";
  else if (situation === "exacte") corps = "Vous avez reçu le [date] les " + fmtNum(x.Ql) + " pièces commandées. Vous trouverez ci-joint la facture de " + fmtEur(montantHt) + " HT, soit " + fmtEur(montantTtc) + " TTC.";
  else if (situation === "dans") corps = "Vous avez reçu le [date] " + fmtNum(x.Ql) + " pièces pour une commande de " + fmtNum(x.Qc) + ", soit un écart de " + ecartTexte + ". Cet écart reste dans la tolérance de quantité prévue " + lieu + ", de " + fmtNum(qMin) + " à " + fmtNum(qMax) + " pièces. " + (x.facturation === "unitaire" ? "Conformément à cette clause, la facture ci-jointe porte sur les " + fmtNum(x.Ql) + " pièces livrées, soit " + fmtEur(montantHt) + " HT (" + fmtEur(montantTtc) + " TTC)." : "Le prix global de " + fmtEur(montantHt) + " HT (" + fmtEur(montantTtc) + " TTC) reste inchangé.");
  else if (situation === "surplus" && accord) corps = "Vous avez accepté par écrit de conserver les " + fmtNum(surplusHors) + " pièces livrées au-delà de la tolérance. " + (x.facturation === "unitaire" ? "La facture ci-jointe porte sur les " + fmtNum(qFact) + " pièces livrées, soit " + fmtEur(montantHt) + " HT (" + fmtEur(montantTtc) + " TTC)." : "Le prix global de " + fmtEur(montantHt) + " HT reste inchangé.");
  else if (situation === "surplus") corps = "Vous avez reçu le [date] " + fmtNum(x.Ql) + " pièces pour une commande de " + fmtNum(x.Qc) + ", soit " + fmtNum(surplusHors) + " pièces au-delà de la tolérance (" + fmtNum(qMax) + " pièces au plus). " + (x.facturation === "unitaire" ? "Nous facturons " + fmtNum(qMax) + " pièces, soit " + fmtEur(montantHt) + " HT (" + fmtEur(montantTtc) + " TTC)." : "Le prix global de " + fmtEur(montantHt) + " HT reste inchangé.") + " Pour les " + fmtNum(surplusHors) + " pièces en plus, deux possibilités : nous les reprenons à nos frais, ou vous les conservez au prix unitaire de " + fmtEur(x.P) + " HT. Merci de nous indiquer votre choix par écrit.";
  else if (accord) corps = "Comme convenu par écrit, la commande est soldée à " + fmtNum(x.Ql) + " pièces : la facture ci-jointe porte sur " + fmtEur(montantHt) + " HT (" + fmtEur(montantTtc) + " TTC).";
  else corps = "Vous avez reçu le [date] " + fmtNum(x.Ql) + " pièces pour une commande de " + fmtNum(x.Qc) + ". Il manque " + pluriel(manquantHors, "pièce") + " pour atteindre le bas de la tolérance (" + fmtNum(qMin) + ") et " + pluriel(reliquat, "pièce") + " pour atteindre la commande. Nous facturons uniquement les pièces livrées, soit " + fmtEur(montantHt) + " HT (" + fmtEur(montantTtc) + " TTC). Nous vous proposons de livrer les " + fmtNum(reliquat) + " pièces restantes le [date], ou de solder la commande à la quantité livrée si vous le préférez. Merci de nous répondre par écrit.";
  var message = "Objet : commande de " + fmtNum(x.Qc) + " pièces, livraison du [date], quantité livrée " + fmtNum(x.Ql) + "\n\nBonjour,\n\n" + corps + "\n\nLe bon de livraison signé et le décompte des colis sont joints.\n\nCordialement,\n[Nom]\n[Société]";

  var recap = [
    "Commande : " + fmtNum(x.Qc) + " pièces à " + fmtEur(x.P) + " HT, soit " + fmtEur(montantCommande) + " HT",
    "Livré : " + fmtNum(x.Ql) + " pièces, écart " + ecartTexte,
    "Tolérance retenue : " + tolTexte + " · fourchette de " + fmtNum(qMin) + " à " + fmtNum(qMax) + " pièces",
    "À facturer : " + fmtNum(qFact) + " pièces, " + fmtEur(montantHt) + " HT, TVA " + fmtEur(montantTva) + ", " + fmtEur(montantTtc) + " TTC",
    "Écart de facturation par rapport à la commande : " + fmtSigne(ecartMontant) + " € HT",
    "Hors fourchette : surplus " + fmtNum(surplusHors) + ", manquant " + fmtNum(manquantHors) + " · coût de l'écart " + fmtEur(coutEcart),
    "Contrôle : " + pluriel(nbBad, "point bloquant", "points bloquants") + ", " + pluriel(nbWarn, "point") + " à revoir",
    "Verdict : " + verdict
  ].join("\n");

  return {
    x: x, controles: c, nbOk: nbOk, nbWarn: nbWarn, nbBad: nbBad, nbInfo: nbInfo, etat: etat, verdict: verdict, niveau: niveau,
    tolOpp: tolOpp, tPlus: tPlus, tMoins: tMoins, qMin: qMin, qMax: qMax, ecart: ecart, ecartPct: ecartPct, situation: situation,
    surplusHors: surplusHors, manquantHors: manquantHors, reliquat: reliquat, qFact: qFact, montantCommande: montantCommande,
    montantHt: montantHt, montantTva: montantTva, montantTtc: montantTtc, ecartMontant: ecartMontant, nonFacture: nonFacture,
    coutSurplus: coutSurplus, coutReliquat: coutReliquat, coutEcart: coutEcart, margeSurplus: margeSurplus,
    clause: clause, actions: actions, message: message, recap: recap
  };
}

export {
  SLUG,
  DEFAULTS,
  STATUT_LABELS,
  POINTS,
  LABEL_SETS,
  NUM_IDS,
  computeTolerance,
  normalize,
  bornes,
  fmtNum,
  fmtEur,
  fmtPct,
  fmtSigne,
  dec,
  round2,
  pluriel,
  clampNum,
};
