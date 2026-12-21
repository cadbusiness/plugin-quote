/* eslint-disable */
// @ts-nocheck

  var SLUG = "verificateur-chronologie-devis-prime-cee";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "dates", label: "Dates saisies" },
    { id: "anteriorite", label: "Antériorité de la contribution" },
    { id: "tolerance", label: "Type de client" },
    { id: "forme", label: "Forme de la preuve" },
    { id: "partenariat", label: "Contrat de partenariat" },
    { id: "signataire", label: "Signataire identifié" },
    { id: "equipement", label: "Équipement et exclusions" },
    { id: "qualification", label: "Qualification" },
    { id: "depot", label: "Délai de dépôt" },
    { id: "prime", label: "Montant de la prime" }
  ];
  var LABEL_SETS = {
    typeBeneficiaire: { morale: "Entreprise, collectivité ou association (personne morale)", physique: "Particulier ou syndicat de copropriétaires" },
    preuve: { mention: "Mention dans le corps du devis signé (point 3.1)", engagement: "Engagement écrit du demandeur envoyé au client (point 3.2)", contrat: "Contrat entre le demandeur et le client (point 3.3)", partenaire: "Engagement écrit du partenaire (point 3.4)" },
    formeMention: { corps: "Tapée dans le corps du devis", tampon: "Tampon ou autocollant, daté et signé à côté par le client", tamponNonSigne: "Tampon ou autocollant sans date ni signature à côté", annexe: "Page à part ou conditions générales" },
    signataire: { oui: "Nom, prénom et fonction du signataire écrits", non: "Paraphe ou tampon seulement" },
    age: { plus2: "En place depuis plus de deux ans", moins2: "En place depuis moins de deux ans", inconnu: "Je ne sais pas", sansObjet: "Sans objet : la fiche vise aussi du neuf" },
    ie2: { non: "Non", oui: "Oui", inconnu: "Je ne sais pas" },
    qualification: { nonRequise: "Non exigée par la fiche", oui: "Exigée et valide à la date d'engagement", non: "Exigée mais expirée ou absente" },
    app1: { pompage: "Pompage", ventilation: "Ventilation", compAir: "Compresseur d'air", compFrigo: "Compresseur frigorifique", autres: "Autres applications", aucune: "Aucune" },
    app2: { pompage: "Pompage", ventilation: "Ventilation", compAir: "Compresseur d'air", compFrigo: "Compresseur frigorifique", autres: "Autres applications", aucune: "Aucune" },
    app3: { pompage: "Pompage", ventilation: "Ventilation", compAir: "Compresseur d'air", compFrigo: "Compresseur frigorifique", autres: "Autres applications", aucune: "Aucune" }
  };
  var COEF = { pompage: 12400, ventilation: 12200, compAir: 11900, compFrigo: 7100, autres: 5500, aucune: 0 };
  var PMAX_KW = 3000;
  var TOLERANCE_JOURS = 14;
  var DATE_IDS = ["datePartenariat", "dateFinPartenariat", "datePreuve", "dateEngagement", "dateDebutTravaux", "dateAchevement", "dateDepot"];
  var NUM_BOUNDS = {
    nb1: [0, 100, 3], kw1: [0, 5000, 45], nb2: [0, 100, 2], kw2: [0, 5000, 30], nb3: [0, 100, 0], kw3: [0, 5000, 0],
    prixMWh: [0, 100, 6], montantHT: [0, 100000000, 28000]
  };
  var NUM_IDS = Object.keys(NUM_BOUNDS);
  var DEFAULTS = {
    typeBeneficiaire: "morale", preuve: "mention", formeMention: "corps", signataire: "oui",
    datePartenariat: "2027-01-11", dateFinPartenariat: "2027-12-31", datePreuve: "2027-02-03", dateEngagement: "2027-02-03",
    dateDebutTravaux: "2027-03-01", dateAchevement: "2027-03-12", dateDepot: "2027-04-30",
    age: "plus2", ie2: "non", qualification: "nonRequise", app1: "pompage", app2: "ventilation", app3: "aucune"
  };
  NUM_IDS.forEach(function (k) { if (!(k in DEFAULTS)) DEFAULTS[k] = String(NUM_BOUNDS[k][2]); });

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
  function fmtQte(n) { var s = String(round2(n)); return s.replace(".", ","); }
  function pluriel(n, mot) { return fmtQte(n) + " " + mot + (Math.abs(n) >= 2 ? "s" : ""); }
  function clampNum(v, k) {
    var b = NUM_BOUNDS[k];
    var n = Number(String(v === undefined || v === null ? "" : v).replace(/\s/g, "").replace(",", "."));
    if (!isFinite(n)) n = 0;
    if (n < b[0]) n = b[0];
    if (n > b[1]) n = b[1];
    return n;
  }
  function parseDay(s) {
    if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
    var y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10);
    var t = new Date(Date.UTC(y, m - 1, d));
    if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return null;
    return s;
  }
  function dayNum(s) { return Math.round(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 86400000); }
  function fromNum(n) { var t = new Date(n * 86400000); var p = function (x) { return (x < 10 ? "0" : "") + x; }; return t.getUTCFullYear() + "-" + p(t.getUTCMonth() + 1) + "-" + p(t.getUTCDate()); }
  function addDays(s, n) { return fromNum(dayNum(s) + n); }
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  function fmtDate(s) {
    var t = new Date(dayNum(s) * 86400000);
    var d = t.getUTCDate();
    return JOURS[t.getUTCDay()] + " " + (d === 1 ? "1er" : d) + " " + MOIS[t.getUTCMonth()] + " " + t.getUTCFullYear();
  }
  function anniversaire(s) {
    var y = +s.slice(0, 4) + 1, m = s.slice(5, 7), d = s.slice(8, 10);
    var c = y + "-" + m + "-" + d;
    return parseDay(c) ? c : y + "-03-01";
  }
  function limiteDepot(achevement) { return addDays(anniversaire(achevement), -1); }

  function normalize(o) {
    var x = {};
    Object.keys(LABEL_SETS).forEach(function (k) { x[k] = Object.prototype.hasOwnProperty.call(LABEL_SETS[k], o[k]) ? o[k] : DEFAULTS[k]; });
    DATE_IDS.forEach(function (k) { x[k] = parseDay(o[k]); });
    NUM_IDS.forEach(function (k) { x[k] = clampNum(o[k], k); });
    ["nb1", "nb2", "nb3"].forEach(function (k) { x[k] = Math.floor(x[k]); });
    return x;
  }
  function lignesDe(x) {
    var out = [];
    [1, 2, 3].forEach(function (i) {
      var app = x["app" + i], nb = x["nb" + i], kw = x["kw" + i];
      if (app === "aucune" || nb <= 0 || kw <= 0) return;
      var total = round2(nb * kw);
      out.push({ i: i, app: app, label: LABEL_SETS["app" + i][app], nb: nb, kw: kw, kwTotal: total, coef: COEF[app], cumac: Math.round(COEF[app] * nb * kw), horsFiche: kw > PMAX_KW });
    });
    return out;
  }
  function cmp(a, b) { return dayNum(a) - dayNum(b); }

  function computeCee(o) {
    var x = normalize(o);
    var morale = x.typeBeneficiaire === "morale";
    var lignes = lignesDe(x);
    var cumac = lignes.reduce(function (s, l) { return s + l.cumac; }, 0);
    var prime = round2(cumac / 1000 * x.prixMWh);
    var reste = round2(x.montantHT - prime);
    var part = x.montantHT > 0 ? prime / x.montantHT * 100 : null;
    var horsFiche = lignes.some(function (l) { return l.horsFiche; });
    var E = x.dateEngagement, P = x.datePreuve, D = x.dateDebutTravaux, A = x.dateAchevement;
    var limite14 = E ? addDays(E, TOLERANCE_JOURS) : null;
    var depotMax = A ? limiteDepot(A) : null;
    var controles = [];
    function add(id, statut, texte) { var p = POINTS.filter(function (q) { return q.id === id; })[0]; controles.push({ id: id, label: p.label, statut: statut, texte: texte }); }

    // 1. dates
    var manquantes = [];
    if (!E) manquantes.push("premier document signé");
    if (!P) manquantes.push("preuve de la contribution");
    if (!A) manquantes.push("facture");
    var ordreOk = true, ordreTxt = [];
    if (E && A && cmp(E, A) > 0) { ordreOk = false; ordreTxt.push("la date d'engagement est après la facture, le dossier est incohérent"); }
    if (E && D && cmp(D, E) < 0) { ordreOk = false; ordreTxt.push("les travaux commencent avant la date d'engagement"); }
    if (D && A && cmp(A, D) < 0) { ordreOk = false; ordreTxt.push("la facture est datée avant le début des travaux"); }
    if (manquantes.length) add("dates", "bad", "Date manquante ou invalide : " + manquantes.join(", ") + ".");
    else if (!ordreOk) add("dates", "bad", "Ordre des dates à corriger : " + ordreTxt.join(" ; ") + ".");
    else if (!D) add("dates", "warn", "Début des travaux non saisi : il sert à vérifier que la contribution est écrite avant les travaux.");
    else add("dates", "ok", "Engagement le " + fmtDate(E) + ", travaux à partir du " + fmtDate(D) + ", facture le " + fmtDate(A) + ".");

    // 2. antériorité
    var ant;
    if (!E || !P) ant = { s: "bad", t: "Impossible de vérifier l'antériorité sans la date d'engagement et la date de la preuve." };
    else if (x.preuve === "mention") {
      if (cmp(P, E) === 0) ant = { s: "ok", t: "Le devis qui porte la mention est le premier document signé : la contribution est écrite au plus tard à la date d'engagement." };
      else if (cmp(P, E) > 0) ant = { s: "bad", t: "Un document signé le " + fmtDate(E) + " engage le client avant le devis portant la mention (" + fmtDate(P) + ") : la contribution n'est pas antérieure, la prime est perdue pour cette opération." };
      else ant = { s: "warn", t: "Le devis avec mention est daté avant le premier document signé : si c'est lui qui a été signé en premier, la date d'engagement est la sienne. Vérifiez les deux dates." };
    } else {
      var d = dayNum(P) - dayNum(E);
      var strict = x.preuve === "engagement" || x.preuve === "contrat";
      if (morale) {
        if (d < 0) ant = { s: "ok", t: "La preuve (" + fmtDate(P) + ") précède la date d'engagement (" + fmtDate(E) + ")." };
        else if (d === 0) ant = strict ? { s: "warn", t: "Même jour que l'engagement : pour une personne morale, l'engagement ou le contrat doit précéder la signature. Gardez l'horodatage qui prouve l'ordre." } : { s: "ok", t: "Engagement du partenaire daté le jour de l'engagement : c'est la limite admise pour une personne morale." };
        else ant = { s: "bad", t: "La preuve arrive " + pluriel(d, "jour") + " après la date d'engagement. Pour une personne morale, il n'y a pas de tolérance : la prime est perdue pour cette opération." };
      } else {
        var avantTravaux = !D || cmp(P, D) < 0;
        if (d <= 0 && avantTravaux) ant = { s: "ok", t: "La preuve est datée au plus tard le jour de l'engagement." };
        else if (d > 0 && d <= TOLERANCE_JOURS && avantTravaux) ant = { s: "warn", t: "La preuve arrive " + pluriel(d, "jour") + " après l'engagement : admis pour un particulier ou une copropriété jusqu'au " + fmtDate(limite14) + ", et avant le début des travaux. À ne pas reproduire avec une entreprise." };
        else if (!avantTravaux) ant = { s: "bad", t: "La preuve n'est pas antérieure au début des travaux : même pour un particulier, c'est trop tard." };
        else ant = { s: "bad", t: "La preuve arrive " + pluriel(d, "jour") + " après l'engagement, au-delà de la tolérance de quatorze jours (limite " + fmtDate(limite14) + ")." };
      }
    }
    add("anteriorite", ant.s, ant.t);

    // 3. tolérance
    if (morale) add("tolerance", "info", "Client personne morale : pas de tolérance de quatorze jours, la contribution doit être écrite au plus tard à la date d'engagement" + (x.preuve === "engagement" || x.preuve === "contrat" ? ", et même avant pour un engagement écrit ou un contrat du demandeur." : "."));
    else add("tolerance", "info", "Particulier ou copropriété : engagement écrit, contrat ou engagement du partenaire admis jusqu'à quatorze jours après la date d'engagement" + (limite14 ? " (" + fmtDate(limite14) + ")" : "") + ", et avant le début des travaux. Le cadre contribution normalisé s'applique.");

    // 4. forme
    if (x.preuve === "mention") {
      if (x.formeMention === "corps") add("forme", "ok", "Mention tapée dans le corps du devis : nature, valeur, base de calcul, raison sociale du demandeur et référence au dispositif.");
      else if (x.formeMention === "tampon") add("forme", "ok", "Tampon ou autocollant admis : le devis porte deux signatures et deux dates du client. Pour un autocollant, une phrase le relie au numéro du devis.");
      else if (x.formeMention === "tamponNonSigne") add("forme", "bad", "Tampon ou autocollant sans date ni signature du client à côté : la preuve n'est pas valable.");
      else add("forme", "bad", "Mention sur une page à part ou dans les conditions générales : le Conseil d'État a confirmé en 2019 des sanctions pour ce montage (n° 421090). Mettez-la dans le corps du devis.");
    } else if (x.preuve === "engagement") add("forme", "info", "Engagement écrit du demandeur : daté, signé, envoyé avec une preuve de dépôt postale ou un horodatage électronique fiable, archivé par le demandeur.");
    else if (x.preuve === "contrat") add("forme", "info", "Contrat demandeur-client : raison sociale et SIREN des deux parties, référence au dispositif, nature et valeur de la contribution, opérations visées, durée de cinq ans au plus pour une personne morale.");
    else add("forme", "info", "Engagement écrit du partenaire : opération, lieu, nature et valeur de la contribution, raisons sociales du demandeur et du partenaire, identité du client, horodatage fiable ou preuve de dépôt.");

    // 5. partenariat
    var besoinPart = x.preuve === "mention" || x.preuve === "partenaire";
    var DP = x.datePartenariat, DF = x.dateFinPartenariat;
    if (!besoinPart) add("partenariat", "info", "Preuve apportée directement par le demandeur : le contrat de partenariat n'est pas la pièce clé ici, mais vérifiez qui contracte les travaux.");
    else if (!DP) add("partenariat", "bad", "Aucun contrat de partenariat saisi : l'entreprise qui signe les travaux sans être le demandeur doit être liée à lui, ou à son mandataire, par un contrat de partenariat signé avant.");
    else if (!P) add("partenariat", "warn", "Date de la preuve manquante : impossible de vérifier que le partenariat est antérieur.");
    else if (cmp(DP, P) > 0) add("partenariat", "bad", "Le partenariat (" + fmtDate(DP) + ") est signé après la preuve de la contribution (" + fmtDate(P) + ").");
    else if (cmp(DP, P) === 0) add("partenariat", "warn", "Partenariat signé le même jour que la preuve : il doit être daté et signé avant. Gardez de quoi prouver l'ordre.");
    else if (DF && E && cmp(DF, E) < 0) add("partenariat", "bad", "Le partenariat a pris fin le " + fmtDate(DF) + ", avant la date d'engagement : l'opération n'est pas couverte.");
    else if (!DF) add("partenariat", "warn", "Date de fin du partenariat non saisie : vérifiez qu'il couvre la date d'engagement.");
    else add("partenariat", "ok", "Partenariat signé le " + fmtDate(DP) + ", valable jusqu'au " + fmtDate(DF) + ".");

    // 6. signataire
    if (!morale) add("signataire", "info", "Pour une personne morale, chaque pièce signée porte les nom, prénom et qualité du signataire. Ici le client est un particulier ou une copropriété.");
    else if (x.signataire === "oui") add("signataire", "ok", "Nom, prénom et fonction du signataire écrits, comme l'exige l'annexe 5 pour une personne morale.");
    else add("signataire", "bad", "Pièce signée au nom d'une personne morale sans nom, prénom et qualité du signataire : à faire compléter.");

    // 7. équipement
    if (x.age === "moins2") add("equipement", "bad", "Équipement ou local en place depuis moins de deux ans à la date d'engagement : il ne compte pas comme existant.");
    else if (x.ie2 === "oui") add("equipement", "bad", "Moteur IE2 acheté pendant la période d'exclusion de la fiche IND-UT-102 : l'opération est exclue.");
    else if (x.age === "inconnu" || x.ie2 === "inconnu") add("equipement", "warn", "Âge de l'équipement ou classe du moteur inconnus : relevez la plaque et la date d'achat à la visite.");
    else add("equipement", "ok", x.age === "sansObjet" ? "La fiche vise aussi du neuf ; pas d'exclusion IE2 déclarée." : "Équipement en place depuis plus de deux ans ; pas d'exclusion IE2 déclarée.");

    // 8. qualification
    if (x.qualification === "non") add("qualification", "bad", "Qualification exigée mais expirée ou absente à la date d'engagement.");
    else if (x.qualification === "oui") add("qualification", "ok", "Qualification valide à la date d'engagement.");
    else add("qualification", "info", "La fiche n'exige pas de qualification ; elle impose une mise en place par un professionnel (SIRET sur la facture).");

    // 9. dépôt
    if (!A) add("depot", "warn", "Date de facture manquante : impossible de calculer le délai de dépôt.");
    else if (!x.dateDepot) add("depot", "info", "Dépôt à faire au plus tard le " + fmtDate(depotMax) + " (moins de douze mois après la facture).");
    else if (cmp(x.dateDepot, A) < 0) add("depot", "warn", "Dépôt prévu avant la facture : la demande se dépose après l'achèvement.");
    else if (cmp(x.dateDepot, depotMax) > 0) add("depot", "bad", "Dépôt prévu le " + fmtDate(x.dateDepot) + ", après le " + fmtDate(depotMax) + " : hors délai.");
    else if (dayNum(depotMax) - dayNum(x.dateDepot) < 30) add("depot", "warn", "Dépôt prévu moins de trente jours avant la limite du " + fmtDate(depotMax) + " : aucune marge si une pièce manque.");
    else add("depot", "ok", "Dépôt prévu le " + fmtDate(x.dateDepot) + ", avant la limite du " + fmtDate(depotMax) + ".");

    // 10. prime
    if (horsFiche) add("prime", "bad", "Un moteur dépasse 3 MW : la fiche IND-UT-102 ne s'applique pas à cette ligne.");
    else if (cumac <= 0) add("prime", "warn", "Aucun moteur saisi : pas de montant de certificats.");
    else if (x.prixMWh <= 0) add("prime", "warn", "Prix par MWh cumac nul : demandez le barème au demandeur ou à son mandataire.");
    else if (x.montantHT <= 0) add("prime", "warn", "Montant du devis nul : impossible de calculer le reste à charge.");
    else if (prime > x.montantHT) add("prime", "warn", "La prime dépasse le montant du devis : vérifiez les puissances et le prix par MWh cumac.");
    else add("prime", "ok", "Prime de " + fmtEur(prime) + " pour " + fmtInt(cumac) + " kWh cumac, soit " + fmtPct(part) + " du devis HT.");

    var nBad = controles.filter(function (c) { return c.statut === "bad"; }).length;
    var nWarn = controles.filter(function (c) { return c.statut === "warn"; }).length;
    var niveau = nBad ? "Prime en danger" : nWarn ? "À cadrer" : "Solide";
    var verdictClass = nBad ? "bad" : nWarn ? "warn" : "ok";
    var verdict = nBad ? "Prime en danger avec ces dates : " + pluriel(nBad, "point") + " bloquant" + (nBad >= 2 ? "s" : "") + "." : nWarn ? "Dossier tenable après ajustements : " + pluriel(nWarn, "point") + " à revoir." : "Chronologie conforme avec ces hypothèses.";

    var preuveLimite = !E ? null : morale ? E : (x.preuve === "mention" ? E : limite14);

    var C = function (id) { return controles.filter(function (c) { return c.id === id; })[0]; };
    var actions = [];
    actions.push("Écrire dans le courriel d'envoi du devis qu'aucun bon de commande ne doit être émis avant la signature du devis portant la mention.");
    if (C("anteriorite").statut === "bad") actions.push("Ne pas déduire la prime : l'opération ne peut plus être valorisée avec ces dates. Prévenir le client et le mandataire avant les travaux.");
    if (C("forme").statut === "bad") actions.push("Refaire signer un devis où la mention est tapée dans le corps du document, ou un tampon daté et signé à côté par le client.");
    if (C("partenariat").statut !== "ok" && C("partenariat").statut !== "info") actions.push("Vérifier avec le mandataire la date de signature et la date de fin du contrat de partenariat.");
    if (C("signataire").statut === "bad") actions.push("Faire compléter le nom, le prénom et la fonction du signataire sur le devis.");
    if (C("equipement").statut !== "ok") actions.push("Relever à la visite la plaque des moteurs (puissance, classe) et leur date de mise en place, photos à l'appui.");
    actions.push("Écrire la base de calcul dans la mention (" + dec(x.prixMWh, 2) + " € par MWh cumac, puissance de la plaque) pour que la prime se recalcule sans discussion.");
    actions.push("Prévoir dans le devis qui paie la différence si la prime est refusée pour un fait imputable au client.");
    if (A) actions.push("Envoyer le dossier complet au mandataire dans le mois qui suit la facture ; limite de dépôt : " + fmtDate(depotMax) + ".");
    actions.push("Noter dans le dossier client les dates clés, les plaques relevées et la version de la fiche.");

    var appsTxt = lignes.map(function (l) { return l.nb + " × " + fmtQte(l.kw) + " kW " + l.label.toLowerCase(); }).join(", ");
    var mention = "Prime CEE de " + fmtEur(prime) + " (" + dec(x.prixMWh, 2) + " € par MWh cumac, " + fmtInt(cumac) + " kWh cumac selon la fiche d'opération standardisée IND-UT-102" + (appsTxt ? " : " + appsTxt : "") + "), versée par [raison sociale du demandeur], qui est à l'origine de cette contribution dans le cadre du dispositif des certificats d'économies d'énergie. Le montant sera recalculé sur la même base si la puissance nominale relevée sur la plaque ou l'application des moteurs installés diffère.";

    var message = "Objet : devis variateurs de vitesse avec prime CEE\n\nBonjour,\n\nVous trouverez ci-joint notre devis de " + fmtEur(x.montantHT) + " HT. Il comprend, dans le corps du devis, la mention de la prime CEE de " + fmtEur(prime) + " versée par [raison sociale du demandeur].\n\nPour que la prime reste acquise, merci de ne pas émettre de bon de commande ni d'ordre de service avant d'avoir signé ce devis : le premier document signé fixe la date d'engagement, et la prime doit être écrite au plus tard ce jour-là.\n\nAu moment de signer, merci d'indiquer la date, vos nom, prénom et fonction.\n\nBien cordialement,";

    var recap = "Prime CEE, contrôle de chronologie\n" +
      "Client : " + LABEL_SETS.typeBeneficiaire[x.typeBeneficiaire] + "\n" +
      "Preuve : " + LABEL_SETS.preuve[x.preuve] + "\n" +
      "Date d'engagement : " + (E ? fmtDate(E) : "non saisie") + "\n" +
      "Preuve de la contribution : " + (P ? fmtDate(P) : "non saisie") + "\n" +
      "Facture : " + (A ? fmtDate(A) : "non saisie") + "\n" +
      "Montant de certificats : " + fmtInt(cumac) + " kWh cumac\n" +
      "Prime estimée : " + fmtEur(prime) + "\n" +
      "Reste à charge HT : " + fmtEur(reste) + "\n" +
      "Dépôt au plus tard : " + (depotMax ? fmtDate(depotMax) : "non calculé") + "\n" +
      "Niveau : " + niveau + "\n" + verdict;

    return { x: x, morale: morale, lignes: lignes, cumac: cumac, prime: prime, reste: reste, part: part, horsFiche: horsFiche, limite14: limite14, depotMax: depotMax, preuveLimite: preuveLimite, controles: controles, nBad: nBad, nWarn: nWarn, niveau: niveau, verdict: verdict, verdictClass: verdictClass, actions: actions, mention: mention, message: message, recap: recap };
  }

export {
  SLUG,
  STATUT_LABELS,
  POINTS,
  LABEL_SETS,
  COEF,
  PMAX_KW,
  TOLERANCE_JOURS,
  DATE_IDS,
  NUM_IDS,
  NUM_BOUNDS,
  DEFAULTS,
  computeCee,
  normalize,
  lignesDe,
  parseDay,
  dayNum,
  addDays,
  fmtDate,
  anniversaire,
  limiteDepot,
  fmtEur,
  fmtPct,
  fmtInt,
  fmtQte,
  dec,
  pluriel,
  round2,
  clampNum,
};
