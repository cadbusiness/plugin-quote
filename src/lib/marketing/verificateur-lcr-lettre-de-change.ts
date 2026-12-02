/* eslint-disable */
// @ts-nocheck
  var SLUG = "verificateur-lcr-lettre-de-change";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "accord", label: "Paiement par effet convenu par écrit" },
    { id: "delai", label: "Échéance et plafond légal (article L441-10)" },
    { id: "dates", label: "Cohérence des dates" },
    { id: "montant", label: "Montant de l'effet et facture" },
    { id: "titre", label: "Nature du titre (article L511-1)" },
    { id: "acceptation", label: "Acceptation (articles L511-15 à L511-19)" },
    { id: "aval", label: "Aval (article L511-21)" },
    { id: "escompte", label: "Escompte et trésorerie" },
    { id: "etat", label: "Paiement ou rejet" },
    { id: "recours", label: "Recours et prescription (article L511-78)" }
  ];
  var LABEL_SETS = {
    forme: {
      lcr_magnetique: "LCR dématérialisée (fichier envoyé à la banque, sans titre papier)",
      lcr_papier: "Lettre de change papier, ou LCR éditée sur papier et signée",
      electronique: "Lettre de change électronique (article L511-1-1)",
      bor: "Billet à ordre ou BOR émis par le client"
    },
    mentions: {
      completes: "Les mentions obligatoires sont toutes présentes",
      manque_echeance: "Il manque seulement l'échéance",
      manque_autre: "Il manque une autre mention (nom, somme, signature, date...)"
    },
    acceptation: {
      acceptee: "Acceptée par le client (mot « accepté » et signature)",
      non_acceptee: "Non acceptée",
      refusee: "Le client refuse d'accepter"
    },
    aval: {
      aucun: "Aucun aval",
      tiers: "Aval d'un tiers (dirigeant, société mère, banque)"
    },
    accord: {
      ecrit: "Paiement par effet écrit dans le devis et les conditions de vente, accepté",
      oral: "Convenu par e-mail ou à l'oral seulement",
      aucun: "Rien de convenu sur le mode de paiement"
    },
    delaiType: {
      net60: "60 jours après la date de facture",
      fdm45a: "45 jours fin de mois (45 jours, puis fin de mois)",
      fdm45b: "45 jours fin de mois (fin de mois, puis 45 jours)",
      net30: "Aucun délai convenu : 30 jours après la réception",
      periodique45: "Facture périodique : 45 jours après la date de facture",
      libre: "Autre délai convenu, en jours après la facture"
    },
    escompte: {
      non: "Encaissement à l'échéance",
      oui: "Remise à l'escompte à la date de calcul"
    },
    etat: {
      avenir: "Échéance pas encore passée",
      payee: "Payé à l'échéance",
      impayee: "Revenu impayé"
    },
    motif: {
      aucun: "Pas de rejet",
      m20: "20 · Provision insuffisante",
      m31: "31 · Pas d'ordre de payer",
      m32: "32 · Décision judiciaire (procédure collective)",
      m34: "34 · Opposition sur compte",
      m70: "70 · Tirage contesté",
      m71: "71 · Reçu à tort, déjà réglé",
      m73: "73 · Montant contesté",
      m74: "74 · Date d'échéance contestée",
      m75: "75 · Demande de prorogation",
      technique: "Rejet technique (coordonnées, compte clos, code acceptation...)"
    }
  };
  var DEFAULTS = {
    forme: "lcr_magnetique",
    mentions: "completes",
    acceptation: "non_acceptee",
    aval: "aucun",
    accord: "ecrit",
    delaiType: "fdm45b",
    escompte: "non",
    etat: "avenir",
    motif: "aucun",
    dateFacture: "2026-11-20",
    dateReception: "2026-11-19",
    dateEcheance: "2027-01-14",
    dateCalcul: "2026-12-02",
    delaiLibre: "30",
    montantDu: "30660",
    montantEffet: "30660",
    tauxEscompte: "6",
    commission: "15",
    tauxPenalites: "12"
  };
  var DATE_IDS = ["dateFacture", "dateReception", "dateEcheance", "dateCalcul"];
  var NUM_IDS = ["delaiLibre", "montantDu", "montantEffet", "tauxEscompte", "commission", "tauxPenalites"];
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var SEUIL_BDF = 1524;
  var INDEMNITE = 40;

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
  function pluriel(n, s, p) { return n + " " + (n > 1 ? (p || s + "s") : s); }
  function clampNum(v, min, max, dflt) {
    var n = dec(v);
    if (!isFinite(n)) return dflt;
    return Math.min(max, Math.max(min, n));
  }
  // Dates : nombre de jours depuis le 1er janvier 1970 (UTC), sans fuseau.
  function parseDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
    if (!m) return NaN;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (y < 1990 || y > 2100 || mo < 1 || mo > 12 || d < 1) return NaN;
    var t = Date.UTC(y, mo - 1, d);
    var back = new Date(t);
    if (back.getUTCDate() !== d) return NaN;
    return Math.round(t / 86400000);
  }
  function toParts(n) { var d = new Date(n * 86400000); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate() }; }
  function endOfMonth(n) { var p = toParts(n); return Math.round(Date.UTC(p.y, p.m + 1, 0) / 86400000); }
  function addYears(n, k) {
    var p = toParts(n);
    var last = new Date(Date.UTC(p.y + k, p.m + 1, 0)).getUTCDate();
    return Math.round(Date.UTC(p.y + k, p.m, Math.min(p.d, last)) / 86400000);
  }
  function fmtDate(n) {
    if (!isFinite(n)) return "date à saisir";
    var p = toParts(n);
    return (p.d === 1 ? "1er" : String(p.d)) + " " + MOIS[p.m] + " " + p.y;
  }
  function isoDate(n) {
    var p = toParts(n);
    return p.y + "-" + (p.m < 9 ? "0" : "") + (p.m + 1) + "-" + (p.d < 10 ? "0" : "") + p.d;
  }

  function normalize(raw) {
    var x = {};
    raw = raw || {};
    Object.keys(DEFAULTS).forEach(function (k) {
      var v = raw[k] === undefined || raw[k] === null ? DEFAULTS[k] : String(raw[k]);
      if (LABEL_SETS[k] && !Object.prototype.hasOwnProperty.call(LABEL_SETS[k], v)) v = DEFAULTS[k];
      x[k] = v;
    });
    if (x.etat !== "impayee") x.motif = "aucun";
    x.F = parseDate(x.dateFacture);
    x.R = parseDate(x.dateReception);
    x.E = parseDate(x.dateEcheance);
    x.C = parseDate(x.dateCalcul);
    x.J = Math.round(clampNum(x.delaiLibre, 0, 365, 0));
    x.D = clampNum(x.montantDu, 0, 1000000000, 0);
    x.M = clampNum(x.montantEffet, 0, 1000000000, 0);
    x.TE = clampNum(x.tauxEscompte, 0, 50, 0);
    x.CO = clampNum(x.commission, 0, 100000, 0);
    x.TP = clampNum(x.tauxPenalites, 0, 50, 0);
    return x;
  }

  function echeanceMax(x) {
    if (x.delaiType === "net30") return isFinite(x.R) ? x.R + 30 : NaN;
    if (!isFinite(x.F)) return NaN;
    if (x.delaiType === "net60") return x.F + 60;
    if (x.delaiType === "fdm45a") return endOfMonth(x.F + 45);
    if (x.delaiType === "fdm45b") return endOfMonth(x.F) + 45;
    if (x.delaiType === "periodique45") return x.F + 45;
    return x.F + Math.min(x.J, 60);
  }
  function plafondLegal(x) {
    // Plafond légal de la formule choisie ; pour « libre », 60 jours après la facture.
    if (x.delaiType === "libre") return isFinite(x.F) ? x.F + 60 : NaN;
    // Les deux méthodes du « 45 jours fin de mois » sont admises : le plafond est la plus tardive.
    if ((x.delaiType === "fdm45a" || x.delaiType === "fdm45b") && isFinite(x.F)) return Math.max(endOfMonth(x.F + 45), endOfMonth(x.F) + 45);
    return echeanceMax(x);
  }

  function computeLcr(raw) {
    var x = normalize(raw);
    var c = [];
    var add = function (id, statut, texte) {
      var p = POINTS.filter(function (q) { return q.id === id; })[0];
      c.push({ id: id, point: p.label, statut: statut, texte: texte });
    };
    var datesOk = isFinite(x.F) && isFinite(x.E) && (x.delaiType !== "net30" || isFinite(x.R));
    var max = echeanceMax(x);
    var plafond = plafondLegal(x);
    var ecart = isFinite(max) && isFinite(x.E) ? x.E - max : NaN;
    var depassePlafond = isFinite(plafond) && isFinite(x.E) && x.E > plafond;
    var joursFE = isFinite(x.F) && isFinite(x.E) ? x.E - x.F : NaN;
    var papier = x.forme === "lcr_papier" || x.forme === "electronique";
    var bor = x.forme === "bor";
    var magn = x.forme === "lcr_magnetique";
    var titreValide = (papier || bor) && x.mentions !== "manque_autre";
    var engageCambiaire = titreValide && (bor || x.acceptation === "acceptee");
    var avalUtile = titreValide && x.aval === "tiers" && (bor || x.acceptation === "acceptee");
    var actionDirecte = engageCambiaire || avalUtile;

    // 1. Accord
    if (x.accord === "ecrit") add("accord", "ok", "Le paiement par effet et l'échéance sont écrits dans le devis et vos conditions de vente, acceptés par le client. C'est ce qui rend l'échéance opposable.");
    else if (x.accord === "oral") add("accord", "warn", "Un accord par e-mail se prouve, un accord oral beaucoup moins. Écrivez le mode de paiement, le délai et la méthode de calcul dans le devis et les conditions de vente.");
    else add("accord", "bad", "Rien n'est convenu : sans accord, le délai légal est de 30 jours après la réception (article L441-10) et le client peut refuser un effet qu'il n'attendait pas. Écrivez-le avant d'émettre.");

    // 2. Délai
    var nomDelai = LABEL_SETS.delaiType[x.delaiType].toLowerCase();
    if (!datesOk || !isFinite(max)) add("delai", "warn", "Saisissez les dates de facture, d'échéance et, si aucun délai n'est convenu, de réception, pour comparer l'échéance au plafond.");
    else if (depassePlafond) add("delai", "bad", "L'échéance du " + fmtDate(x.E) + " dépasse le plafond légal du " + fmtDate(plafond) + " (" + pluriel(x.E - plafond, "jour") + " de trop). Le délai convenu ne peut dépasser 60 jours après la facture, ou 45 jours fin de mois s'il est écrit (article L441-10). Un dépassement expose le client à une amende administrative.");
    else if (ecart > 0) add("delai", "warn", "L'échéance du " + fmtDate(x.E) + " reste sous le plafond légal mais dépasse de " + pluriel(ecart, "jour") + " ce que donne la formule choisie (" + nomDelai + "), soit le " + fmtDate(max) + ". Le client peut la contester (motif 74).");
    else if (x.accord === "aucun" && x.delaiType !== "net30") add("delai", "warn", "Vous calculez avec un délai convenu alors que rien n'est écrit. Sans accord, comptez 30 jours après la réception.");
    else add("delai", "ok", "Échéance au " + fmtDate(x.E) + ", " + pluriel(joursFE, "jour") + " après la facture, dans la limite de la formule choisie (" + nomDelai + ", soit au plus tard le " + fmtDate(max) + ").");

    // 3. Dates
    if (!datesOk) add("dates", "warn", "Une date manque ou n'est pas valide.");
    else if (x.E < x.F) add("dates", "bad", "L'échéance est antérieure à la facture. L'effet sera rejeté ou contesté : corrigez la date.");
    else if (isFinite(x.R) && x.F < x.R - 31) add("dates", "warn", "La facture est datée plus d'un mois avant la réception : vérifiez la date de facture, c'est d'elle que part le délai.");
    else if (isFinite(x.C) && x.etat === "avenir" && x.C > x.E) add("dates", "warn", "L'échéance est passée à la date de calcul : mettez à jour l'état (payé ou impayé).");
    else if (isFinite(x.C) && x.etat !== "avenir" && x.C < x.E) add("dates", "warn", "Vous indiquez un paiement ou un rejet alors que l'échéance n'est pas atteinte à la date de calcul. Une banque ne rejette un effet qu'à partir de l'échéance, sauf anomalie technique.");
    else add("dates", "ok", "Facture du " + fmtDate(x.F) + ", échéance du " + fmtDate(x.E) + ".");

    // 4. Montant
    var ecartMontant = round2(x.M - x.D);
    if (!(x.M > 0) || !(x.D > 0)) add("montant", "warn", "Saisissez le montant dû et le montant de l'effet.");
    else if (ecartMontant > 0) add("montant", "bad", "L'effet dépasse de " + fmtEur(ecartMontant) + " ce que la facture laisse à payer. Le client peut le rejeter pour montant contesté (motif 73). Déduisez l'acompte et les avoirs.");
    else if (ecartMontant < 0) add("montant", "warn", "L'effet ne couvre pas tout : il reste " + fmtEur(-ecartMontant) + " à encaisser autrement. Vérifiez que c'est voulu (avoir, acompte, échéance suivante).");
    else add("montant", "ok", "L'effet couvre exactement le montant dû, " + fmtEur(x.M) + ".");

    // 5. Titre
    if (magn) add("titre", "warn", "Une LCR dématérialisée sans titre papier n'est pas une lettre de change : c'est un procédé de recouvrement, et la preuve suit le droit commun (Cass. com., 2 juin 2015, n° 14-13.775). Vous gardez votre créance, pas les règles propres à la lettre de change.");
    else if (x.mentions === "manque_autre") add("titre", "bad", "Il manque une mention obligatoire : le titre ne vaut pas comme " + (bor ? "billet à ordre (article L512-1)" : "lettre de change (article L511-1, II)") + ". Refaites-le, puis remettez-le.");
    else if (x.mentions === "manque_echeance") add("titre", "warn", "Sans échéance, le titre est payable à vue (article " + (bor ? "L512-1, II" : "L511-1, III") + ") : le client paie à la présentation, pas à la date convenue. Écrivez l'échéance.");
    else if (bor) add("titre", "ok", "Billet à ordre complet : le client, souscripteur, est tenu comme l'accepteur d'une lettre de change (article L512-6).");
    else add("titre", "ok", x.forme === "electronique" ? "Lettre de change électronique : possible depuis le 14 mars 2025 (article L511-1-1), selon une méthode fiable. Mentions complètes." : "Titre papier complet : les mentions de l'article L511-1 sont présentes.");

    // 6. Acceptation
    if (bor) add("acceptation", "info", "Pas d'acceptation pour un billet à ordre : c'est le client qui l'émet et s'engage en le signant.");
    else if (x.acceptation === "refusee") add("acceptation", "bad", "Le client refuse d'accepter. Pour une fourniture de marchandises entre commerçants, s'il a pu vérifier la marchandise et que vous avez rempli vos obligations, ce refus entraîne la déchéance du terme (article L511-15) : la somme devient exigible. Réglez d'abord la raison du refus.");
    else if (x.acceptation === "acceptee" && magn) add("acceptation", "warn", "Une LCR peut porter un code « acceptée », mais sans titre papier signé l'engagement propre à la lettre de change n'est pas acquis. Gardez l'écrit signé par le client s'il existe : c'est votre preuve.");
    else if (x.acceptation === "acceptee") add("acceptation", "ok", "Acceptée : le client s'oblige à payer à l'échéance (article L511-19) et ne peut plus vous opposer ce qui touche à vos seules relations une fois l'effet endossé à la banque (article L511-12).");
    else add("acceptation", "warn", "Non acceptée : la banque présente l'effet, mais le client n'a pris aucun engagement propre et peut le contester. Pour un montant important, demandez l'acceptation.");

    // 7. Aval
    if (avalUtile) add("aval", "ok", "L'avaliste est tenu de la même manière que celui qu'il garantit (article L511-21). Contre l'avaliste du souscripteur d'un billet à ordre, l'action se prescrit par trois ans (Cass. com., 12 juin 2024, n° 22-21.573). Indiquez pour qui l'aval est donné.");
    else if (x.aval === "tiers" && titreValide) add("aval", "warn", "Le client n'a pas accepté : un aval donné pour lui ne repose sur aucun engagement, et sans indication l'aval est réputé donné pour le tireur, c'est-à-dire pour vous (article L511-21). Faites accepter l'effet et écrivez « bon pour aval pour le compte de » suivi du nom du client.");
    else if (x.aval === "tiers") add("aval", "warn", "Un aval suppose un titre valable. Sur une LCR sans papier ou un titre incomplet, faites plutôt signer un acte de cautionnement séparé.");
    else add("aval", "info", "Pas d'aval. Utile si le client est récent ou si le montant est élevé.");

    // 8. Escompte
    var joursEsc = isFinite(x.C) && isFinite(x.E) ? Math.max(0, x.E - x.C) : 0;
    var interets = x.escompte === "oui" ? round2(x.M * x.TE / 100 * joursEsc / 360) : 0;
    var agios = x.escompte === "oui" ? round2(interets + x.CO) : 0;
    var net = x.escompte === "oui" ? round2(x.M - agios) : round2(x.M);
    if (x.escompte === "oui") add("escompte", "info", "Escompte sur " + pluriel(joursEsc, "jour") + " : intérêts estimés " + fmtEur(interets) + " et commission " + fmtEur(x.CO) + ", soit " + fmtEur(agios) + " d'agios et " + fmtEur(net) + " crédités. Si l'effet revient impayé, la banque vous débite. Taux et commission : hypothèses à remplacer par ceux de votre banque.");
    else add("escompte", "info", "Encaissement à l'échéance : " + fmtEur(x.M) + " attendus le " + fmtDate(x.E) + ".");

    // 9. État
    var retard = x.etat === "impayee" && isFinite(x.C) && isFinite(x.E) ? Math.max(0, x.C - x.E) : 0;
    var penalites = x.etat === "impayee" ? round2(x.M * x.TP / 100 * retard / 365) : 0;
    var declaration = x.M >= SEUIL_BDF ? "déclaration obligatoire à la Banque de France (seuil de 1 524 €)" : "déclaration recommandée seulement (sous 1 524 €)";
    var motifTxt = {
      m20: ["bad", "Provision insuffisante : incapacité de payer, " + declaration + "."],
      m31: ["warn", "Le client n'a pas répondu au relevé de sa banque. Appelez-le : c'est souvent un oubli, et la Banque de France exclut ce motif des incapacités de payer qui pèsent sur la cotation."],
      m32: ["bad", "Procédure collective : déclarez votre créance au mandataire dans le délai, le paiement direct n'est plus possible."],
      m34: ["bad", "Compte bloqué par une saisie : incapacité de payer, " + declaration + "."],
      m70: ["warn", "Tirage contesté : le client invoque un litige (livraison, conformité, facture). Traitez le litige, puis réémettez."],
      m71: ["warn", "Le client dit avoir déjà payé : rapprochez vos encaissements avant toute relance."],
      m73: ["warn", "Montant contesté : un avoir ou un acompte n'a peut-être pas été déduit. Corrigez et réémettez pour le bon montant."],
      m74: ["warn", "Échéance contestée : comparez la date à ce qui était écrit dans le devis."],
      m75: ["bad", "Le client demande un délai : c'est une incapacité de payer pour la Banque de France. Accordez un délai par écrit, ou relancez."],
      technique: ["warn", "Rejet technique : corrigez les coordonnées ou la référence et représentez l'effet."],
      aucun: ["warn", "Indiquez le motif porté sur l'avis de rejet : il dit quoi faire."]
    };
    if (x.etat === "payee") add("etat", "ok", "Payé à l'échéance : archivez l'avis de crédit avec la facture.");
    else if (x.etat === "avenir") add("etat", "info", "Échéance à venir. Vérifiez trois jours avant que l'effet est bien parti (fichier transmis, coordonnées du client à jour).");
    else {
      var mt = motifTxt[x.motif];
      add("etat", mt[0], mt[1] + (retard > 0 ? " Retard de " + pluriel(retard, "jour") + " : pénalités estimées " + fmtEur(penalites) + " au taux de vos conditions, plus l'indemnité forfaitaire de 40 €." : ""));
    }

    // 10. Recours
    var limite3 = isFinite(x.E) ? addYears(x.E, 3) : NaN;
    if (x.etat !== "impayee") add("recours", "info", actionDirecte ? "En cas d'impayé, vous aurez une action directe sur le titre contre " + (avalUtile && !engageCambiaire ? "l'avaliste" : engageCambiaire && avalUtile ? "le client et l'avaliste" : "le client") + ", jusqu'au " + fmtDate(limite3) + " (trois ans après l'échéance, article L511-78)." : "En cas d'impayé, pas d'action propre au titre : relance, mise en demeure, puis injonction de payer sur la facture (article 1405 du code de procédure civile).");
    else if (actionDirecte) add("recours", "info", "Action sur le titre contre " + (avalUtile && !engageCambiaire ? "l'avaliste" : engageCambiaire && avalUtile ? "le client et l'avaliste" : "le client") + " jusqu'au " + fmtDate(limite3) + " (article L511-78). L'injonction de payer est ouverte à l'engagement résultant de l'acceptation, du billet à ordre ou de l'aval (article 1405 du code de procédure civile). Gardez le titre original.");
    else add("recours", "info", "Pas d'action propre au titre : votre droit repose sur la facture et le devis accepté. Relance, mise en demeure, puis injonction de payer (article 1405 du code de procédure civile). Prescription de droit commun entre commerçants : cinq ans (article L110-4 du code de commerce).");

    var nbOk = 0, nbWarn = 0, nbBad = 0, nbInfo = 0;
    c.forEach(function (p) { if (p.statut === "ok") nbOk++; else if (p.statut === "warn") nbWarn++; else if (p.statut === "bad") nbBad++; else nbInfo++; });
    var etat = nbBad > 0 ? "bad" : nbWarn > 0 ? "warn" : "ok";
    var verdict = nbBad > 0 ? "À corriger avant d'aller plus loin : " + pluriel(nbBad, "point bloquant", "points bloquants") + (nbWarn > 0 ? " et " + pluriel(nbWarn, "point à revoir", "points à revoir") : "") + "." : nbWarn > 0 ? "Défendable, avec " + pluriel(nbWarn, "point à revoir", "points à revoir") + "." : "Solide : aucun point bloquant ni à revoir.";
    var natureLabel = magn ? "Procédé de recouvrement, pas un titre" : !titreValide ? "Titre irrégulier" : bor ? "Billet à ordre" : "Lettre de change";
    var engagementLabel = engageCambiaire ? (bor ? "Souscripteur, tenu comme un accepteur" : "Accepteur, engagé sur le titre") : avalUtile ? "Avaliste engagé, client non" : "Aucun engagement propre au titre";

    var formule = { net60: "60 jours après la date de facture", fdm45a: "45 jours fin de mois (45 jours ajoutés à la date de facture, puis fin du mois atteint)", fdm45b: "45 jours fin de mois (fin du mois de la facture, puis 45 jours)", net30: "30 jours après la réception de la marchandise ou l'exécution de la prestation", periodique45: "45 jours après la date de la facture périodique", libre: x.J + " jours après la date de facture" }[x.delaiType];
    var moyen = bor ? "billet à ordre émis par le client et remis au plus tard à la livraison" : magn ? "lettre de change relevé (LCR) émise par nous à la date de facture" : x.forme === "electronique" ? "lettre de change électronique émise par nous à la date de facture" : "lettre de change émise par nous à la date de facture";
    var clause = "Conditions de paiement. Le solde est payable par " + moyen + ", à " + formule + ". " + (bor ? "" : magn ? "Le client donne à sa banque l'ordre de la payer à l'échéance. " : "Le client s'engage à l'accepter et à la retourner signée sous huit jours. ") + "Toute somme non payée à l'échéance porte de plein droit, dès le lendemain, des pénalités de retard au taux de " + fmtPct(x.TP) + " par an, et une indemnité forfaitaire de 40 € pour frais de recouvrement (articles L441-10 et D441-5 du code de commerce). Le rejet de l'effet rend exigible le solde restant dû.";

    var msg;
    if (x.etat === "impayee") {
      msg = "Objet : effet du " + fmtDate(x.E) + ", " + fmtEur(x.M) + ", revenu impayé\n\nBonjour,\n\nL'effet de " + fmtEur(x.M) + " à échéance du " + fmtDate(x.E) + " nous est revenu impayé, avec le motif « " + LABEL_SETS.motif[x.motif].replace(/^\d+ · /, "") + " ».\n\nPouvez-vous nous indiquer d'ici huit jours la date à laquelle vous réglerez cette somme, par virement ? Nos conditions prévoient des pénalités de retard au taux de " + fmtPct(x.TP) + " par an et une indemnité forfaitaire de 40 €.\n\nSi un point de la livraison ou de la facture pose problème, dites-le-nous : nous préférons le régler rapidement.\n\nCordialement";
    } else {
      msg = "Objet : devis n° [numéro], règlement du solde par " + (bor ? "billet à ordre" : "lettre de change") + "\n\nBonjour,\n\nComme prévu au devis, le solde de " + fmtEur(x.M) + " sera réglé par " + moyen + ", à échéance du " + fmtDate(x.E) + ".\n\n" + (bor ? "Merci de nous remettre le billet à ordre signé au plus tard à la livraison." : magn ? "Votre banque vous adressera un relevé des effets à payer : merci de lui donner l'ordre de payer celui-ci à l'échéance, sans quoi il nous reviendra rejeté." : "Vous recevrez la lettre de change : merci de nous la retourner acceptée (mot « accepté » et signature) sous huit jours.") + "\n\nCordialement";
    }

    var actions = [];
    if (x.accord !== "ecrit") actions.push("Écrire dans le devis le mode de paiement, le délai et la méthode de calcul, et le faire accepter.");
    if (depassePlafond) actions.push("Ramener l'échéance au " + fmtDate(plafond) + " au plus tard.");
    else if (ecart > 0) actions.push("Aligner l'échéance sur la formule écrite : le " + fmtDate(max) + ".");
    if (ecartMontant > 0) actions.push("Corriger le montant de l'effet : " + fmtEur(x.D) + ".");
    if (magn && x.M >= 10000) actions.push("Pour ce montant, envisager une lettre de change acceptée sur papier, ou un aval, plutôt qu'une simple LCR.");
    if (!bor && x.acceptation === "non_acceptee") actions.push("Demander l'acceptation au client, par écrit.");
    if (x.mentions !== "completes" && !magn) actions.push("Compléter les mentions du titre, puis le remettre.");
    if (x.escompte === "oui") actions.push("Comparer les agios (" + fmtEur(agios) + ") au coût d'attendre l'échéance.");
    if (x.etat === "avenir") actions.push("Noter l'échéance du " + fmtDate(x.E) + " dans votre agenda et vérifier le crédit le jour suivant.");
    if (x.etat === "impayee") actions.push("Envoyer le courrier ci-dessous, puis une mise en demeure si rien n'arrive sous huit jours.");
    if (x.etat === "impayee" && actionDirecte) actions.push("Garder le titre original et noter la date limite d'action : " + fmtDate(limite3) + ".");
    if (actions.length === 0) actions.push("Rien à corriger : archivez le devis accepté et l'effet.");

    var recap = [
      "Forme : " + LABEL_SETS.forme[x.forme],
      "Nature : " + natureLabel,
      "Engagement du client : " + engagementLabel,
      "Délai : " + LABEL_SETS.delaiType[x.delaiType],
      "Facture : " + fmtDate(x.F) + ", échéance : " + fmtDate(x.E) + (isFinite(max) ? ", échéance maximale de la formule : " + fmtDate(max) : ""),
      "Montant dû : " + fmtEur(x.D) + ", montant de l'effet : " + fmtEur(x.M),
      x.escompte === "oui" ? "Escompte : " + fmtEur(agios) + " d'agios, " + fmtEur(net) + " crédités" : "Escompte : non",
      "État : " + LABEL_SETS.etat[x.etat] + (x.etat === "impayee" ? " (" + LABEL_SETS.motif[x.motif] + ")" : ""),
      "Verdict : " + verdict
    ].join("\n");

    return {
      x: x, controles: c, nbOk: nbOk, nbWarn: nbWarn, nbBad: nbBad, nbInfo: nbInfo, etat: etat, verdict: verdict,
      echeanceMax: max, echeanceMaxLabel: fmtDate(max), plafondLegal: plafond, ecartJours: ecart, joursFactureEcheance: joursFE,
      natureLabel: natureLabel, engagementLabel: engagementLabel, titreValide: titreValide, engageCambiaire: engageCambiaire, avalUtile: avalUtile, actionDirecte: actionDirecte,
      joursEscompte: joursEsc, interets: interets, agios: agios, netCredite: net, netLabel: fmtEur(net), agiosLabel: fmtEur(agios),
      retard: retard, penalites: penalites, totalReclame: x.etat === "impayee" ? round2(x.M + penalites + (retard > 0 ? INDEMNITE : 0)) : 0,
      limiteTitre: limite3, limiteTitreLabel: actionDirecte ? fmtDate(limite3) : "Sans objet",
      clause: clause, message: msg, actions: actions, recap: recap
    };
  }

export {
  SLUG,
  DEFAULTS,
  STATUT_LABELS,
  POINTS,
  LABEL_SETS,
  DATE_IDS,
  NUM_IDS,
  computeLcr,
  normalize,
  echeanceMax,
  plafondLegal,
  parseDate,
  endOfMonth,
  addYears,
  fmtDate,
  isoDate,
  fmtNum,
  fmtEur,
  fmtPct,
  dec,
  pluriel,
  round2,
};
