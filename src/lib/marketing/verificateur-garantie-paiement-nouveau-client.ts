/* eslint-disable */
// @ts-nocheck

  var SLUG = "verificateur-garantie-paiement-nouveau-client";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "profil", label: "Profil du client et risque" },
    { id: "montant", label: "Solde exposé et acompte" },
    { id: "choix", label: "Sûreté choisie" },
    { id: "ecrit", label: "Acte écrit et signataire" },
    { id: "mention", label: "Mention de la caution (article 2297)" },
    { id: "plafond", label: "Plafond et accessoires" },
    { id: "proportion", label: "Proportion et mise en garde (articles 2299 et 2300)" },
    { id: "duree", label: "Durée et fin de l'engagement" },
    { id: "suivi", label: "Information annuelle et incident (articles 2302 et 2303)" },
    { id: "reserve", label: "Réserve de propriété et autres leviers" }
  ];
  var LABEL_SETS = {
    profil: {
      etabli: "Société établie, bilans publiés et consultables",
      recente: "Société de moins de deux ans, premier bilan à peine disponible",
      creation: "Société créée il y a quelques semaines, sans bilan",
      groupe: "Filiale d'un groupe, société mère identifiée"
    },
    historique: {
      bon: "Déjà client, paiements à l'heure",
      aucun: "Aucun historique avec vous",
      retards: "Déjà client, retards de paiement constatés"
    },
    info: {
      bilans: "Bilans ou attestation de banque en votre possession",
      partielle: "Quelques éléments seulement (plaquette, références)",
      aucune: "Aucune information financière"
    },
    commande: {
      stock: "Marchandise de catalogue, reprenable",
      mesure: "Fabrication sur mesure, non reprenable",
      pose: "Fourniture et pose sur site",
      recurrent: "Prestation récurrente facturée chaque mois"
    },
    reserve: {
      oui: "Oui, acceptée par écrit avant la livraison",
      non: "Non",
      sansobjet: "Sans objet, prestation ou ouvrage incorporé"
    },
    surete: {
      aucune: "Aucune sûreté",
      caution_pp: "Cautionnement solidaire du dirigeant (personne physique)",
      caution_pm: "Cautionnement d'une société du groupe (personne morale)",
      garantie_bancaire: "Garantie bancaire à première demande",
      lettre: "Lettre d'intention de la société mère",
      assurance: "Assurance-crédit, limite accordée sur ce client",
      delegation: "Délégation de paiement d'un tiers"
    },
    acte: {
      separe: "Acte séparé signé par le garant (ou agrément écrit de l'assureur)",
      devis: "Phrase dans le devis, signée par le client seulement",
      echange: "Accord par e-mail ou à l'oral",
      aucun: "Rien d'écrit"
    },
    mention: {
      faite: "La caution a écrit elle-même la mention, montant en lettres et en chiffres",
      absente: "Mention absente ou préremplie par vous",
      sansobjet: "Sans objet, le garant n'est pas une personne physique"
    },
    miseEnGarde: {
      oui: "Oui, écrite dans l'acte",
      non: "Non",
      sansobjet: "Sans objet, le garant n'est pas une personne physique"
    },
    duree: {
      determinee: "Fin écrite (jusqu'à extinction de la dette ou date fixe)",
      indeterminee: "Durée indéterminée",
      nonprecisee: "Rien de précisé"
    },
    suivi: {
      prevu: "Information avant le 31 mars et alerte d'incident prévues",
      nonprevu: "Rien de prévu"
    }
  };
  var DEFAULTS = {
    profil: "creation", historique: "aucun", info: "partielle", commande: "mesure", reserve: "non",
    surete: "caution_pp", acte: "separe", mention: "faite", miseEnGarde: "non", duree: "determinee", suivi: "nonprevu",
    prix: "48000", acompte: "30", tva: "20", marge: "15", capacite: "60000", plafond: "46400"
  };
  var RISQUE_LABELS = { faible: "Risque faible", moyen: "Risque moyen", eleve: "Risque élevé" };
  var COUV_LABELS = {
    aucune: "Aucune sûreté",
    solide: "Sûreté solide si l'acte est conservé",
    fragile: "Sûreté fragile",
    nulle: "Sûreté probablement nulle ou inopposable",
    incertaine: "Sûreté incertaine, dépend des mots",
    aconfirmer: "À confirmer dans la police"
  };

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
  function fmtTtc(n) { return fmtNum(n) + " € TTC"; }
  function fmtEur(n) { return fmtNum(n) + " €"; }
  function fmtPct(n) { return fmtNum(n) + " %"; }
  function pluriel(n, s, p) { return n + " " + (n > 1 ? (p || s + "s") : s); }
  function clampNum(v, min, max, dflt) {
    var n = dec(v);
    if (!isFinite(n) || n < min) return dflt;
    return Math.min(n, max);
  }
  function ceil100(n) { return Math.ceil(round2(n) / 100) * 100; }

  function normalize(raw) {
    var x = {};
    raw = raw || {};
    Object.keys(DEFAULTS).forEach(function (k) {
      var v = raw[k] === undefined || raw[k] === null ? DEFAULTS[k] : String(raw[k]);
      if (LABEL_SETS[k] && !Object.prototype.hasOwnProperty.call(LABEL_SETS[k], v)) v = DEFAULTS[k];
      x[k] = v;
    });
    x.P = clampNum(x.prix, 0, 1000000000, 0);
    x.A = clampNum(x.acompte, 0, 100, 0);
    x.T = clampNum(x.tva, 0, 100, 0);
    x.M = clampNum(x.marge, 0, 200, 0);
    x.K = clampNum(x.capacite, 0, 1000000000, 0);
    x.L = clampNum(x.plafond, 0, 1000000000, 0);
    return x;
  }

  function computeGarantie(raw) {
    var x = normalize(raw);
    var incomplet = !(x.P > 0);
    var ttc = round2(x.P * (1 + x.T / 100));
    var acompteTtc = round2(ttc * x.A / 100);
    var solde = round2(ttc - acompteTtc);
    var plafondConseille = solde > 0 ? ceil100(solde * (1 + x.M / 100)) : 0;
    var ptsProfil = { creation: 3, recente: 2, groupe: 1, etabli: 0 }[x.profil];
    var ptsHisto = { retards: 3, aucun: 2, bon: 0 }[x.historique];
    var ptsInfo = { aucune: 2, partielle: 1, bilans: 0 }[x.info];
    var ptsCmd = { mesure: 2, pose: 1, recurrent: 1, stock: 0 }[x.commande];
    var ptsMontant = solde >= 50000 ? 2 : solde >= 15000 ? 1 : 0;
    var indice = ptsProfil + ptsHisto + ptsInfo + ptsCmd + ptsMontant;
    var niveau = indice <= 3 ? "faible" : indice <= 7 ? "moyen" : "eleve";

    var s = x.surete, a = x.acte;
    var pp = s === "caution_pp";
    var couv;
    if (s === "aucune") couv = "aucune";
    else if (pp) couv = a === "separe" && x.mention === "faite" ? "solide" : "nulle";
    else if (s === "caution_pm" || s === "garantie_bancaire" || s === "delegation") couv = a === "separe" ? "solide" : a === "aucun" ? "nulle" : "fragile";
    else if (s === "lettre") couv = a === "aucun" ? "nulle" : "incertaine";
    else couv = a === "separe" ? "aconfirmer" : "nulle";

    var avecPlafond = s !== "aucune" && x.L > 0;
    var reductionPossible = pp && couv === "solide" && x.K > 0 && x.L > x.K;
    var garantiProbable = 0;
    if (couv === "solide") garantiProbable = reductionPossible ? x.K : x.L;
    garantiProbable = round2(garantiProbable);
    var expoSans = solde;
    var expoSiTient = avecPlafond ? round2(Math.max(0, solde - x.L)) : solde;
    var expoRetenue = round2(Math.max(0, solde - garantiProbable));

    var c = [];
    var add = function (id, statut, texte) {
      var p = POINTS.filter(function (q) { return q.id === id; })[0];
      c.push({ id: id, point: p.label, statut: statut, texte: texte });
    };

    if (niveau === "faible") add("profil", "ok", "Le profil, l'historique et le montant donnent un risque faible (indice " + indice + " sur 11). Une sûreté n'est pas nécessaire en principe, un acompte et des conditions de paiement claires suffisent.");
    else if (niveau === "moyen") add("profil", "info", "Risque moyen (indice " + indice + " sur 11). Un acompte plus élevé ou des échéances adossées à l'avancement réduisent déjà l'exposition. Une sûreté se discute selon le montant.");
    else add("profil", "warn", "Risque élevé (indice " + indice + " sur 11) : société récente ou inconnue, peu d'information, fabrication difficile à reprendre ou montant important. Un acompte fort et une sûreté solide sont recommandés. Cet indice est un repère de l'outil, pas un score juridique.");

    if (incomplet) add("montant", "info", "Indiquez le prix de la commande pour calculer le solde exposé.");
    else if (x.A >= 30) add("montant", "ok", "Acompte de " + fmtPct(x.A) + " (" + fmtTtc(acompteTtc) + ") : le solde exposé est de " + fmtTtc(solde) + ". La dette à garantir est la facture TTC, pas le prix HT.");
    else if (niveau === "faible") add("montant", "info", "Acompte de " + fmtPct(x.A) + ". Le solde exposé est de " + fmtTtc(solde) + ". Sur un risque faible, c'est acceptable.");
    else if (x.A < 10) add("montant", "warn", "Acompte de " + fmtPct(x.A) + " seulement sur un client à risque " + (niveau === "eleve" ? "élevé" : "moyen") + " : presque tout le prix, soit " + fmtTtc(solde) + ", reste exposé. Relevez l'acompte ou prévoyez des échéances adossées à l'avancement.");
    else add("montant", "info", "Acompte de " + fmtPct(x.A) + ". Le solde exposé est de " + fmtTtc(solde) + ". Un acompte de 30 % ou des échéances adossées à l'avancement réduiraient l'exposition.");

    if (s === "aucune") {
      if (niveau === "eleve") add("choix", "warn", "Aucune sûreté sur un risque élevé. Si le client refuse un acompte fort et une caution, vous pouvez réduire la commande à un premier lot ou la décliner. Dans tous les cas, chiffrez l'exposition (" + fmtTtc(solde) + ").");
      else if (niveau === "moyen") add("choix", "info", "Aucune sûreté. Sur un risque moyen, un acompte plus élevé ou des échéances par étapes sont des alternatives moins lourdes.");
      else add("choix", "ok", "Aucune sûreté, sur un risque faible : cohérent.");
    } else if (pp) {
      if (x.profil === "creation" || x.profil === "recente") add("choix", "ok", "La caution du dirigeant est la sûreté la plus courante pour une société récente. Le dirigeant s'engage à titre personnel : prévoyez un acte séparé, sa mention, une fiche de renseignements.");
      else add("choix", "info", "Caution du dirigeant : possible, mais pour une société établie ou un groupe, une caution d'une société du groupe ou une garantie bancaire est plus courante.");
    } else if (s === "caution_pm") {
      add("choix", x.profil === "groupe" ? "ok" : "info", "Caution d'une personne morale : pas de mention manuscrite à faire écrire, mais vérifiez le pouvoir du signataire et l'accord de la société garante.");
    } else if (s === "garantie_bancaire") {
      add("choix", "info", "Garantie bancaire : la plus solide, mais elle coûte une commission au client et une société récente l'obtient rarement. Le titre « garantie à première demande » ne suffit pas : l'engagement doit avoir un objet distinct de la dette (Cass. com., 13 mars 2024, n° 22-15.438).");
    } else if (s === "lettre") {
      add("choix", "warn", "La lettre d'intention (article 2322) est un engagement de faire ou de ne pas faire. Qu'elle crée une obligation de moyens ou de résultat dépend des mots (Cass. com., 18 décembre 2019, n° 18-12.287). Elle ne fixe pas de plafond : demandez plutôt une caution de la société mère.");
    } else if (s === "assurance") {
      add("choix", x.profil === "creation" || x.historique === "aucun" ? "warn" : "info", "L'assurance-crédit dépend de la limite que l'assureur accorde sur ce client et des conditions de votre police. Un client neuf n'a souvent pas de limite : vérifiez avant de livrer. L'outil ne chiffre pas l'indemnisation.");
    } else {
      add("choix", "info", "Délégation (articles 1336 à 1340) : le délégué s'oblige envers vous et ne peut pas, sauf stipulation contraire, vous opposer ses rapports avec votre client. Ne déchargez pas votre client sans l'avoir décidé : la décharge opère novation (article 1337).");
    }

    if (s === "aucune") add("ecrit", "info", "Sans objet : aucune sûreté.");
    else if (a === "separe") add("ecrit", "ok", "Acte séparé signé par le garant : c'est la forme attendue. Conservez l'original et joignez la fiche de renseignements.");
    else if (pp) add("ecrit", "bad", a === "devis" ? "Une phrase dans le devis, signée par le client seul, n'engage pas le dirigeant à titre personnel. Le cautionnement doit être exprès (article 2294) et la caution écrit elle-même sa mention (article 2297)." : a === "echange" ? "Un accord par e-mail ou à l'oral ne remplit pas les exigences de l'article 2297 : le cautionnement d'une personne physique est nul sans la mention qu'elle écrit elle-même." : "Rien d'écrit : il n'y a pas de cautionnement exprès (article 2294).");
    else if (a === "aucun") add("ecrit", "bad", "Rien d'écrit : aucune sûreté ne peut être invoquée.");
    else add("ecrit", "warn", a === "devis" ? "Une phrase dans le devis signée par le client seul ne lie pas le garant. Faites signer le garant, ou obtenez son acte propre." : "Un accord par e-mail ou à l'oral ne se prouve pas facilement. Obtenez un acte écrit signé par le garant.");

    if (!pp) add("mention", "info", "Sans objet : la mention de l'article 2297 ne vise que la caution personne physique.");
    else if (x.mention === "faite") add("mention", "ok", "La caution a écrit elle-même la mention : qualité de caution, engagement de payer ce que doit le client, limite en principal et accessoires en lettres et en chiffres, et renonciation aux bénéfices de discussion et de division si vous la demandez.");
    else add("mention", "bad", "Sans la mention écrite par la caution elle-même, le cautionnement de la personne physique est nul (article 2297). Refaites signer l'acte avec la mention avant de lancer la commande.");

    if (s === "aucune") add("plafond", "info", "Sans objet : aucune sûreté. Plafond conseillé si vous en demandez une : " + fmtTtc(plafondConseille) + ".");
    else if (incomplet) add("plafond", "info", "Indiquez le prix pour comparer le plafond au solde.");
    else if (x.L <= 0) add("plafond", "bad", "Aucun plafond écrit. Le montant maximal est indispensable pour la caution personne physique (article 2297) et pour savoir ce que la sûreté couvre. Plafond conseillé : " + fmtTtc(plafondConseille) + ".");
    else if (x.L >= plafondConseille) add("plafond", "ok", "Plafond de " + fmtEur(x.L) + " pour un solde de " + fmtTtc(solde) + " : il couvre le solde TTC et une marge de " + fmtPct(x.M) + " pour les intérêts, pénalités et frais (article 2295).");
    else if (x.L >= solde) add("plafond", "warn", "Le plafond de " + fmtEur(x.L) + " couvre le solde de " + fmtTtc(solde) + " mais pas la marge de " + fmtPct(x.M) + " pour les accessoires. Plafond conseillé : " + fmtTtc(plafondConseille) + ".");
    else add("plafond", "warn", "Le plafond de " + fmtEur(x.L) + " est inférieur au solde de " + fmtTtc(solde) + " : la sûreté ne couvrira qu'une partie. Écart : " + fmtEur(round2(solde - x.L)) + ". Plafond conseillé : " + fmtTtc(plafondConseille) + ".");

    if (!pp) add("proportion", "info", "Sans objet : les articles 2299 et 2300 visent la caution personne physique.");
    else {
      var pbs = [];
      var st = "ok";
      if (x.K <= 0) { pbs.push("Capacité inconnue : faites remplir une fiche de renseignements (revenus, patrimoine, autres engagements) avant la signature."); st = "warn"; }
      else if (x.L > x.K) { pbs.push("Le plafond de " + fmtEur(x.L) + " dépasse ce que la caution déclare (" + fmtEur(x.K) + ") : l'engagement manifestement disproportionné est réduit au montant que la caution pouvait s'engager à payer (article 2300). Montant garanti probable : " + fmtEur(x.K) + "."); st = "warn"; }
      else if (x.L > 0) pbs.push("Le plafond de " + fmtEur(x.L) + " représente " + fmtPct(round2(x.L / x.K * 100)) + " de la capacité déclarée (" + fmtEur(x.K) + "). Gardez la fiche signée : elle montre que vous avez posé la question.");
      if (x.miseEnGarde === "non" && niveau !== "faible") { pbs.push("Aucune mise en garde écrite alors que le risque est " + (niveau === "eleve" ? "élevé" : "moyen") + " : si l'engagement du client est inadapté à ses capacités, le créancier professionnel doit mettre la caution en garde, sinon il est déchu de son droit contre elle à hauteur du préjudice (article 2299). Écrivez-la dans l'acte."); st = "warn"; }
      else if (x.miseEnGarde === "oui") pbs.push("Mise en garde écrite dans l'acte : conservez-en la trace datée et signée.");
      if (!pbs.length) pbs.push("Renseignez le plafond de la caution pour comparer son montant à la capacité déclarée.");
      add("proportion", st, pbs.join(" "));
    }

    if (s === "aucune") add("duree", "info", "Sans objet : aucune sûreté.");
    else if (x.duree === "determinee") add("duree", "ok", "La fin de l'engagement est écrite : la garantie court jusqu'à extinction de la dette ou jusqu'à la date prévue.");
    else if (x.duree === "indeterminee") add("duree", "warn", "Durée indéterminée : pour un cautionnement de dettes futures, la caution peut y mettre fin à tout moment, avec le préavis prévu ou un délai raisonnable, et reste tenue des dettes déjà nées (articles 2315 et 2316). Pour une commande unique, écrivez que la garantie court jusqu'à extinction de la dette.");
    else add("duree", "warn", "Rien n'est précisé sur la durée : écrivez à quelle dette et jusqu'à quand la garantie s'applique. Un cautionnement ne s'étend pas au delà de ses limites (article 2294).");

    if (!pp) add("suivi", "info", "Sans objet : l'information annuelle et l'alerte d'incident visent la caution personne physique.");
    else if (x.suivi === "prevu") add("suivi", "ok", "Information avant le 31 mars (principal, intérêts et accessoires restant dus au 31 décembre, terme de l'engagement ou faculté de résiliation, article 2302) et alerte dès le premier incident non régularisé dans le mois de l'exigibilité (article 2303) : prévues.");
    else add("suivi", "warn", "Rien de prévu pour l'information annuelle avant le 31 mars (article 2302) ni pour l'alerte dans le mois d'un incident de paiement (article 2303). L'oubli coûte les intérêts et pénalités de la période. QuoteBuilder ne fait pas de rappel daté : notez les dates dans votre agenda.");

    if (x.reserve === "oui") add("reserve", "ok", "Réserve de propriété acceptée par écrit avant la livraison : elle protège la marchandise non incorporée. Ne la laissez pas perdre : l'article 2314 décharge la caution à concurrence du préjudice si la subrogation ne peut plus s'opérer par votre faute.");
    else if (x.reserve === "non" && x.commande === "stock") add("reserve", "warn", "Marchandise de catalogue sans réserve de propriété : c'est le cas où elle est la plus utile. Faites-la accepter par écrit avant la livraison.");
    else if (x.reserve === "non") add("reserve", "info", "Pas de réserve de propriété. Sur une fabrication sur mesure, une pose ou une prestation, elle protège peu : l'acompte, les échéances par étapes et la suspension en cas d'impayé comptent davantage.");
    else add("reserve", "info", "Réserve de propriété sans objet : appuyez-vous sur l'acompte, les échéances par étapes et la suspension en cas d'impayé.");

    var nbOk = 0, nbWarn = 0, nbBad = 0, nbInfo = 0;
    c.forEach(function (p) { if (p.statut === "ok") nbOk++; else if (p.statut === "warn") nbWarn++; else if (p.statut === "bad") nbBad++; else nbInfo++; });
    var etat = nbBad > 0 ? "bad" : nbWarn > 0 ? "warn" : "ok";
    var verdict;
    if (incomplet) verdict = "Indiquez le prix de la commande pour obtenir un calcul.";
    else if (nbBad > 0) verdict = "À reprendre avant d'accepter la commande : " + pluriel(nbBad, "point bloquant", "points bloquants") + (nbWarn > 0 ? " et " + pluriel(nbWarn, "point à revoir", "points à revoir") : "") + ".";
    else if (nbWarn > 0) verdict = "Défendable, avec " + pluriel(nbWarn, "point à revoir", "points à revoir") + ".";
    else verdict = "Solide sur les points contrôlés.";

    var preuveCharge;
    if (s === "aucune") preuveCharge = "Sans sûreté, vous n'avez que votre contrat et vos factures : vous prouvez la commande, la livraison et l'échéance (article 1353).";
    else if (pp || s === "caution_pm") preuveCharge = "Vous, créancier, produisez l'acte de cautionnement, la dette et son exigibilité (article 1353). La caution peut opposer les exceptions du client (article 2298) et, si elle est une personne physique, invoquer l'absence de mention, la disproportion, le défaut de mise en garde ou d'information.";
    else if (s === "garantie_bancaire") preuveCharge = "À l'appel de la garantie, vous produisez ce que l'acte exige. L'appel doit correspondre à l'objet pour lequel elle a été consentie, et la contestation d'un manquement devant le juge ne suffit pas à elle seule à caractériser un abus manifeste (Cass. com., 1er avril 2026, n° 24-13.364).";
    else if (s === "lettre") preuveCharge = "Vous produisez la lettre et prouvez que le soutien promis n'a pas été apporté. Le sens de l'engagement dépend des mots employés (Cass. com., 18 décembre 2019, n° 18-12.287).";
    else if (s === "assurance") preuveCharge = "Les conditions viennent de votre police : relisez la limite accordée sur ce client, les délais de déclaration et la part indemnisée. L'outil ne les connaît pas.";
    else preuveCharge = "Vous produisez la délégation et l'acceptation du délégué. Le délégué ne peut pas vous opposer ses rapports avec votre client, sauf stipulation contraire (article 1336).";

    var sureteTxt = {
      caution_pp: "cautionnement solidaire de M. [nom], dirigeant de la société",
      caution_pm: "cautionnement solidaire de la société [nom], société mère ou du groupe",
      garantie_bancaire: "garantie bancaire à première demande émise par [banque]",
      lettre: "lettre d'intention de la société [nom]",
      assurance: "limite d'assurance-crédit accordée sur la société cliente",
      delegation: "délégation de paiement consentie par [tiers]"
    }[s];
    var clause;
    var plafTxt = x.L > 0 ? fmtEur(x.L) : (plafondConseille > 0 ? fmtEur(plafondConseille) : "[montant]");
    var acpTxt = x.A > 0 ? fmtPct(x.A) + " du prix TTC" + (acompteTtc > 0 ? " (soit " + fmtEur(acompteTtc) + ")" : "") : "[acompte]";
    var para1, para2, para3, para4;
    if (s === "aucune") {
      para1 = "Acompte. La commande est lancée à réception d'un acompte de " + acpTxt + ".";
      para2 = "Échéances. Le solde est payable à [30] jours à compter de la facture. Le fournisseur peut suspendre la fabrication, la livraison ou l'intervention tant qu'une échéance échue n'est pas payée.";
      para3 = "Réserve de propriété. Le fournisseur reste propriétaire des marchandises jusqu'au paiement complet du prix, si cette clause a été acceptée par écrit avant la livraison.";
      para4 = "Cette clause est un modèle à adapter. Elle ne remplace pas une sûreté si le risque est élevé.";
    } else {
      para1 = "Garantie de paiement. La commande est lancée à réception de l'acompte de " + acpTxt + " et de l'acte de garantie joint, signé par le garant : " + sureteTxt + ", dans la limite de " + plafTxt + " en principal et accessoires.";
      para2 = pp ? "Mention. Le garant, personne physique, écrit lui-même sur l'acte la mention de l'article 2297 du code civil : son engagement de payer ce que doit la société en cas de défaillance, le plafond en chiffres et en lettres, et la renonciation aux bénéfices de discussion et de division." : s === "garantie_bancaire" ? "Objet. La garantie a pour objet le paiement des factures échues et impayées de la commande n° [numéro] ; elle est appelée sur présentation de la facture et d'une mise en demeure restée sans effet pendant [8] jours." : s === "delegation" ? "Délégation. Le délégué s'oblige envers le fournisseur à payer le prix de la commande n° [numéro]. Le fournisseur ne décharge pas la société cliente." : "Objet. La garantie porte sur le paiement de la commande n° [numéro] et de ses accessoires.";
      para3 = "Conséquence. Tant que l'acompte et l'acte ne sont pas reçus, le fournisseur n'engage pas la fabrication et les délais sont reportés d'autant. Le solde est payable à [30] jours à compter de la facture.";
      para4 = pp ? "Suivi. Le fournisseur informe la caution de l'état de la dette avant le 31 mars de chaque année tant qu'elle est ouverte, et dans le mois suivant tout incident de paiement non régularisé." : "Suivi. Le fournisseur conserve l'original de l'acte jusqu'à l'extinction complète de la dette.";
    }
    clause = para1 + "\n\n" + para2 + "\n\n" + para3 + "\n\n" + para4;

    var actions = [];
    var has = function (id, st) { return c.some(function (p) { return p.id === id && p.statut === st; }); };
    if (incomplet) actions.push("Indiquez le prix de la commande pour obtenir les montants.");
    if (has("ecrit", "bad") || has("mention", "bad")) actions.push("Faites signer un acte séparé par le garant, avec sa mention écrite de sa main, avant de lancer la fabrication.");
    if (has("ecrit", "warn")) actions.push("Obtenez un acte écrit signé par le garant, pas seulement une phrase dans le devis.");
    if (has("plafond", "bad") || has("plafond", "warn")) actions.push("Faites écrire un plafond d'au moins " + fmtTtc(plafondConseille) + " en principal et accessoires, en lettres et en chiffres.");
    if (has("proportion", "warn") && pp) actions.push("Faites remplir et signer une fiche de renseignements (revenus, patrimoine, autres engagements) et écrivez la mise en garde dans l'acte.");
    if (has("suivi", "warn")) actions.push("Inscrivez dans votre agenda l'information avant le 31 mars et la surveillance de l'échéance : un incident non régularisé dans le mois doit être signalé à la caution.");
    if (has("duree", "warn")) actions.push("Écrivez la dette garantie et la fin de la garantie.");
    if (has("montant", "warn")) actions.push("Relevez l'acompte ou prévoyez des échéances adossées à l'avancement.");
    if (has("choix", "warn")) actions.push(s === "aucune" ? "Ne lancez pas une commande à risque élevé sans acompte fort ni sûreté : réduisez-la à un premier lot ou déclinez." : "Revoyez le choix de la sûreté : demandez une caution ou une garantie plus claire.");
    if (has("reserve", "warn")) actions.push("Faites accepter par écrit la clause de réserve de propriété avant la livraison.");
    actions.push("Gardez l'original de l'acte, le devis accepté et une note interne du dossier avec le garant, le plafond et les dates à suivre. QuoteBuilder ne stocke pas l'acte.");
    actions.push("Faites relire l'acte par un avocat ou un juriste avant de l'utiliser : cet outil n'est pas un conseil juridique.");

    var objet, corps;
    if (s === "aucune") {
      objet = "Objet : devis n° [numéro], acompte et conditions de paiement";
      corps = "Bonjour,\n\nPour lancer la commande de " + fmtEur(x.P) + " HT, nous demandons un acompte de " + fmtPct(x.A) + " à la commande, soit " + fmtTtc(acompteTtc) + ", puis le solde de " + fmtTtc(solde) + " à [30] jours à compter de la facture. Nous commençons la fabrication à réception de l'acompte.\n\nCordialement.";
    } else if (pp) {
      objet = "Objet : devis n° [numéro], garantie de paiement";
      corps = "Bonjour,\n\nVotre société est récente et nous n'avons pas encore travaillé ensemble. Pour une commande de " + fmtEur(x.P) + " HT, nous demandons avant de lancer la fabrication un acompte de " + fmtPct(x.A) + " (" + fmtTtc(acompteTtc) + ") et un cautionnement solidaire du dirigeant, dans la limite de " + plafTxt + ". L'acte est joint : la caution écrit elle-même la mention prévue à l'article 2297 du code civil. Une fiche de renseignements est jointe pour vérifier que l'engagement reste proportionné.\n\nSi vous préférez une autre forme de garantie, par exemple une garantie bancaire, ou un acompte plus élevé, dites-le nous : nous étudions toute proposition équivalente.\n\nCordialement.";
    } else {
      objet = "Objet : devis n° [numéro], garantie de paiement";
      corps = "Bonjour,\n\nPour une commande de " + fmtEur(x.P) + " HT, nous demandons avant de lancer la fabrication un acompte de " + fmtPct(x.A) + " (" + fmtTtc(acompteTtc) + ") et la garantie suivante : " + sureteTxt + ", dans la limite de " + plafTxt + ". Merci de nous retourner l'acte signé. Nous lançons la fabrication à réception de l'acompte et de l'acte.\n\nSi vous préférez une autre forme de garantie, dites-le nous.\n\nCordialement.";
    }
    var message = objet + "\n\n" + corps;

    var recap = "Client : " + LABEL_SETS.profil[x.profil] + " ; " + LABEL_SETS.historique[x.historique] + " ; " + LABEL_SETS.info[x.info] + "\n" +
      "Commande : " + LABEL_SETS.commande[x.commande] + "\n" +
      "Prix : " + fmtEur(x.P) + " HT, soit " + fmtTtc(ttc) + " ; acompte " + fmtPct(x.A) + " (" + fmtTtc(acompteTtc) + ") ; solde exposé " + fmtTtc(solde) + "\n" +
      "Risque : " + RISQUE_LABELS[niveau] + " (indice " + indice + " sur 11)\n" +
      "Sûreté : " + LABEL_SETS.surete[s] + " ; " + COUV_LABELS[couv] + "\n" +
      "Plafond écrit : " + fmtEur(x.L) + " ; plafond conseillé : " + fmtTtc(plafondConseille) + " ; montant garanti probable : " + fmtEur(garantiProbable) + "\n" +
      "Exposition sans sûreté : " + fmtTtc(expoSans) + " ; si la sûreté tient : " + fmtTtc(expoSiTient) + " ; retenue : " + fmtTtc(expoRetenue) + "\n" +
      "Points : " + nbBad + " bloquant(s), " + nbWarn + " à revoir\n" +
      "Verdict : " + verdict + "\n" +
      "Résultat indicatif, pas un conseil juridique.";

    return {
      x: x, incomplet: incomplet, ttc: ttc, acompteTtc: acompteTtc, solde: solde, plafondConseille: plafondConseille,
      indice: indice, niveau: niveau, niveauLabel: RISQUE_LABELS[niveau], couv: couv, couvLabel: COUV_LABELS[couv],
      reductionPossible: reductionPossible, garantiProbable: garantiProbable,
      expoSans: expoSans, expoSiTient: expoSiTient, expoRetenue: expoRetenue,
      soldeLabel: fmtTtc(solde), plafondConseilleLabel: fmtTtc(plafondConseille), garantiProbableLabel: fmtEur(garantiProbable),
      expoSansLabel: fmtTtc(expoSans), expoSiTientLabel: fmtTtc(expoSiTient), expoRetenueLabel: fmtTtc(expoRetenue),
      preuveCharge: preuveCharge, controles: c, nbOk: nbOk, nbWarn: nbWarn, nbBad: nbBad, nbInfo: nbInfo, etat: etat, verdict: verdict,
      actions: actions, clause: clause, message: message, recap: recap
    };
  }

export {
  SLUG,
  DEFAULTS,
  STATUT_LABELS,
  POINTS,
  LABEL_SETS,
  RISQUE_LABELS,
  COUV_LABELS,
  computeGarantie,
  normalize,
  fmtNum,
  fmtEur,
  fmtTtc,
  fmtPct,
  dec,
  pluriel,
  round2,
  ceil100,
};
