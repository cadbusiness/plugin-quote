/* eslint-disable */
// @ts-nocheck

  var SLUG = "calculateur-gti-gtr-penalites-maintenance";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "horodatage", label: "Heures saisies" },
    { id: "plage", label: "Plage de service" },
    { id: "feries", label: "Jours fériés" },
    { id: "gtiGtr", label: "Cohérence entre GTI et GTR" },
    { id: "plafond", label: "Plafond des pénalités" },
    { id: "calcul", label: "Calcul du retard" },
    { id: "suspension", label: "Suspension du décompte" },
    { id: "plafondAtteint", label: "Pénalités de cette panne" },
    { id: "clauseClient", label: "Clause proposée par le client" }
  ];
  var LABEL_SETS = {
    plage: {
      ouvre: "Jours ouvrés, du lundi au vendredi",
      lunsam: "Du lundi au samedi",
      continu: "24 heures sur 24, 7 jours sur 7 (astreinte)"
    },
    feries: {
      exclus: "Exclus du décompte (les 11 jours de l'article L3133-1)",
      inclus: "Comptés comme des jours normaux"
    },
    calcul: {
      prorata: "Au prorata des minutes",
      entamee: "Toute heure entamée est due"
    }
  };
  var NUM_IDS = ["debutPlage", "finPlage", "gtiHeures", "gtrHeures", "suspensionHeures", "penaliteGti", "penaliteGtr", "redevance", "plafondPct", "dejaMois", "penaliteGtiClient", "penaliteGtrClient", "plafondClientPct"];
  var NUM_BOUNDS = {
    debutPlage: [0, 23, 7],
    finPlage: [1, 24, 19],
    gtiHeures: [0, 720, 4],
    gtrHeures: [0, 720, 8],
    suspensionHeures: [0, 720, 0],
    penaliteGti: [0, 100000, 50],
    penaliteGtr: [0, 100000, 80],
    redevance: [0, 10000000, 1450],
    plafondPct: [0, 1000, 15],
    dejaMois: [0, 10000000, 0],
    penaliteGtiClient: [0, 100000, 150],
    penaliteGtrClient: [0, 100000, 150],
    plafondClientPct: [0, 1000, 0]
  };
  var DATE_IDS = ["appelDate", "arriveeDate", "finDate"];
  var TIME_IDS = ["appelHeure", "arriveeHeure", "finHeure"];
  var DEFAULTS = {
    appelDate: "2027-01-15",
    appelHeure: "17:20",
    plage: "ouvre",
    feries: "exclus",
    debutPlage: "7",
    finPlage: "19",
    gtiHeures: "4",
    gtrHeures: "8",
    suspensionHeures: "0",
    arriveeDate: "2027-01-18",
    arriveeHeure: "10:05",
    finDate: "2027-01-18",
    finHeure: "16:50",
    penaliteGti: "50",
    penaliteGtr: "80",
    calcul: "prorata",
    redevance: "1450",
    plafondPct: "15",
    dejaMois: "0",
    penaliteGtiClient: "150",
    penaliteGtrClient: "150",
    plafondClientPct: "0"
  };
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];

  function dec(v) {
    if (v === null || v === undefined) return NaN;
    var s = String(v).replace(/[\s\u00a0\u202f]/g, "").replace(",", ".");
    if (s === "" || !/^-?\d*\.?\d+$/.test(s)) return NaN;
    return parseFloat(s);
  }
  function round2(n) { return Math.round(n * 100 + (n >= 0 ? 1e-9 : -1e-9)) / 100; }
  function fmtNum(n) {
    var r = round2(n);
    var neg = r < 0; r = Math.abs(r);
    var ip = Math.floor(r), fp = Math.round((r - ip) * 100);
    if (fp === 100) { ip += 1; fp = 0; }
    var s = String(ip).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    if (fp > 0) s += "," + (fp < 10 ? "0" : "") + fp;
    return (neg ? "-" : "") + s;
  }
  function fmtQte(n) { return fmtNum(n).replace(/,(\d)0$/, ",$1"); }
  function fmtEur(n) { return fmtNum(n).replace(/,(\d)$/, ",$10") + " €"; }
  function fmtPct(n) { var s = fmtNum(n); if (s.indexOf(",") < 0) s += ",00"; else s = s.replace(/,(\d)$/, ",$10"); return s + " %"; }
  function pluriel(n, s, p) { return fmtQte(n) + " " + (Math.abs(n) < 2 ? s : (p || s + "s")); }
  function clampNum(v, min, max, def) {
    var n = dec(v);
    if (!isFinite(n)) return def;
    return Math.min(max, Math.max(min, n));
  }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function parseDay(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s === null || s === undefined ? "" : s).trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (y < 1900 || y > 2200 || mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    var t = Date.UTC(y, mo - 1, d);
    var c = new Date(t);
    if (c.getUTCFullYear() !== y || c.getUTCMonth() !== mo - 1 || c.getUTCDate() !== d) return null;
    return Math.round(t / 86400000);
  }
  function parseTime(s) {
    var m = /^(\d{1,2}):(\d{2})(:\d{2})?$/.exec(String(s === null || s === undefined ? "" : s).trim());
    if (!m) return null;
    var h = +m[1], mi = +m[2];
    if (h > 23 || mi > 59) return null;
    return h * 60 + mi;
  }
  function stamp(d, t) {
    var day = parseDay(d), min = parseTime(t);
    if (day === null || min === null) return null;
    return day * 1440 + min;
  }
  function paques(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
    var f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
    var l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    var mois = Math.floor((h + l - 7 * m + 114) / 31), jour = ((h + l - 7 * m + 114) % 31) + 1;
    return Math.round(Date.UTC(y, mois - 1, jour) / 86400000);
  }
  var FERIES_CACHE = {};
  function feriesAnnee(y) {
    if (FERIES_CACHE[y]) return FERIES_CACHE[y];
    var p = paques(y), j = function (mo, d) { return Math.round(Date.UTC(y, mo - 1, d) / 86400000); };
    var l = [j(1, 1), p + 1, j(5, 1), j(5, 8), p + 39, p + 50, j(7, 14), j(8, 15), j(11, 1), j(11, 11), j(12, 25)];
    var s = {};
    l.forEach(function (d) { s[d] = true; });
    FERIES_CACHE[y] = s;
    return s;
  }
  function estFerie(day) { return !!feriesAnnee(new Date(day * 86400000).getUTCFullYear())[day]; }
  function jourSemaine(day) { return ((day + 4) % 7 + 7) % 7; }
  function jourTravaille(day, x) {
    var w = jourSemaine(day);
    if (x.plage === "ouvre" && (w === 0 || w === 6)) return false;
    if (x.plage === "lunsam" && w === 0) return false;
    if (x.feries === "exclus" && estFerie(day)) return false;
    return true;
  }
  function ajouterTemps(t, dur, x) {
    if (t === null) return null;
    if (dur <= 0) return t;
    if (x.plage === "continu") return t + dur;
    var reste = dur, day = Math.floor(t / 1440);
    for (var n = 0; n < 4000; n++, day++) {
      if (!jourTravaille(day, x)) continue;
      var ws = day * 1440 + x.debutPlage * 60, we = day * 1440 + x.finPlage * 60;
      var cur = Math.max(t, ws);
      if (cur >= we) continue;
      var dispo = we - cur;
      if (reste <= dispo) return cur + reste;
      reste -= dispo;
    }
    return null;
  }
  function tempsEntre(a, b, x) {
    if (a === null || b === null || b <= a) return 0;
    if (x.plage === "continu") return b - a;
    var total = 0, d0 = Math.floor(a / 1440), d1 = Math.floor(b / 1440);
    for (var day = d0; day <= d1; day++) {
      if (!jourTravaille(day, x)) continue;
      var ws = Math.max(a, day * 1440 + x.debutPlage * 60), we = Math.min(b, day * 1440 + x.finPlage * 60);
      if (we > ws) total += we - ws;
    }
    return total;
  }
  function penalite(minutes, taux, calcul) {
    if (!minutes || minutes <= 0) return 0;
    if (calcul === "entamee") return round2(Math.ceil(minutes / 60) * taux);
    return round2(minutes * taux / 60);
  }
  function fmtDateHeure(t) {
    if (t === null) return "";
    var day = Math.floor(t / 1440), min = t - day * 1440;
    var dt = new Date(day * 86400000);
    return JOURS[jourSemaine(day)] + " " + pad2(dt.getUTCDate()) + "/" + pad2(dt.getUTCMonth() + 1) + "/" + dt.getUTCFullYear() + " à " + pad2(Math.floor(min / 60)) + ":" + pad2(min % 60);
  }
  function fmtDuree(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return h + " h " + pad2(m);
  }
  function normalize(raw) {
    raw = raw || {};
    var x = {};
    Object.keys(LABEL_SETS).forEach(function (k) {
      x[k] = Object.prototype.hasOwnProperty.call(LABEL_SETS[k], raw[k]) ? raw[k] : DEFAULTS[k];
    });
    NUM_IDS.forEach(function (k) {
      var b = NUM_BOUNDS[k];
      x[k] = clampNum(raw[k], b[0], b[1], b[2]);
    });
    x.debutPlage = Math.floor(x.debutPlage);
    x.finPlage = Math.floor(x.finPlage);
    DATE_IDS.concat(TIME_IDS).forEach(function (k) { x[k] = raw[k] === undefined || raw[k] === null ? "" : String(raw[k]).trim(); });
    return x;
  }
  function horaireTexte(x) {
    if (x.plage === "continu") return "en heures calendaires, 24 heures sur 24 et 7 jours sur 7";
    var jours = x.plage === "ouvre" ? "du lundi au vendredi" : "du lundi au samedi";
    var f = x.feries === "exclus" ? ", hors jours fériés légaux (article L3133-1 du code du travail)" : ", jours fériés compris";
    return "en heures ouvrées, " + jours + " de " + x.debutPlage + " h à " + x.finPlage + " h" + f;
  }

  function computeSla(raw) {
    var x = normalize(raw);
    var plageOk = x.plage === "continu" || x.finPlage > x.debutPlage;
    var appel = stamp(x.appelDate, x.appelHeure);
    var arrivee = stamp(x.arriveeDate, x.arriveeHeure);
    var fin = stamp(x.finDate, x.finHeure);
    var gtiMin = Math.round(x.gtiHeures * 60), gtrMin = Math.round(x.gtrHeures * 60), suspMin = Math.round(x.suspensionHeures * 60);
    var echGti = null, echGtr = null;
    if (appel !== null && plageOk) {
      echGti = ajouterTemps(appel, gtiMin + suspMin, x);
      echGtr = ajouterTemps(appel, gtrMin + suspMin, x);
    }
    var arriveeOk = arrivee !== null && appel !== null && arrivee >= appel;
    var finOk = fin !== null && appel !== null && fin >= appel;
    var retardGti = arriveeOk && echGti !== null ? tempsEntre(echGti, arrivee, x) : null;
    var retardGtr = finOk && echGtr !== null ? tempsEntre(echGtr, fin, x) : null;
    var penGti = retardGti === null ? 0 : penalite(retardGti, x.penaliteGti, x.calcul);
    var penGtr = retardGtr === null ? 0 : penalite(retardGtr, x.penaliteGtr, x.calcul);
    var total = round2(penGti + penGtr);
    var plafondMois = x.plafondPct > 0 ? Math.max(0, round2(round2(x.redevance * x.plafondPct / 100) - x.dejaMois)) : null;
    var retenu = plafondMois === null ? total : Math.min(total, plafondMois);
    var part = x.redevance > 0 ? round2(retenu / x.redevance * 100) : null;

    var xc = { plage: "continu", feries: "inclus", debutPlage: 0, finPlage: 24 };
    var echGtiC = appel === null ? null : appel + gtiMin + suspMin;
    var echGtrC = appel === null ? null : appel + gtrMin + suspMin;
    var retardGtiC = arriveeOk ? tempsEntre(echGtiC, arrivee, xc) : null;
    var retardGtrC = finOk ? tempsEntre(echGtrC, fin, xc) : null;
    var penGtiC = retardGtiC === null ? 0 : penalite(retardGtiC, x.penaliteGtiClient, x.calcul);
    var penGtrC = retardGtrC === null ? 0 : penalite(retardGtrC, x.penaliteGtrClient, x.calcul);
    var totalC = round2(penGtiC + penGtrC);
    var plafondC = x.plafondClientPct > 0 ? round2(x.redevance * x.plafondClientPct / 100) : null;
    var retenuC = plafondC === null ? totalC : Math.min(totalC, plafondC);
    var partAnC = x.redevance > 0 ? round2(retenuC / round2(x.redevance * 12) * 100) : null;
    var connu = retardGti !== null || retardGtr !== null;

    var C = {};
    if (appel === null) C.horodatage = ["bad", "Indiquez la date et l'heure de réception de l'appel : tout part de là."];
    else if ((arrivee !== null && arrivee < appel) || (fin !== null && fin < appel)) C.horodatage = ["bad", "Une heure d'arrivée ou de remise en service est antérieure à l'appel : vérifiez les dates."];
    else if (arrivee !== null && fin !== null && fin < arrivee) C.horodatage = ["bad", "La remise en service est antérieure à l'arrivée du technicien : vérifiez les heures."];
    else C.horodatage = ["ok", connu ? "Les heures se suivent." : "Appel saisi. Sans heure d'arrivée ni de remise en service, l'outil donne seulement les heures limites."];

    if (!plageOk) C.plage = ["bad", "La fin de la plage doit être après son début. Les échéances ne peuvent pas être calculées."];
    else if (x.plage === "continu") C.plage = ["warn", "Engagement 24 heures sur 24 : il suppose une astreinte (personnel, majorations, véhicule). Elle doit apparaître dans le prix, en option ou en ligne séparée."];
    else if (x.plage === "lunsam") C.plage = ["info", "Plage du lundi au samedi de " + x.debutPlage + " h à " + x.finPlage + " h : le samedi doit être couvert par votre planning."];
    else C.plage = ["ok", "Plage du lundi au vendredi de " + x.debutPlage + " h à " + x.finPlage + " h. Une panne signalée le vendredi soir est traitée le lundi."];

    if (x.plage === "continu") C.feries = ["info", "Sans objet en 24 heures sur 24 : les jours fériés comptent comme les autres."];
    else if (x.feries === "exclus") C.feries = ["ok", "Les 11 fêtes légales de l'article L3133-1 du code du travail sont hors décompte. Écrivez-le dans la clause."];
    else C.feries = ["warn", "Jours fériés comptés : une panne la veille du 1er mai ou de Noël doit être couverte. Prévoyez l'équipe ou excluez-les."];

    if (gtiMin > gtrMin) C.gtiGtr = ["bad", "La GTI (" + fmtQte(x.gtiHeures) + " h) dépasse la GTR (" + fmtQte(x.gtrHeures) + " h) : on ne peut pas réparer avant d'être arrivé."];
    else if (gtiMin === 0 || gtrMin === 0) C.gtiGtr = ["warn", "Un délai à zéro rend toute intervention en retard dès l'appel. Indiquez un délai réel."];
    else C.gtiGtr = ["ok", "GTI de " + fmtQte(x.gtiHeures) + " h et GTR de " + fmtQte(x.gtrHeures) + " h : cohérent."];

    if (x.plafondPct <= 0) C.plafond = ["bad", "Aucun plafond : une seule panne mal placée peut coûter plus que la marge du contrat. Proposez un plafond mensuel et annuel."];
    else if (x.plafondPct > 50) C.plafond = ["warn", "Plafond de " + fmtQte(x.plafondPct) + " % de la redevance mensuelle : élevé pour un contrat de maintenance. Comparez avec votre marge."];
    else C.plafond = ["ok", "Plafond de " + fmtQte(x.plafondPct) + " % de la redevance mensuelle, soit " + fmtEur(round2(x.redevance * x.plafondPct / 100)) + " par mois."];

    if (x.calcul === "entamee") C.calcul = ["warn", "Toute heure entamée est due : une minute de retard coûte une heure entière. Le prorata est plus juste."];
    else C.calcul = ["ok", "Retard calculé à la minute."];

    if (suspMin > 0) C.suspension = ["info", fmtDuree(suspMin) + " de suspension ajoutées aux deux échéances. Gardez la preuve (courriel, appel, bon d'intervention)."];
    else C.suspension = ["info", "Aucune suspension saisie. Prévoyez dans la clause que le décompte s'arrête quand l'accès dépend du client."];

    if (!connu) C.plafondAtteint = ["info", "Heures réelles non saisies : pas de pénalité calculée."];
    else if (total === 0) C.plafondAtteint = ["ok", "Aucun retard sur cette panne."];
    else if (plafondMois !== null && total > plafondMois) C.plafondAtteint = ["warn", "Pénalités de " + fmtEur(total) + " ramenées au plafond disponible de " + fmtEur(plafondMois) + " (" + fmtEur(round2(total - plafondMois)) + " au-dessus)."];
    else C.plafondAtteint = ["ok", "Pénalités de " + fmtEur(total) + ", sous le plafond."];

    if (!arriveeOk && !finOk) C.clauseClient = ["info", "Saisissez les heures réelles pour comparer avec la clause du client."];
    else if (retenuC > retenu && partAnC !== null && partAnC >= 10) C.clauseClient = ["warn", "Avec la clause du client, la même panne coûterait " + fmtEur(retenuC) + ", soit " + fmtPct(partAnC) + " de la redevance annuelle."];
    else if (retenuC > retenu) C.clauseClient = ["info", "La clause du client coûterait " + fmtEur(retenuC) + " sur cette panne, contre " + fmtEur(retenu) + " avec la vôtre."];
    else C.clauseClient = ["ok", "La clause du client ne coûte pas plus que la vôtre sur cette panne."];

    var controles = POINTS.map(function (p) { return { id: p.id, label: p.label, statut: C[p.id][0], texte: C[p.id][1] }; });
    var nBad = controles.filter(function (c) { return c.statut === "bad"; }).length;
    var nWarn = controles.filter(function (c) { return c.statut === "warn"; }).length;
    var niveau = nBad > 0 ? "À renégocier" : nWarn > 0 ? "À cadrer" : "Équilibré";
    var verdict = nBad > 0
      ? "Clause à renégocier avant de signer : " + pluriel(nBad, "point bloquant", "points bloquants") + (nWarn > 0 ? ", " + pluriel(nWarn, "point") + " à revoir." : ".")
      : nWarn > 0 ? "Clause signable après ajustements : " + pluriel(nWarn, "point") + " à revoir." : "Clause équilibrée : rien de bloquant.";
    var verdictClass = nBad > 0 ? "bad" : nWarn > 0 ? "warn" : "ok";

    var plafondTxt = x.plafondPct > 0
      ? "Les pénalités d'un mois civil sont plafonnées à " + fmtQte(x.plafondPct) + " % de la redevance mensuelle HT, soit " + fmtEur(round2(x.redevance * x.plafondPct / 100)) + " HT."
      : "Les pénalités d'un mois civil sont plafonnées à [plafond à définir] % de la redevance mensuelle HT.";
    var clause = "Article [n]. Délais d'intervention et de rétablissement.\n" +
      "1. Les délais ci-dessous s'entendent " + horaireTexte(x) + ". Ils courent à compter de la réception de l'appel par le canal prévu au contrat (téléphone d'astreinte, courriel ou portail), horodatée par le prestataire.\n" +
      "2. Délai d'intervention garanti (GTI) : " + pluriel(x.gtiHeures, "heure") + (x.plage === "continu" ? "" : " ouvrée" + (x.gtiHeures >= 2 ? "s" : "")) + ", arrivée d'un technicien sur site ou prise en main à distance.\n" +
      "3. Délai de rétablissement garanti (GTR) : " + pluriel(x.gtrHeures, "heure") + (x.plage === "continu" ? "" : " ouvrée" + (x.gtrHeures >= 2 ? "s" : "")) + ", remise en service de l'équipement, au besoin par une solution provisoire. Le délai est prolongé du temps d'approvisionnement d'une pièce non prévue au stock convenu, signalé par écrit avec une date estimée.\n" +
      "4. Le décompte est suspendu tant que l'accès à l'équipement n'est pas possible du fait du client (site fermé, interlocuteur absent, consignation non faite), à compter de l'information écrite du client.\n" +
      "5. En cas de dépassement, le client peut demander une pénalité de " + fmtEur(x.penaliteGti) + " HT par heure de retard sur la GTI et de " + fmtEur(x.penaliteGtr) + " HT par heure de retard sur la GTR, " + (x.calcul === "prorata" ? "calculée au prorata des minutes" : "toute heure entamée étant due") + ". " + plafondTxt + "\n" +
      "6. Ces pénalités sont forfaitaires et libératoires pour les retards d'intervention et de rétablissement, sauf faute lourde ou dolosive. Elles donnent lieu à un avoir sur demande écrite du client, accompagnée du relevé des horaires, dans les 30 jours suivant la fin du mois concerné.\n" +
      "7. Les pannes dues à une mauvaise utilisation, à une intervention d'un tiers ou à un cas de force majeure n'ouvrent pas droit à pénalité.";

    var actions = [];
    if (C.horodatage[0] === "bad") actions.push("Corrigez les dates et heures saisies avant de vous servir du résultat.");
    if (C.plage[0] === "warn") actions.push("Chiffrez l'astreinte à part (option 24 heures sur 24) au lieu de la fondre dans la redevance.");
    if (C.plage[0] === "bad") actions.push("Corrigez la plage de service : la fin doit être après le début.");
    if (C.feries[0] === "warn") actions.push("Excluez les jours fériés du décompte, ou prévoyez qui intervient ces jours-là.");
    if (C.gtiGtr[0] !== "ok") actions.push("Reprenez les délais : une GTI réaliste, plus courte que la GTR, et jamais à zéro.");
    if (C.plafond[0] !== "ok") actions.push("Proposez un plafond mensuel en pourcentage de la redevance, et un plafond annuel.");
    if (C.calcul[0] === "warn") actions.push("Demandez un calcul au prorata des minutes plutôt qu'à l'heure entamée.");
    actions.push("Écrivez dans le devis la plage, les jours fériés, le point de départ du décompte et la suspension quand l'accès dépend du client.");
    actions.push("Gardez l'heure de chaque appel, d'arrivée et de remise en service sur le bon d'intervention signé : c'est votre preuve.");
    if (C.clauseClient[0] === "warn") actions.push("Envoyez au client la comparaison chiffrée de la même panne avec sa clause et avec la vôtre.");

    var exemple = "";
    if (connu && appel !== null) {
      exemple = "\n\nPour donner un ordre d'idée : une panne signalée le " + fmtDateHeure(appel) + (fin !== null && finOk ? ", remise en service le " + fmtDateHeure(fin) : "") + ", donnerait " + fmtEur(retenuC) + " HT de pénalités avec la rédaction actuelle, comptée 24 heures sur 24" + (partAnC !== null ? " (" + fmtPct(partAnC) + " de la redevance annuelle)" : "") + ", contre " + fmtEur(retenu) + " HT avec la nôtre.";
    }
    var message = "Objet : délais d'intervention dans le contrat de maintenance\n\nBonjour,\n\nMerci pour le projet de contrat. Nous sommes d'accord pour nous engager sur des délais garantis, avec des pénalités. Voici la rédaction que nous proposons :\n\n" +
      "- GTI de " + pluriel(x.gtiHeures, "heure") + " et GTR de " + pluriel(x.gtrHeures, "heure") + ", " + horaireTexte(x) + " ;\n" +
      "- décompte suspendu quand l'accès au site dépend de vous ;\n" +
      "- pénalités de " + fmtEur(x.penaliteGti) + " et " + fmtEur(x.penaliteGtr) + " HT par heure de retard" + (x.plafondPct > 0 ? ", dans la limite de " + fmtQte(x.plafondPct) + " % de la redevance du mois" : "") + ".\n\n" +
      "Si vous avez besoin d'une intervention la nuit et le week-end, nous pouvons chiffrer une option astreinte à part." + exemple + "\n\nJe vous joins la clause proposée. On peut en parler cette semaine si vous voulez.\n\nBien cordialement,\n[Nom]\n[Société]";

    var recap = "Contrat de maintenance, délais garantis (hypothèses saisies)\n" +
      "Appel : " + (appel === null ? "à indiquer" : fmtDateHeure(appel)) + "\n" +
      "Plage : " + LABEL_SETS.plage[x.plage] + (x.plage === "continu" ? "" : ", " + x.debutPlage + " h à " + x.finPlage + " h, jours fériés " + (x.feries === "exclus" ? "exclus" : "comptés")) + "\n" +
      "GTI " + fmtQte(x.gtiHeures) + " h : limite " + (echGti === null ? "non calculée" : fmtDateHeure(echGti)) + ", retard " + (retardGti === null ? "non saisi" : fmtDuree(retardGti)) + ", pénalité " + fmtEur(penGti) + "\n" +
      "GTR " + fmtQte(x.gtrHeures) + " h : limite " + (echGtr === null ? "non calculée" : fmtDateHeure(echGtr)) + ", retard " + (retardGtr === null ? "non saisi" : fmtDuree(retardGtr)) + ", pénalité " + fmtEur(penGtr) + "\n" +
      "Total avant plafond " + fmtEur(total) + " · plafond disponible " + (plafondMois === null ? "aucun" : fmtEur(plafondMois)) + " · retenu " + fmtEur(retenu) + (part === null ? "" : " (" + fmtPct(part) + " de la redevance mensuelle)") + "\n" +
      "Clause du client en 24 h sur 24 : " + fmtEur(retenuC) + (partAnC === null ? "" : " (" + fmtPct(partAnC) + " de la redevance annuelle)") + "\n" +
      "Niveau : " + niveau;

    return {
      x: x, plageOk: plageOk, appel: appel, arrivee: arrivee, fin: fin,
      echGti: echGti, echGtr: echGtr, retardGti: retardGti, retardGtr: retardGtr, penGti: penGti, penGtr: penGtr,
      total: total, plafondMois: plafondMois, retenu: retenu, part: part,
      echGtiC: echGtiC, echGtrC: echGtrC, retardGtiC: retardGtiC, retardGtrC: retardGtrC, penGtiC: penGtiC, penGtrC: penGtrC,
      totalC: totalC, plafondC: plafondC, retenuC: retenuC, partAnC: partAnC,
      controles: controles, nBad: nBad, nWarn: nWarn, niveau: niveau, verdict: verdict, verdictClass: verdictClass,
      clause: clause, actions: actions, message: message, recap: recap
    };
  }

export {
  SLUG,
  STATUT_LABELS,
  POINTS,
  LABEL_SETS,
  NUM_IDS,
  NUM_BOUNDS,
  DATE_IDS,
  TIME_IDS,
  DEFAULTS,
  computeSla,
  normalize,
  ajouterTemps,
  tempsEntre,
  penalite,
  paques,
  feriesAnnee,
  estFerie,
  jourSemaine,
  jourTravaille,
  parseDay,
  parseTime,
  stamp,
  fmtDateHeure,
  fmtDuree,
  fmtNum,
  fmtQte,
  fmtEur,
  fmtPct,
  dec,
  pluriel,
  round2,
  clampNum,
};
