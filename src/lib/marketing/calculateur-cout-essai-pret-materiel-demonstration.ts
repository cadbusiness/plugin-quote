/* eslint-disable */
// @ts-nocheck

  var SLUG = "calculateur-cout-essai-pret-materiel-demonstration";
  var LABEL_SETS = {
    regime: { location_essai: "Location d'essai, loyer déductible en cas de commande", pret_usage: "Prêt à usage gratuit (articles 1875 à 1891)", vente_essai: "Vente à l'essai (article 1588)" },
    prixFixe: { oui: "Oui, prix et quantité écrits dans le devis", non: "Non, prix à discuter après l'essai" },
    assurance: { client: "Le client assure la machine pendant l'essai", fournisseur: "Le fournisseur garde l'assurance", non_prevu: "Rien n'est écrit" },
    deductible: { oui: "Oui, loyer de la période prévue déduit de la commande", non: "Non, le loyer reste acquis" },
    decision: { commande: "Le client a commandé", refus: "Le client a refusé par écrit", aucune: "Pas de réponse écrite" }
  };
  var STATUT_LABELS = { ok: "Rien à signaler", warn: "À revoir", bad: "Problème", info: "Information" };
  var NUM_BOUNDS = {
    prixUnitaire: [0, 100000000, "23500"], quantite: [1, 100000, "4"], marge: [0, 100, "24"], valeurEstimee: [0, 100000000, "19800"],
    transport: [0, 10000000, "1280"], heures: [0, 10000, "9"], tauxHoraire: [0, 10000, "78"], decoteSemaine: [0, 10000000, "350"],
    consommables: [0, 10000000, "220"], loyerSemaine: [0, 10000000, "590"], transformation: [1, 100, "40"]
  };
  var NUM_IDS = ["prixUnitaire", "quantite", "marge", "valeurEstimee", "transport", "heures", "tauxHoraire", "decoteSemaine", "consommables", "loyerSemaine", "transformation"];
  var SEL_IDS = ["regime", "prixFixe", "assurance", "deductible", "decision"];
  var DATE_IDS = ["debut", "fin", "retour", "dateDecision"];
  var DEFAULTS = { regime: "location_essai", prixFixe: "oui", assurance: "client", deductible: "oui", decision: "commande", debut: "2027-01-11", fin: "2027-02-05", retour: "2027-02-19", dateDecision: "2027-02-22" };
  NUM_IDS.forEach(function (k) { DEFAULTS[k] = NUM_BOUNDS[k][2]; });
  var MARGE_WARN = 15;
  var MARGE_BAD = 30;
  var ESSAI_LONG = 8;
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
  function semainesEntamees(jours) { return jours <= 0 ? 0 : Math.ceil(jours / 7); }
  function grp(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function fmtEur(x) {
    var neg = x < 0; var v = round2(Math.abs(x)); var e = Math.floor(v + 1e-9); var c = Math.round((v - e) * 100);
    if (c === 100) { e += 1; c = 0; }
    return (neg && (e > 0 || c > 0) ? "-" : "") + grp(String(e)) + "," + (c < 10 ? "0" : "") + c + " €";
  }
  function fmtPct(x) { var v = round2(x); var s = Math.abs(v).toFixed(2).replace(".", ","); var parts = s.split(","); return (v < 0 ? "-" : "") + grp(parts[0]) + "," + parts[1] + " %"; }
  function fmtJours(n) { return n + (Math.abs(n) > 1 ? " jours" : " jour"); }
  function fmtSem(n) { return n + (n > 1 ? " semaines entamées" : (n === 1 ? " semaine entamée" : " semaine")); }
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

  function computeEssai(raw) {
    var nz = normalize(raw || {}), v = nz.v;
    if (nz.errs.length) return { ok: false, errs: nz.errs, verdict: { niveau: "bad", texte: "Saisie incomplète ou hors limites : " + nz.errs.join(", ") + "." } };
    var dateErrs = [];
    if (v.fin < v.debut) dateErrs.push("fin");
    if (v.retour < v.debut) dateErrs.push("retour");
    if (dateErrs.length) return { ok: false, errs: dateErrs, verdict: { niveau: "bad", texte: "Dates incohérentes : " + dateErrs.join(", ") + " avant le début de l'essai." } };
    var r = { ok: true, errs: [], v: v };
    r.joursPrevus = v.fin - v.debut + 1;
    r.semPrevues = semainesEntamees(r.joursPrevus);
    r.joursDep = Math.max(0, v.retour - v.fin);
    r.semDep = semainesEntamees(r.joursDep);
    r.semTotal = r.semPrevues + r.semDep;
    r.heuresCout = round2(v.heures * v.tauxHoraire);
    r.decote = round2(v.decoteSemaine * r.semTotal);
    r.coutDirect = round2(v.transport + r.heuresCout + r.decote + v.consommables);
    r.partPrevue = round2(v.loyerSemaine * r.semPrevues);
    r.partDep = round2(v.loyerSemaine * r.semDep);
    r.participation = round2(r.partPrevue + r.partDep);
    r.netGagne = round2(r.coutDirect - r.participation + (v.deductible === "oui" ? r.partPrevue : 0));
    r.netPerdu = round2(r.coutDirect - r.participation);
    var p = v.transformation / 100;
    r.attendu = round2(p * r.netGagne + (1 - p) * r.netPerdu);
    r.parCommande = round2(r.attendu / p);
    r.attenduGratuit = r.coutDirect;
    r.parCommandeGratuit = round2(r.coutDirect / p);
    r.ca = round2(v.prixUnitaire * v.quantite);
    r.margeEur = round2(r.ca * v.marge / 100);
    r.pctCa = r.ca > 0 ? round2(r.parCommande / r.ca * 100) : null;
    r.pctCaGratuit = r.ca > 0 ? round2(r.parCommandeGratuit / r.ca * 100) : null;
    r.pctMarge = r.margeEur > 0 ? round2(r.parCommande / r.margeEur * 100) : null;
    r.pctMargeGratuit = r.margeEur > 0 ? round2(r.parCommandeGratuit / r.margeEur * 100) : null;
    r.jours = { debut: fmtDate(v.debut), fin: fmtDate(v.fin), retour: fmtDate(v.retour), dateDecision: fmtDate(v.dateDecision) };

    var C = [];
    var txtRegime = v.regime === "vente_essai" ? "La vente est conclue sous condition suspensive (article 1588) : si l'essai convient, la vente est faite au prix écrit." : (v.regime === "pret_usage" ? "Le client emprunte la machine et doit la rendre (article 1875). Le prêt à usage est essentiellement gratuit (article 1876)." : "Le client loue la machine pour l'essai (article 1709). Le loyer de la période prévue est " + (v.deductible === "oui" ? "déduit" : "non déduit") + " si la commande suit.");
    C.push({ label: "Régime de l'essai", statut: "info", texte: txtRegime });
    if (v.regime === "vente_essai") C.push({ label: "Prix fixé avant l'essai", statut: v.prixFixe === "oui" ? "ok" : "bad", texte: v.prixFixe === "oui" ? "Prix et quantité écrits : la vente peut devenir parfaite à la fin de l'essai." : "Sans prix déterminé, il n'y a pas de vente à l'essai (article 1591 ; Cass. 1re civ., 8 juillet 1994, n° 92-17.718). Écrivez le prix." });
    else C.push({ label: "Prix fixé avant l'essai", statut: v.prixFixe === "oui" ? "ok" : "warn", texte: v.prixFixe === "oui" ? "Le prix de la commande future est écrit dans le devis joint à l'essai." : "Le prix de la commande reste à négocier après l'essai : le client teste sans savoir ce qu'il paiera." });
    if (v.regime === "pret_usage" && v.loyerSemaine > 0) C.push({ label: "Gratuité et loyer", statut: "warn", texte: "Un prêt à usage est essentiellement gratuit (article 1876). Avec un loyer de " + fmtEur(v.loyerSemaine) + " par semaine, écrivez plutôt une location d'essai." });
    else if (v.regime === "location_essai" && v.loyerSemaine === 0) C.push({ label: "Gratuité et loyer", statut: "warn", texte: "Une location suppose un prix (article 1709). Sans loyer, c'est un prêt : choisissez le bon régime." });
    else C.push({ label: "Gratuité et loyer", statut: "ok", texte: v.loyerSemaine > 0 ? "Loyer de " + fmtEur(v.loyerSemaine) + " par semaine entamée." : "Essai sans loyer." });
    C.push({ label: "Durée de l'essai", statut: r.semPrevues > ESSAI_LONG ? "warn" : "ok", texte: "Du " + r.jours.debut + " au " + r.jours.fin + " : " + fmtJours(r.joursPrevus) + ", " + fmtSem(r.semPrevues) + "." + (r.semPrevues > ESSAI_LONG ? " Au delà de " + ESSAI_LONG + " semaines, l'essai ressemble à une location longue : fixez un loyer et une date de retour." : "") });
    if (r.joursDep > 0) C.push({ label: "Retour de la machine", statut: "warn", texte: "Retour le " + r.jours.retour + ", " + fmtJours(r.joursDep) + " après la fin prévue (" + fmtSem(r.semDep) + ")." + (v.regime === "pret_usage" ? " En prêt, l'emprunteur qui garde la chose plus longtemps qu'il ne le devait répond de la perte, même par cas fortuit (article 1881)." : "") + (v.loyerSemaine > 0 ? " Dépassement facturé " + fmtEur(r.partDep) + "." : " Dépassement non facturé.") });
    else C.push({ label: "Retour de la machine", statut: "ok", texte: "Retour le " + r.jours.retour + ", dans la période prévue." });
    if (v.regime === "vente_essai") {
      if (v.decision === "aucune") C.push({ label: "Réponse du client", statut: "bad", texte: "Sans refus manifesté à la fin de l'essai, la vente devient parfaite (Cass. 1re civ., 13 octobre 1998, n° 96-19.611). Le client peut découvrir qu'il a acheté : prévenez le avant le " + r.jours.fin + "." });
      else if (v.decision === "refus" && v.dateDecision > v.fin) C.push({ label: "Réponse du client", statut: "bad", texte: "Refus daté du " + r.jours.dateDecision + ", après la fin de l'essai (" + r.jours.fin + ") : le client soutiendra qu'il n'a rien acheté, vous pourrez soutenir que la vente est parfaite. Mieux vaut un accord écrit." });
      else if (v.decision === "refus" && v.dateDecision < v.debut) C.push({ label: "Réponse du client", statut: "warn", texte: "Refus daté du " + r.jours.dateDecision + ", avant le début de l'essai. Un refus notifié sans avoir fait l'essai prévu a été jugé sans effet (Cass. com., 22 mai 1991, n° 89-13.817), selon ce que dit le contrat." });
      else C.push({ label: "Réponse du client", statut: "ok", texte: (v.decision === "commande" ? "Commande écrite" : "Refus écrit") + " le " + r.jours.dateDecision + "." });
    } else {
      if (v.decision === "aucune") C.push({ label: "Réponse du client", statut: "warn", texte: "Pas de réponse écrite : relancez, et fixez par écrit la date de retour de la machine." });
      else C.push({ label: "Réponse du client", statut: "ok", texte: (v.decision === "commande" ? "Commande écrite" : "Refus écrit") + " le " + r.jours.dateDecision + "." });
    }
    var regle = v.regime === "pret_usage" ? (v.valeurEstimee > 0 ? "Machine estimée à " + fmtEur(v.valeurEstimee) + " dans la fiche de prêt : la perte, même par cas fortuit, est pour l'emprunteur s'il n'y a convention contraire (article 1883)." : "Sans estimation, l'emprunteur répond de sa garde (article 1880) mais pas du cas fortuit, sauf exceptions (articles 1881 et 1882).") : (v.regime === "location_essai" ? "Le code civil fait répondre le preneur des dégradations et des pertes arrivées pendant sa jouissance, sauf s'il prouve qu'elles ont eu lieu sans sa faute (article 1732, écrit dans la section des baux de maisons et de biens ruraux) : reprenez cette règle dans la fiche d'essai." : "Tant que la condition n'est pas accomplie, la chose reste aux risques du vendeur (article 1304-6), sauf clause contraire.");
    r.risque = regle;
    C.push({ label: "Perte ou casse", statut: v.assurance === "non_prevu" ? "warn" : "ok", texte: regle + (v.assurance === "non_prevu" ? " Rien n'est écrit sur l'assurance : décidez qui assure, et pour quelle valeur." : (v.assurance === "client" ? " Le client assure, pour " + fmtEur(v.valeurEstimee) + "." : " Votre assurance couvre la machine chez le client : vérifiez le contrat.")) });
    C.push({ label: "Usure", statut: v.decoteSemaine > 0 ? "ok" : "warn", texte: v.decoteSemaine > 0 ? "Décote comptée : " + fmtEur(v.decoteSemaine) + " par semaine entamée, " + fmtEur(r.decote) + " au total." : "Usure non chiffrée. En prêt, l'emprunteur ne répond pas de la détérioration due au seul usage prévu, sans faute (article 1884) : elle reste pour vous." });
    var stM = r.pctMarge === null ? "info" : (r.pctMarge >= MARGE_BAD ? "bad" : (r.pctMarge >= MARGE_WARN ? "warn" : "ok"));
    C.push({ label: "Poids sur la marge", statut: stM, texte: r.pctMarge === null ? "Marge nulle : comparaison impossible." : "Coût de l'essai par commande gagnée : " + fmtEur(r.parCommande) + ", soit " + fmtPct(r.pctMarge) + " de la marge de " + fmtEur(r.margeEur) + "." });
    C.push({ label: "Essai gratuit (comparaison)", statut: "info", texte: "Sans aucune participation, chaque commande gagnée porterait " + fmtEur(r.parCommandeGratuit) + (r.pctMargeGratuit === null ? "." : ", soit " + fmtPct(r.pctMargeGratuit) + " de la marge.") });
    r.controles = C;
    var niveau = C.some(function (c) { return c.statut === "bad"; }) ? "bad" : (C.some(function (c) { return c.statut === "warn"; }) ? "warn" : "ok");
    var nb = C.filter(function (c) { return c.statut === "bad" || c.statut === "warn"; }).length;
    r.verdict = { niveau: niveau, texte: (niveau === "ok" ? "Conditions d'essai cohérentes." : (niveau === "warn" ? nb + " point(s) à revoir avant d'envoyer le devis." : "Au moins un point peut se retourner contre vous.")) + " Coût attendu par commande gagnée : " + fmtEur(r.parCommande) + " (gratuit : " + fmtEur(r.parCommandeGratuit) + ")." };
    var nomRegime = v.regime === "vente_essai" ? "vente à l'essai" : (v.regime === "pret_usage" ? "prêt à usage gratuit" : "location d'essai");
    r.clause = "Essai : " + nomRegime + " d'une machine de démonstration estimée à " + fmtEur(v.valeurEstimee) + " HT, du " + r.jours.debut + " au " + r.jours.fin + ". " +
      (v.regime === "vente_essai" ? "Prix en cas d'essai satisfaisant : " + fmtEur(r.ca) + " HT pour " + v.quantite + " machine(s). Le client fait connaître par écrit, au plus tard le " + r.jours.fin + ", s'il conserve la machine ; à défaut de refus écrit à cette date, la vente est conclue. " : "") +
      (v.loyerSemaine > 0 ? "Loyer : " + fmtEur(v.loyerSemaine) + " HT par semaine entamée" + (v.deductible === "oui" ? ", déduit de la commande passée avant le " + fmtDate(v.fin + 30) + " pour la période prévue" : "") + ". Toute semaine entamée après la date de fin est due. " : "Essai sans loyer ; transport et mise en service à la charge du fournisseur. ") +
      "Le client utilise la machine sur son site, pour l'usage décrit, par du personnel formé, et la rend nettoyée à la date de fin. " +
      (v.assurance === "client" ? "Il l'assure pour sa valeur estimée pendant toute la durée de garde et supporte la perte ou la casse, hors usure normale. " : (v.assurance === "fournisseur" ? "Le fournisseur garde l'assurance de la machine ; le client répond des dommages causés par sa faute. " : "")) +
      "Un état contradictoire est signé à la livraison et au retour.";
    r.clause = r.clause.replace(/\s+/g, " ").trim();
    r.message = "Bonjour, nous pouvons mettre une machine de démonstration à votre disposition du " + r.jours.debut + " au " + r.jours.fin + ". " + (v.loyerSemaine > 0 ? "L'essai est facturé " + fmtEur(v.loyerSemaine) + " HT par semaine" + (v.deductible === "oui" ? ", somme déduite de votre commande si elle suit" : "") + ". " : "") + "Vous trouverez en pièce jointe la fiche d'essai : durée, assurance, état de la machine au départ et au retour. Merci de nous la retourner signée avant la livraison. Bien cordialement.";
    r.recap = "Régime : " + nomRegime + ". " + fmtSem(r.semPrevues) + " prévues, " + fmtJours(r.joursDep) + " de dépassement. Coût direct " + fmtEur(r.coutDirect) + " (transport " + fmtEur(v.transport) + ", heures " + fmtEur(r.heuresCout) + ", décote " + fmtEur(r.decote) + ", consommables " + fmtEur(v.consommables) + "). Participation " + fmtEur(r.participation) + ". Net si commande " + fmtEur(r.netGagne) + ", net si refus " + fmtEur(r.netPerdu) + ". Transformation " + fmtPct(v.transformation) + " : " + fmtEur(r.parCommande) + " par commande gagnée (gratuit : " + fmtEur(r.parCommandeGratuit) + "). Hypothèses saisies.";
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
  MARGE_WARN,
  MARGE_BAD,
  ESSAI_LONG,
  JOURS,
  MOIS_NOMS,
  round2,
  dim,
  toDay,
  fromDay,
  fmtDate,
  semainesEntamees,
  fmtEur,
  fmtPct,
  fmtJours,
  fmtSem,
  clampNum,
  normalize,
  computeEssai,
};
