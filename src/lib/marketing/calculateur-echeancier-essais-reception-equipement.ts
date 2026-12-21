/* eslint-disable */
// @ts-nocheck

  var SLUG = "calculateur-echeancier-essais-reception-equipement";
  var STATUT_LABELS = { ok: "En ordre", warn: "À revoir", bad: "Bloqué", info: "Information" };
  var ETAT_LABELS = { du: "Dû", attente: "Pas encore dû", bloque: "Bloqué", litige: "Contesté" };
  var POINTS = [
    { id: "ecrit", label: "Ce que dit le devis sur les essais et les jalons" },
    { id: "fat", label: "Essais de réception en usine (FAT)" },
    { id: "sat", label: "Essais de réception sur site (SAT)" },
    { id: "cadence", label: "Critère de performance" },
    { id: "reserves", label: "Réserves" },
    { id: "client", label: "Comportement du client" },
    { id: "site", label: "Conditions du site" },
    { id: "garantie", label: "Départ de la garantie" },
    { id: "paiements", label: "Paiements dus et bloqués" }
  ];
  var LABEL_SETS = {
    ecrit: { origine: "Rien sur les essais : « à la livraison », « à la mise en service », réception réputée", organise: "Essais, critères, réserves et jalons écrits" },
    commande: { oui: "Oui", non: "Non" },
    fat: { reussi: "Réussis sans réserve", reserves_nb: "Réussis avec des réserves non bloquantes", bloquant: "Réserve bloquante ou échec", absent: "Le client n'est pas venu", avenir: "Pas encore faits" },
    convocation: { oui: "Oui", non: "Non" },
    observations: { aucune: "Aucune observation motivée", motivees: "Des observations motivées" },
    livre: { oui: "Oui", non: "Non" },
    sat: { reussi: "Réussis sans réserve", reserves_nb: "Réussis avec des réserves non bloquantes", echec: "Critère non atteint ou échec", refuse: "Le client refuse de signer", production: "Le client produit sans signer", avenir: "Pas encore faits" },
    reserveEcrite: { oui: "Oui", non: "Non" },
    reserves: { aucune: "Aucune réserve", levees: "Toutes levées", nb: "Réserves non bloquantes encore ouvertes", bloquantes: "Réserve bloquante encore ouverte" },
    site: { oui: "Oui", non: "Non, le site n'était pas prêt" },
    garantie: { reception: "À la réception sur site", livraison: "À la livraison", rien: "Rien d'écrit sur le départ" }
  };
  var NUM_IDS = ["prix", "cout", "pCommande", "pFat", "pSat", "pSolde", "cadencePromise", "cadenceMesuree", "tolerance", "joursProduction", "joursLimite", "garantieMois", "garantieLimiteMois"];
  var NUM_BOUNDS = {
    prix: [0, 100000000, "240000"], cout: [0, 100000000, "168000"],
    pCommande: [0, 100, "30"], pFat: [0, 100, "40"], pSat: [0, 100, "30"], pSolde: [0, 100, "0"],
    cadencePromise: [0, 1000000, "50"], cadenceMesuree: [0, 1000000, "46"], tolerance: [0, 100, "5"],
    joursProduction: [0, 3650, "10"], joursLimite: [0, 3650, "0"], garantieMois: [0, 240, "12"], garantieLimiteMois: [0, 240, "3"]
  };
  var INT_IDS = ["joursProduction", "joursLimite", "garantieMois", "garantieLimiteMois"];
  var DATE_IDS = ["dateFat", "dateLivraison", "dateSat"];
  var DEFAULTS = { ecrit: "origine", commande: "oui", fat: "reserves_nb", convocation: "non", observations: "aucune", livre: "oui", sat: "refuse", reserveEcrite: "oui", reserves: "nb", site: "oui", garantie: "rien", dateFat: "2027-04-21", dateLivraison: "2027-04-26", dateSat: "2027-05-20" };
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
  function fmtNum(n) { return dec(n, 2).replace(/,00$/, ""); }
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
    if (!p) return "date non saisie";
    var dt = new Date(Date.UTC(p.y, p.m - 1, p.d));
    return JOURS[dt.getUTCDay()] + " " + (p.d === 1 ? "1er" : String(p.d)) + " " + MOIS_NOMS[p.m - 1] + " " + p.y;
  }
  function addDays(p, n) {
    if (!p) return null;
    var dt = new Date(Date.UTC(p.y, p.m - 1, p.d + n));
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  }
  function addMonths(p, n) {
    if (!p) return null;
    var total = p.y * 12 + (p.m - 1) + n;
    var y = Math.floor(total / 12), m = total - y * 12 + 1;
    var last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return { y: y, m: m, d: Math.min(p.d, last) };
  }
  function normalize(o) {
    var x = {};
    Object.keys(LABEL_SETS).forEach(function (k) { x[k] = Object.prototype.hasOwnProperty.call(LABEL_SETS[k], o[k]) ? o[k] : DEFAULTS[k]; });
    NUM_IDS.forEach(function (k) { x[k] = clampNum(o[k], k); });
    INT_IDS.forEach(function (k) { x[k] = Math.floor(x[k]); });
    DATE_IDS.forEach(function (k) { x[k] = parseDay(o[k]); });
    return x;
  }

  function computeEcheancier(o) {
    var x = normalize(o);
    var org = x.ecrit === "organise";
    var P = x.prix;
    var pctSum = round2(x.pCommande + x.pFat + x.pSat + x.pSolde);
    var sumOk = Math.abs(pctSum - 100) < 0.005;
    var mC = round2(P * x.pCommande / 100), mF = round2(P * x.pFat / 100), mS = round2(P * x.pSat / 100), mR = round2(P * x.pSolde / 100);
    var seuil = round2(x.cadencePromise * (1 - x.tolerance / 100));
    var mesure = x.cadenceMesuree > 0;
    var cadenceOk = !mesure || x.cadenceMesuree + 1e-9 >= seuil;
    var ecartPct = mesure && x.cadencePromise > 0 ? round2((x.cadencePromise - x.cadenceMesuree) / x.cadencePromise * 100) : null;
    var jalons = [];
    var fatDeemed = false, satDeemed = false, fatOk = false, satOk = false;

    jalons.push({ id: "commande", label: "À la commande", pct: x.pCommande, montant: mC, etat: x.commande === "oui" ? "du" : "attente", texte: x.commande === "oui" ? "La commande est passée." : "La commande n'est pas encore passée." });

    // Jalon 2 : essais en usine (ou livraison dans le devis d'origine)
    var j2 = { id: "fat", label: org ? "Après les essais en usine" : "À la livraison", pct: x.pFat, montant: mF, etat: "attente", texte: "" };
    if (org) {
      if (x.fat === "reussi" || x.fat === "reserves_nb") { j2.etat = "du"; fatOk = true; j2.texte = x.fat === "reussi" ? "Essais en usine réussis sans réserve." : "Essais en usine acceptés avec des réserves non bloquantes."; }
      else if (x.fat === "bloquant") { j2.etat = "bloque"; j2.texte = "Une réserve bloquante ou un échec empêche l'expédition et le paiement."; }
      else if (x.fat === "absent") {
        if (x.convocation === "oui" && x.observations === "aucune") { j2.etat = "du"; fatOk = true; fatDeemed = true; j2.texte = "Client absent malgré une convocation écrite, sans observation motivée : essais réputés réussis."; }
        else if (x.convocation === "non") { j2.etat = "bloque"; j2.texte = "Client absent, mais aucune convocation écrite : la réception réputée ne joue pas."; }
        else { j2.etat = "bloque"; j2.texte = "Client absent, observations motivées : il faut y répondre avant de considérer les essais comme réussis."; }
      } else { j2.etat = "attente"; j2.texte = "Les essais en usine ne sont pas encore faits."; }
    } else {
      if (x.livre === "oui") {
        if (x.sat === "refuse" || x.sat === "echec" || (mesure && !cadenceOk)) { j2.etat = "litige"; j2.texte = "Le devis dit « à la livraison » sans définir l'événement, et le client conteste la conformité : paiement contesté."; }
        else { j2.etat = "du"; j2.texte = "Machine livrée, pas de contestation connue."; }
      } else { j2.etat = "attente"; j2.texte = "Machine pas encore livrée."; }
    }
    jalons.push(j2);

    // Jalon 3 : essais sur site (ou mise en service dans le devis d'origine)
    var j3 = { id: "sat", label: org ? "Après les essais sur site" : "À la mise en service", pct: x.pSat, montant: mS, etat: "attente", texte: "" };
    var prodOk = x.sat === "production" && x.joursProduction >= 15 && x.reserveEcrite === "non";
    if (org) {
      if (x.site === "non") {
        if (x.joursLimite > 0 && x.livre === "oui") { j3.etat = "du"; j3.texte = "Site pas prêt : le jalon devient dû après le délai prévu quand le retard vient du client, sans valoir réception."; }
        else { j3.etat = "attente"; j3.texte = "Site pas prêt : les essais sont reportés, sans retard imputé au fournisseur."; }
      } else if (x.sat === "reussi" || x.sat === "reserves_nb") {
        if (cadenceOk) { j3.etat = "du"; satOk = true; j3.texte = x.sat === "reussi" ? "Essais sur site réussis, critère atteint." : "Essais sur site acceptés avec des réserves non bloquantes, critère atteint."; }
        else { j3.etat = "bloque"; j3.texte = "Essais signés, mais la mesure saisie est sous le seuil : vérifiez la cohérence."; }
      } else if (x.sat === "echec") { j3.etat = "bloque"; j3.texte = "Critère non atteint : réglages et nouveaux essais avant paiement."; }
      else if (x.sat === "refuse") { j3.etat = "bloque"; j3.texte = cadenceOk ? "Le client refuse de signer alors que le critère est atteint : demandez les motifs par écrit." : "Le client refuse de signer, critère non atteint (" + fmtNum(x.cadenceMesuree) + " pour un seuil de " + fmtNum(seuil) + ")."; }
      else if (x.sat === "production") {
        if (prodOk && cadenceOk) { j3.etat = "du"; satOk = true; satDeemed = true; j3.texte = "Production depuis " + x.joursProduction + " jours sans réserve écrite : réception réputée acquise."; }
        else if (x.reserveEcrite === "oui") { j3.etat = "bloque"; j3.texte = "Le client produit, mais il a écrit une réserve : la réception réputée ne joue pas."; }
        else if (x.joursProduction < 15) { j3.etat = "attente"; j3.texte = "Le client produit depuis moins de 15 jours : la réception réputée n'est pas encore acquise."; }
        else { j3.etat = "bloque"; j3.texte = "Le client produit, mais le critère n'est pas atteint."; }
      } else { j3.etat = "attente"; j3.texte = "Les essais sur site ne sont pas encore faits."; }
    } else {
      if (x.sat === "reussi" || x.sat === "reserves_nb") { j3.etat = "du"; satOk = true; j3.texte = "Mise en service signée."; }
      else if (x.sat === "avenir") { j3.etat = "attente"; j3.texte = "Mise en service pas encore faite."; }
      else if (x.sat === "production") { j3.etat = x.reserveEcrite === "oui" ? "litige" : "litige"; j3.texte = "Le client produit sans signer : la clause de réception réputée, sans délai ni conditions, se discute."; }
      else { j3.etat = "litige"; j3.texte = "Le client refuse la mise en service : « mise en service » et « réception réputée » ne sont pas définies, paiement contesté."; }
    }
    jalons.push(j3);

    // Solde
    var j4 = { id: "solde", label: "Solde après levée des réserves", pct: x.pSolde, montant: mR, etat: "attente", texte: "" };
    if (x.pSolde === 0) { j4.etat = "attente"; j4.texte = "Pas de solde séparé."; }
    else if (!satOk) { j4.etat = x.sat === "avenir" ? "attente" : "bloque"; j4.texte = "Le solde attend la réception sur site."; }
    else if (x.reserves === "levees" || x.reserves === "aucune") { j4.etat = "du"; j4.texte = x.reserves === "aucune" ? "Aucune réserve." : "Toutes les réserves sont levées."; }
    else if (x.reserves === "nb") { j4.etat = "bloque"; j4.texte = "Des réserves non bloquantes restent ouvertes : le solde attend leur levée."; }
    else { j4.etat = "bloque"; j4.texte = "Une réserve bloquante reste ouverte."; }
    jalons.push(j4);

    var du = 0, bloque = 0, litige = 0, attente = 0;
    jalons.forEach(function (j) {
      if (j.etat === "du") du += j.montant;
      else if (j.etat === "bloque") bloque += j.montant;
      else if (j.etat === "litige") litige += j.montant;
      else attente += j.montant;
    });
    du = round2(du); bloque = round2(bloque); litige = round2(litige); attente = round2(attente);
    var nonDu = round2(bloque + litige + attente);
    var tresorerie = round2(du - x.cout);

    // Garantie
    var garantieTxt = "";
    var gStart = null, gLim = null;
    if (x.garantie === "reception") {
      if (satOk) { gStart = x.dateSat; garantieTxt = "Garantie de " + x.garantieMois + " mois à compter de la réception sur site (" + fmtDate(x.dateSat) + ")" + (gStart ? ", soit jusqu'au " + fmtDate(addMonths(gStart, x.garantieMois)) : "") + "."; }
      else if (x.garantieLimiteMois > 0 && x.livre === "oui") { gLim = addMonths(x.dateLivraison, x.garantieLimiteMois); garantieTxt = "Réception sur site pas acquise : la garantie court au plus tard " + x.garantieLimiteMois + " mois après la livraison" + (gLim ? " (" + fmtDate(gLim) + ")" : "") + "."; }
      else garantieTxt = "La garantie partira de la réception sur site, pas encore acquise.";
    } else if (x.garantie === "livraison") {
      garantieTxt = "Garantie de " + x.garantieMois + " mois à compter de la livraison (" + fmtDate(x.dateLivraison) + ")" + (x.dateLivraison ? ", soit jusqu'au " + fmtDate(addMonths(x.dateLivraison, x.garantieMois)) : "") + ". Vérifiez que la machine était mise au point à cette date.";
    } else garantieTxt = "Rien d'écrit sur le départ de la garantie : la date se discute.";

    // Contrôles
    var controles = [];
    function add(id, statut, texte) { var p = POINTS.filter(function (q) { return q.id === id; })[0]; controles.push({ id: id, label: p.label, statut: statut, texte: texte }); }
    add("ecrit", org ? "ok" : "bad", org ? "Le devis relie chaque jalon à un événement défini et prévoit les critères, les réserves et le cas du client absent." : "Le devis ne parle pas des essais et relie les paiements à des événements mal définis (« à la livraison », « à la mise en service »).");
    add("fat", j2.etat === "du" ? "ok" : j2.etat === "attente" ? "info" : j2.etat === "litige" ? "warn" : "bad", j2.texte);
    add("sat", j3.etat === "du" ? "ok" : j3.etat === "attente" ? "info" : j3.etat === "litige" ? "warn" : "bad", j3.texte);
    var cadTxt;
    if (!mesure) cadTxt = "Aucune mesure saisie : le critère n'est pas vérifié.";
    else cadTxt = "Mesure " + fmtNum(x.cadenceMesuree) + " pour " + fmtNum(x.cadencePromise) + " promis, seuil avec tolérance " + fmtNum(seuil) + (cadenceOk ? " : critère atteint." : " : critère non atteint" + (ecartPct !== null ? " (" + fmtPct(ecartPct) + " sous la valeur promise)." : "."));
    add("cadence", !mesure ? "info" : cadenceOk ? "ok" : "bad", cadTxt);
    add("reserves", x.reserves === "bloquantes" ? "bad" : x.reserves === "nb" ? "warn" : "ok", x.reserves === "aucune" ? "Aucune réserve." : x.reserves === "levees" ? "Toutes les réserves sont levées." : x.reserves === "nb" ? "Des réserves non bloquantes restent ouvertes : elles ne bloquent pas la réception, mais peuvent retenir le solde." : "Une réserve bloquante reste ouverte : pas de réception tant qu'elle n'est pas levée.");
    var cliTxt, cliSt;
    if (x.fat === "absent") { cliTxt = j2.texte; cliSt = fatDeemed ? "ok" : "warn"; }
    else if (x.sat === "production") { cliTxt = j3.texte; cliSt = satDeemed ? "ok" : "warn"; }
    else if (x.sat === "refuse") { cliTxt = "Le client refuse de signer : demandez ses motifs par écrit et proposez une nouvelle mesure selon le protocole."; cliSt = "warn"; }
    else { cliTxt = "Pas de difficulté signalée sur la présence ou la signature du client."; cliSt = "ok"; }
    add("client", cliSt, cliTxt);
    add("site", x.site === "non" ? "warn" : "ok", x.site === "non" ? "Le site n'était pas prêt : " + (org ? "le report est prévu, et le jalon peut devenir dû après un délai si le devis le dit." : "rien n'est écrit sur ce cas dans le devis d'origine.") : "Conditions du site réunies.");
    add("garantie", x.garantie === "rien" ? "warn" : "ok", garantieTxt);
    var payTxt = "Dû : " + fmtEur(du) + " HT. Bloqué : " + fmtEur(bloque) + " HT. Contesté : " + fmtEur(litige) + " HT. Pas encore dû : " + fmtEur(attente) + " HT.";
    add("paiements", bloque + litige > 0 ? "bad" : "ok", payTxt);

    var niveau, verdict, verdictClass;
    if (litige > 0) { niveau = "Contesté"; verdict = "Paiements contestés : " + fmtEur(litige) + " HT dépendent d'événements mal définis. Dû sans contestation : " + fmtEur(du) + " HT."; verdictClass = "bad"; }
    else if (bloque > 0) { niveau = "Bloqué"; verdict = "Paiements bloqués : " + fmtEur(bloque) + " HT. Dû : " + fmtEur(du) + " HT."; verdictClass = "warn"; }
    else if (attente > 0) { niveau = "En cours"; verdict = "Dû : " + fmtEur(du) + " HT. Pas encore dû : " + fmtEur(attente) + " HT."; verdictClass = "ok"; }
    else { niveau = "Soldé"; verdict = "Tous les jalons sont dus : " + fmtEur(du) + " HT."; verdictClass = "ok"; }
    if (P === 0) { niveau = "À saisir"; verdict = "Saisissez le prix de l'équipement."; verdictClass = "warn"; }
    if (!sumOk) verdict += " Attention : les pourcentages font " + fmtPct(pctSum) + " au lieu de 100 %.";

    // Actions
    var actions = [];
    if (!org) actions.push("Pour les prochains devis, reliez chaque jalon à un événement défini : essais en usine, essais sur site, levée des réserves.");
    if (!org) actions.push("Écrivez le protocole d'essais, les critères de mesure et le classement des réserves avant la commande.");
    if (mesure && !cadenceOk) actions.push("Proposez des réglages et une nouvelle mesure de la performance, sur le produit du client, avec la durée et la tolérance écrites.");
    if (x.sat === "refuse" || x.sat === "echec") actions.push("Demandez au client, par écrit, les motifs de son refus et les points qu'il considère comme non conformes.");
    if (x.fat === "absent" && x.convocation === "non") actions.push("Envoyez une convocation écrite aux essais, avec le protocole, avant de considérer les essais comme réussis.");
    if (x.reserves === "nb" || x.reserves === "bloquantes") actions.push("Listez les réserves ouvertes avec un responsable et une date de levée, puis constatez la levée par écrit.");
    if (x.site === "non") actions.push("Notez par écrit que le site n'était pas prêt, avec la date, et proposez une nouvelle date d'essais.");
    if (x.garantie === "rien") actions.push("Pour les prochains devis, rattachez le départ de la garantie à un événement daté, avec une date limite.");
    if (!sumOk) actions.push("Corrigez les pourcentages des jalons pour qu'ils fassent 100 %.");
    actions.push("Gardez le protocole, les procès-verbaux, les relevés de mesures et les courriels du client.");
    if (actions.length > 6) actions = actions.slice(0, 6);

    // Clause
    var clauseTxt;
    if (org) {
      clauseTxt = "Essais de réception. Des essais de réception en usine ont lieu chez le fournisseur selon le protocole joint. Leur réussite, ou leur acceptation avec des réserves non bloquantes, autorise l'expédition et rend exigible " + fmtNum(x.pFat) + " % du prix. Ils ne valent pas réception définitive.\n" +
        "Après l'installation et la mise en service, des essais de réception sur site ont lieu chez le client, avec son produit. Le critère de performance est de " + fmtNum(x.cadencePromise) + ", mesuré selon le protocole, avec une tolérance de " + fmtNum(x.tolerance) + " % (seuil " + fmtNum(seuil) + "). " + fmtNum(x.pSat) + " % du prix est exigible après ces essais réussis" + (x.pSolde > 0 ? ", et le solde de " + fmtNum(x.pSolde) + " % après la levée des réserves" : "") + ".\n" +
        "Si le client ne se présente pas aux essais après convocation écrite, le fournisseur peut réaliser les essais et en envoyer le compte rendu ; à défaut d'observations motivées dans le délai prévu, les essais sont réputés réussis. Si le client met l'équipement en production pendant quinze jours sans réserve écrite, la réception sur site est réputée acquise, sous réserve des critères prévus.\n" +
        "Garantie contractuelle : " + x.garantieMois + " mois à compter de la réception sur site, et au plus tard " + x.garantieLimiteMois + " mois après la livraison.";
    } else {
      clauseTxt = "Proposition pour les prochains devis (le devis actuel ne parle pas des essais) :\n" +
        "Essais de réception. Des essais de réception en usine ont lieu chez le fournisseur selon le protocole joint. Leur réussite, ou leur acceptation avec des réserves non bloquantes, autorise l'expédition et rend exigible le jalon prévu. Ils ne valent pas réception définitive.\n" +
        "Des essais de réception sur site ont lieu après l'installation et la mise en service, avec le produit du client. Le critère de performance, la durée de mesure et la tolérance sont écrits dans le protocole. Les réserves sont classées en réserves bloquantes et non bloquantes.\n" +
        "Si le client ne se présente pas aux essais après convocation écrite, ou met l'équipement en production sans réserve écrite pendant le délai prévu, la réception peut être réputée acquise, dans des conditions raisonnables.\n" +
        "La garantie contractuelle court à compter de la réception sur site, et au plus tard un nombre de mois fixé après la livraison.";
    }

    // Courriel
    var message = "Bonjour,\n\n" +
      "Nous revenons vers vous au sujet de la réception de l'équipement.\n\n" +
      (mesure ? "Lors de la mesure du " + fmtDate(x.dateSat) + ", la performance relevée est de " + fmtNum(x.cadenceMesuree) + ", pour une valeur annoncée de " + fmtNum(x.cadencePromise) + (org ? " et un seuil de " + fmtNum(seuil) + " avec la tolérance prévue" : "") + ".\n\n" : "") +
      (mesure && !cadenceOk ? "Nous vous proposons des réglages, puis une nouvelle mesure sur votre produit, pendant la durée convenue, en votre présence.\n\n" : "Nous vous proposons de convenir ensemble de la date de réception et des éventuels points restant à lever.\n\n") +
      "Point sur les paiements : " + fmtEur(du) + " HT dus" + (bloque > 0 ? ", " + fmtEur(bloque) + " HT en attente des essais ou de la levée des réserves" : "") + (litige > 0 ? ", " + fmtEur(litige) + " HT contestés" : "") + ".\n\n" +
      "Nous restons à votre disposition pour fixer cette date.\n\nCordialement";

    var recap = "Prix : " + fmtEur(P) + " HT ; coût de revient : " + fmtEur(x.cout) + "\n" +
      "Devis : " + LABEL_SETS.ecrit[x.ecrit] + "\n" +
      jalons.map(function (j) { return j.label + " (" + fmtNum(j.pct) + " %) : " + fmtEur(j.montant) + " HT, " + ETAT_LABELS[j.etat]; }).join("\n") + "\n" +
      "Dû : " + fmtEur(du) + " HT ; bloqué : " + fmtEur(bloque) + " HT ; contesté : " + fmtEur(litige) + " HT ; pas encore dû : " + fmtEur(attente) + " HT\n" +
      "Dû moins coût de revient : " + fmtEur(tresorerie) + "\n" +
      "Niveau : " + niveau + "\n" +
      "Hypothèses saisies par l'utilisateur, pas un conseil juridique.";

    return {
      x: x, org: org, pctSum: pctSum, sumOk: sumOk, seuil: seuil, cadenceOk: cadenceOk, ecartPct: ecartPct, mesure: mesure,
      jalons: jalons, du: du, bloque: bloque, litige: litige, attente: attente, nonDu: nonDu, tresorerie: tresorerie,
      fatOk: fatOk, satOk: satOk, fatDeemed: fatDeemed, satDeemed: satDeemed, garantieTxt: garantieTxt,
      controles: controles, niveau: niveau, verdict: verdict, verdictClass: verdictClass, actions: actions, clauseTxt: clauseTxt, message: message, recap: recap
    };
  }


export {
  SLUG,
  STATUT_LABELS,
  ETAT_LABELS,
  POINTS,
  LABEL_SETS,
  DATE_IDS,
  NUM_IDS,
  NUM_BOUNDS,
  INT_IDS,
  DEFAULTS,
  computeEcheancier,
  normalize,
  parseDay,
  fmtDate,
  fmtEur,
  fmtPct,
  fmtNum,
  dec,
  round2,
  clampNum,
  addDays,
  addMonths,
};
