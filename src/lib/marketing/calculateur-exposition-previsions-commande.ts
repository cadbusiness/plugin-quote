/* eslint-disable */
// @ts-nocheck

  var SLUG = "calculateur-exposition-previsions-commande";
  var STATUT_LABELS = { ok: "Couvert", warn: "À revoir", bad: "Exposé", info: "Information" };
  var POINTS = [
    { id: "ecrit", label: "Ce qui est écrit sur les prévisions" },
    { id: "ferme", label: "Commandes fermes" },
    { id: "matiere", label: "Matière en stock ou commandée" },
    { id: "finis", label: "Pièces finies sans commande" },
    { id: "prudence", label: "Stock au-delà des prévisions" },
    { id: "baisse", label: "Ampleur de la baisse" },
    { id: "relation", label: "Relation commerciale établie (L442-1)" },
    { id: "incitation", label: "Demande écrite du client d'augmenter vos capacités" }
  ];
  var LABEL_SETS = {
    clause: { indicatif: "Prévisions dites indicatives, rien sur la matière", zones: "Zones ferme et matière écrites et acceptées par le client", rien: "Rien d'écrit sur les prévisions" },
    negociation: { oui: "Oui, une renégociation est en cours", non: "Non", inconnu: "Je ne sais pas" },
    cause: { inconnue: "Je ne sais pas", marche: "Baisse de l'activité du client ou de son marché", choix: "Choix du client (autre fournisseur, internalisation, stratégie)" },
    incitation: { non: "Non", oui: "Oui, par écrit (courriel, compte rendu)" }
  };
  var MOIS = 6;
  var F_IDS = ["f1", "f2", "f3", "f4", "f5", "f6"];
  var R_IDS = ["r1", "r2", "r3", "r4", "r5", "r6"];
  var NUM_IDS = ["prix", "coutMatiere", "coutTransfo", "horizonFerme", "horizonMatiere"].concat(F_IDS).concat(R_IDS).concat(["stockFinis", "stockMatiere", "stockAccepte", "reemploi", "anciennete"]);
  var NUM_BOUNDS = {
    prix: [0, 100000, "3.6"], coutMatiere: [0, 100000, "1.35"], coutTransfo: [0, 100000, "1.7"],
    horizonFerme: [0, 6, "1"], horizonMatiere: [0, 6, "2"],
    f1: [0, 10000000, "12000"], f2: [0, 10000000, "12000"], f3: [0, 10000000, "12000"], f4: [0, 10000000, "12000"], f5: [0, 10000000, "12000"], f6: [0, 10000000, "12000"],
    r1: [0, 10000000, "12000"], r2: [0, 10000000, "4000"], r3: [0, 10000000, "4000"], r4: [0, 10000000, "4000"], r5: [0, 10000000, "4000"], r6: [0, 10000000, "4000"],
    stockFinis: [0, 100000000, "6000"], stockMatiere: [0, 100000000, "30000"], stockAccepte: [0, 100000000, "0"],
    reemploi: [0, 100, "0"], anciennete: [0, 100, "8"]
  };
  var DATE_IDS = ["dateBaisse"];
  var DEFAULTS = { clause: "indicatif", negociation: "oui", cause: "inconnue", incitation: "non", dateBaisse: "2027-05-03" };
  NUM_IDS.forEach(function (k) { DEFAULTS[k] = NUM_BOUNDS[k][2]; });
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  var MOIS_NOMS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  function round2(n) { return Math.round(n * 100 + (n >= 0 ? 1e-9 : -1e-9)) / 100; }
  function dec(n, d) {
    var s = (Math.round(Math.abs(n) * Math.pow(10, d) + 1e-9) / Math.pow(10, d)).toFixed(d);
    var parts = s.split(".");
    var ent = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    var neg = n < 0 && Number(s) !== 0;
    return (neg ? "-" : "") + ent + (parts[1] ? "," + parts[1] : "");
  }
  function fmtEur(n) { return dec(n, 2) + " €"; }
  function fmtPct(n) { return dec(n, 2) + " %"; }
  function fmtInt(n) { return dec(n, 0); }
  function pieces(n) { return fmtInt(n) + (Math.abs(n) >= 2 ? " pièces" : " pièce"); }
  function moisTxt(n) { return n + " mois"; }
  function clampNum(v, k) {
    var b = NUM_BOUNDS[k];
    var n = Number(String(v === undefined || v === null ? "" : v).replace(/\s/g, "").replace(",", "."));
    if (!isFinite(n)) n = 0;
    if (n < b[0]) n = b[0];
    if (n > b[1]) n = b[1];
    return n;
  }
  function parseDay(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return { y: y, m: mo, d: d };
  }
  function fmtDate(p) {
    var dt = new Date(Date.UTC(p.y, p.m - 1, p.d));
    return JOURS[dt.getUTCDay()] + " " + (p.d === 1 ? "1er" : String(p.d)) + " " + MOIS_NOMS[p.m - 1] + " " + p.y;
  }
  function normalize(o) {
    var x = {};
    Object.keys(LABEL_SETS).forEach(function (k) { x[k] = Object.prototype.hasOwnProperty.call(LABEL_SETS[k], o[k]) ? o[k] : DEFAULTS[k]; });
    NUM_IDS.forEach(function (k) { x[k] = clampNum(o[k], k); });
    ["horizonFerme", "horizonMatiere", "anciennete"].concat(F_IDS).concat(R_IDS).concat(["stockFinis", "stockMatiere", "stockAccepte"]).forEach(function (k) { x[k] = Math.floor(x[k]); });
    if (x.horizonFerme + x.horizonMatiere > MOIS) x.horizonMatiere = MOIS - x.horizonFerme;
    x.dateBaisse = parseDay(o.dateBaisse);
    return x;
  }
  function computeExpo(o) {
    var x = normalize(o);
    var f = F_IDS.map(function (k) { return x[k]; });
    var r = R_IDS.map(function (k) { return x[k]; });
    var hf = x.horizonFerme, W = x.horizonFerme + x.horizonMatiere;
    var i, F6 = 0, R6 = 0, Fw = 0, Rw = 0, N = 0, fermeReduite = 0, fermePlus = 0;
    for (i = 0; i < MOIS; i++) { F6 += f[i]; R6 += r[i]; }
    for (i = 0; i < W; i++) {
      Fw += f[i]; Rw += r[i];
      if (i < hf) { N += Math.max(f[i], r[i]); fermeReduite += Math.max(0, f[i] - r[i]); fermePlus += Math.max(0, r[i] - f[i]); }
      else N += r[i];
    }
    var J = Fw;
    var SF = x.stockFinis, SM = x.stockMatiere, H = SF + SM;
    var excesFinis = Math.max(0, SF - N);
    var excesMatiere = Math.max(0, SM - Math.max(0, N - SF));
    var nonJustifie = Math.max(0, H - Math.max(J, N));
    var nonJustMat = Math.min(excesMatiere, nonJustifie);
    var nonJustFin = nonJustifie - nonJustMat;
    var justMat = excesMatiere - nonJustMat;
    var justFin = excesFinis - nonJustFin;
    var valMatU = x.coutMatiere * (1 - x.reemploi / 100);
    var valFinU = x.coutMatiere + x.coutTransfo;
    var expoMat = round2(excesMatiere * valMatU);
    var expoFin = round2(excesFinis * valFinU);
    var exposition = round2(expoMat + expoFin);
    var accepteFin = Math.min(x.stockAccepte, excesFinis);
    var couvMat = x.clause === "zones" ? round2(justMat * valMatU) : 0;
    var couvFin = round2(accepteFin * valFinU);
    var couvert = round2(couvMat + couvFin);
    var nonCouvert = round2(exposition - couvert);
    var montantFerme = round2(fermeReduite * x.prix);
    var baisse6 = F6 - R6;
    var pct6 = F6 > 0 ? round2(baisse6 / F6 * 100) : null;
    var baisseW = Fw - Rw;
    var pctW = Fw > 0 ? round2(baisseW / Fw * 100) : null;
    var margeU = round2(x.prix - x.coutMatiere - x.coutTransfo);
    var impactCA = round2(Math.max(0, baisse6) * x.prix);
    var impactMarge = round2(Math.max(0, baisse6) * margeU);
    var controles = [];
    var add = function (id, statut, texte) {
      var p = POINTS.filter(function (q) { return q.id === id; })[0];
      controles.push({ id: id, label: p.label, statut: statut, texte: texte });
    };
    // 1. écrit
    if (x.clause === "zones") add("ecrit", "ok", "Les zones sont écrites et acceptées : la matière achetée dans la zone matière est à la charge du client si les quantités baissent.");
    else if (x.clause === "indicatif") add("ecrit", "bad", "Des prévisions indicatives n'engagent pas le client : sans clause de reprise, le stock reste en principe à votre charge (Cass. com., 4 novembre 2014, n° 13-22.202).");
    else add("ecrit", "bad", "Rien d'écrit : le client n'a promis aucune quantité et aucune reprise. Seules les commandes fermes l'engagent.");
    // 2. ferme
    if (hf === 0) add("ferme", "warn", "Aucune zone ferme : chaque mois peut changer jusqu'au dernier moment. Fixez au moins la durée de votre cycle de fabrication.");
    else if (fermeReduite > 0) add("ferme", "bad", "Le client réduit " + pieces(fermeReduite) + " dans la zone ferme : " + fmtEur(montantFerme) + " HT de commandes déjà passées. Une commande ferme acceptée l'engage : répondez par écrit avant de modifier le planning.");
    else if (fermePlus > 0) add("ferme", "warn", "Le client augmente de " + pieces(fermePlus) + " la zone ferme : c'est une nouvelle demande, à accepter ou non selon votre capacité et votre matière.");
    else add("ferme", "ok", "Zone ferme de " + moisTxt(hf) + " respectée : " + pieces(sumRange(f, 0, hf)) + " à livrer et facturer comme prévu.");
    // 3. matière
    if (excesMatiere === 0) add("matiere", "ok", "Toute la matière en stock ou commandée sera consommée par les besoins des " + moisTxt(W) + " couverts.");
    else if (x.clause === "zones" && nonJustMat === 0) add("matiere", "ok", "Matière pour " + pieces(excesMatiere) + " sans emploi, achetée dans la zone matière : " + fmtEur(couvMat) + " à facturer au client au prix coûtant justifié.");
    else if (x.clause === "zones") add("matiere", "warn", "Matière pour " + pieces(excesMatiere) + " sans emploi, dont " + pieces(nonJustMat) + " au-delà de ce que les prévisions justifiaient : seule la part justifiée, " + fmtEur(couvMat) + ", relève de la clause.");
    else add("matiere", "bad", "Matière pour " + pieces(excesMatiere) + " sans emploi, soit " + fmtEur(expoMat) + " à votre charge sans clause de reprise" + (x.reemploi > 0 ? " (après " + fmtPct(x.reemploi) + " de réemploi)." : "."));
    // 4. finis
    if (excesFinis === 0) add("finis", "ok", "Les pièces finies en stock seront livrées sur les commandes à venir.");
    else if (accepteFin >= excesFinis) add("finis", "ok", pieces(excesFinis) + " finies sans commande, toutes couvertes par un stock de sécurité accepté par écrit : " + fmtEur(couvFin) + ".");
    else add("finis", accepteFin > 0 ? "warn" : "bad", pieces(excesFinis) + " finies sans commande, " + fmtEur(expoFin) + " au coût de revient" + (accepteFin > 0 ? ", dont " + pieces(accepteFin) + " couvertes par un accord écrit." : " : aucune zone ne couvre des pièces fabriquées d'avance sans accord écrit."));
    // 5. prudence
    if (nonJustifie > 0) add("prudence", "warn", pieces(nonJustifie) + " de stock au-delà des quantités annoncées sur " + moisTxt(W) + " : c'est votre choix (lot minimum, lissage). Un juge peut y voir un manque de prudence.");
    else add("prudence", "ok", "Votre stock ne dépasse pas les quantités annoncées par le client sur la période couverte.");
    // 6. baisse
    if (F6 === 0) add("baisse", "info", "Aucune prévision saisie.");
    else if (baisse6 <= 0) add("baisse", "ok", "Pas de baisse sur les six mois : la nouvelle prévision est égale ou supérieure à l'ancienne.");
    else add("baisse", "info", "Baisse de " + pieces(baisse6) + " sur six mois (" + fmtPct(pct6) + "), soit " + fmtEur(impactCA) + " HT de chiffre d'affaires et " + fmtEur(impactMarge) + " de marge. La loi ne fixe aucun seuil : c'est l'ampleur, la durée et la cause qui comptent.");
    // 7. relation
    if (baisse6 <= 0) add("relation", "ok", "Pas de baisse à examiner.");
    else if (x.anciennete < 1) add("relation", "info", "Relation de moins d'un an : il sera difficile de parler de relation établie. Restez sur le contrat et les commandes.");
    else if (x.negociation === "oui") add("relation", "warn", "Baisse pendant une renégociation, dans une relation de " + x.anciennete + " an" + (x.anciennete >= 2 ? "s" : "") + " : le deuxième alinéa du II de l'article L442-1 vise depuis le 20 août 2026 la réduction substantielle des volumes pendant la négociation, même temporaire. À examiner avec un conseil.");
    else if (x.cause === "choix") add("relation", "warn", "Baisse voulue par le client, dans une relation de " + x.anciennete + " an" + (x.anciennete >= 2 ? "s" : "") + " : une rupture partielle sans préavis écrit peut engager sa responsabilité (Cass. com., 19 octobre 2022, n° 21-17.653).");
    else if (x.cause === "marche") add("relation", "info", "Baisse liée à l'activité du client : elle est plus difficile à lui reprocher. Demandez-lui de la justifier par écrit.");
    else add("relation", "info", "Cause de la baisse inconnue : demandez-la par écrit. Une baisse subie et une baisse choisie ne se traitent pas pareil.");
    // 8. incitation
    if (x.incitation === "oui") add("incitation", "ok", "Gardez ce document : c'est ce type de demande qui a pesé dans l'arrêt du 19 octobre 2022 sur la brutalité de la baisse.");
    else add("incitation", "info", "Pas de demande écrite d'augmenter vos capacités ou votre stock : vos achats restent votre décision.");

    var nBad = controles.filter(function (c) { return c.statut === "bad"; }).length;
    var nWarn = controles.filter(function (c) { return c.statut === "warn"; }).length;
    var niveau = nBad ? "Exposé" : nWarn ? "À négocier" : "Couvert";
    var verdict, verdictClass;
    if (exposition === 0 && fermeReduite === 0) { verdict = "Aucun stock sans emploi avec ces hypothèses."; verdictClass = baisse6 > 0 ? "warn" : "ok"; }
    else if (nonCouvert === 0 && fermeReduite === 0) { verdict = "Stock sans emploi de " + fmtEur(exposition) + ", entièrement couvert par ce qui est écrit."; verdictClass = "ok"; }
    else { verdict = "Reste à votre charge : " + fmtEur(nonCouvert) + " sur " + fmtEur(exposition) + " de stock sans emploi" + (fermeReduite > 0 ? ", plus " + fmtEur(montantFerme) + " HT de commandes fermes réduites." : "."); verdictClass = nonCouvert > 0 || fermeReduite > 0 ? "bad" : "warn"; }

    var actions = [];
    if (fermeReduite > 0) actions.push("Répondez par écrit que les " + pieces(fermeReduite) + " de la zone ferme restent commandées, ou proposez une indemnité chiffrée avant d'accepter la baisse.");
    if (excesMatiere > 0 && x.clause === "zones") actions.push("Envoyez au client l'état de la matière sans emploi avec les factures d'achat : " + fmtEur(couvMat) + " au prix coûtant justifié.");
    if (excesMatiere > 0 && x.clause !== "zones") actions.push("Demandez une reprise amiable de la matière (" + fmtEur(expoMat) + ") en joignant les prévisions reçues et la date de vos achats. Sans clause, c'est une négociation, pas un dû.");
    if (excesFinis > accepteFin) actions.push("Proposez au client de reprendre les pièces finies sans commande (" + pieces(excesFinis - accepteFin) + ") ou d'en appeler une partie sur les prochains mois.");
    if (nonJustifie > 0) actions.push("Séparez dans vos chiffres ce qui dépasse les prévisions (" + pieces(nonJustifie) + ") : ne le réclamez pas comme le reste.");
    if (x.reemploi === 0 && excesMatiere > 0) actions.push("Vérifiez si la matière peut servir à d'autres clients ou être revendue : la perte réelle baisse d'autant.");
    if (baisse6 > 0 && x.anciennete >= 1) actions.push("Tenez le tableau des volumes mensuels sur plusieurs années : c'est la preuve d'une éventuelle rupture partielle.");
    if (x.clause !== "zones") actions.push("Dans votre prochain devis ou contrat, écrivez une zone ferme, une zone matière et une clause de reprise (texte ci-dessous).");
    if (!actions.length) actions.push("Rien à réclamer avec ces hypothèses. Gardez les prévisions reçues et vos dates d'achat dans le dossier.");

    var zoneM1 = hf + 1, zoneM2 = W;
    var clauseTxt = "Prévisions et approvisionnement.\n" +
      "Les prévisions transmises par le client chaque mois portent sur " + MOIS + " mois glissants.\n" +
      (hf > 0 ? (hf === 1 ? "Les quantités du mois suivant leur envoi" : "Les quantités des " + moisTxt(hf) + " suivant leur envoi") + " valent commande ferme : elles ne peuvent plus être réduites ni décalées sans notre accord écrit.\n" : "Aucune quantité ne vaut commande ferme avant l'envoi d'un bon de commande.\n") +
      (W > hf ? (zoneM2 > zoneM1 ? "Pour les mois " + zoneM1 + " à " + zoneM2 : "Pour le mois " + zoneM1) + ", le client nous autorise à acheter la matière nécessaire. Si ces quantités sont réduites ou annulées, le client reprend la matière non utilisée à son prix d'achat justifié par nos factures, déduction faite de ce que nous pouvons réemployer dans les " + moisTxt(3) + " suivants.\n" : "") +
      "Au-delà" + (W > 0 ? " du mois " + W : "") + ", les prévisions sont indicatives et n'engagent ni le client ni nous.\n" +
      "Tout stock de pièces finies constitué à la demande du client est accepté par écrit, avec sa quantité, et repris au prix convenu en cas d'arrêt.\n" +
      "Prix unitaire : " + fmtEur(x.prix) + " HT. Matière valorisée à " + fmtEur(x.coutMatiere) + " par pièce à la date de ce devis.";

    var dateTxt = x.dateBaisse ? fmtDate(x.dateBaisse) : "[date de la nouvelle prévision]";
    var message = "Objet : votre prévision du " + dateTxt + "\n\n" +
      "Bonjour,\n\n" +
      "Nous avons bien reçu votre nouvelle prévision. Elle prévoit " + pieces(R6) + " sur six mois au lieu de " + pieces(F6) + ".\n\n" +
      (fermeReduite > 0 ? "Les quantités de la zone ferme sont déjà commandées : " + pieces(fermeReduite) + " de moins représentent " + fmtEur(montantFerme) + " HT. Nous ne pouvons pas les retirer du planning sans accord sur ce point.\n\n" : "") +
      (excesMatiere > 0 ? "Pour tenir votre précédente prévision, nous avions acheté de la matière. Avec la nouvelle, la matière prévue pour " + pieces(excesMatiere) + " reste sans emploi, soit " + fmtEur(expoMat) + " au prix d'achat. Nous joignons les factures et la prévision qui a servi à l'achat.\n\n" : "") +
      (excesFinis > 0 ? "Nous avons aussi " + pieces(excesFinis) + " finies en stock, sans commande en face, pour " + fmtEur(expoFin) + " au coût de revient.\n\n" : "") +
      "Pouvez-vous nous dire la raison de cette baisse et sa durée prévue ? Nous vous proposons d'en parler cette semaine pour décider ensemble de la suite.\n\n" +
      "Bien cordialement,";

    var recap = "Calculateur d'exposition sur prévisions de commande (QuoteBuilder)\n" +
      "Zone ferme : " + moisTxt(hf) + " ; zone matière : " + moisTxt(x.horizonMatiere) + " ; écrit : " + LABEL_SETS.clause[x.clause] + "\n" +
      "Ancienne prévision sur 6 mois : " + pieces(F6) + " ; nouvelle : " + pieces(R6) + (pct6 !== null && baisse6 > 0 ? " (baisse de " + fmtPct(pct6) + ")" : "") + "\n" +
      "Besoin sur la période couverte : " + pieces(N) + " ; stock détenu : " + pieces(H) + " (" + pieces(SF) + " finies, " + pieces(SM) + " en matière)\n" +
      "Matière sans emploi (en pièces) : " + fmtInt(excesMatiere) + ", " + fmtEur(expoMat) + " ; pièces finies sans commande : " + pieces(excesFinis) + ", " + fmtEur(expoFin) + "\n" +
      "Exposition : " + fmtEur(exposition) + " ; couvert par l'écrit : " + fmtEur(couvert) + " ; à votre charge : " + fmtEur(nonCouvert) + "\n" +
      "Commandes fermes réduites : " + fmtEur(montantFerme) + " HT\n" +
      "Niveau : " + niveau + "\n" +
      "Hypothèses saisies par l'utilisateur, pas un conseil juridique.";

    return {
      x: x, f: f, r: r, F6: F6, R6: R6, Fw: Fw, Rw: Rw, N: N, J: J, H: H, W: W,
      fermeReduite: fermeReduite, fermePlus: fermePlus, montantFerme: montantFerme,
      excesFinis: excesFinis, excesMatiere: excesMatiere, nonJustifie: nonJustifie, nonJustMat: nonJustMat, nonJustFin: nonJustFin, justMat: justMat, justFin: justFin,
      valMatU: valMatU, valFinU: valFinU, expoMat: expoMat, expoFin: expoFin, exposition: exposition, accepteFin: accepteFin,
      couvMat: couvMat, couvFin: couvFin, couvert: couvert, nonCouvert: nonCouvert,
      baisse6: baisse6, pct6: pct6, baisseW: baisseW, pctW: pctW, margeU: margeU, impactCA: impactCA, impactMarge: impactMarge,
      controles: controles, niveau: niveau, verdict: verdict, verdictClass: verdictClass, actions: actions, clauseTxt: clauseTxt, message: message, recap: recap
    };
  }
  function sumRange(a, from, to) { var s = 0; for (var i = from; i < to; i++) s += a[i]; return s; }

export {
  SLUG,
  STATUT_LABELS,
  POINTS,
  LABEL_SETS,
  MOIS,
  F_IDS,
  R_IDS,
  DATE_IDS,
  NUM_IDS,
  NUM_BOUNDS,
  DEFAULTS,
  computeExpo,
  normalize,
  parseDay,
  fmtDate,
  fmtEur,
  fmtPct,
  fmtInt,
  pieces,
  dec,
  round2,
  clampNum,
  sumRange,
};
