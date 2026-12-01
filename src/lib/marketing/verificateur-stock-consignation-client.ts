/* eslint-disable */
// @ts-nocheck

  var SLUG = "verificateur-stock-consignation-client";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "montage", label: "Montage écrit" },
    { id: "ecrit", label: "Écrit accepté par le client" },
    { id: "separation", label: "Séparation et identification du stock" },
    { id: "nature", label: "Nature des pièces" },
    { id: "inventaire", label: "Inventaire" },
    { id: "risques", label: "Pertes et risques" },
    { id: "garde", label: "Garde et frais de garde" },
    { id: "assurance", label: "Assurance du stock" },
    { id: "revente", label: "Revente par le client" },
    { id: "procedure", label: "Procédure collective et délais" }
  ];
  var LABEL_SETS = {
    modele: {
      depot: "Dépôt : le client ne paie que ce qu'il prélève",
      reserve: "Vente de tout le stock à la livraison, avec réserve de propriété",
      flou: "Rien de clair : une phrase dans le devis, ou rien d'écrit"
    },
    ecrit: {
      contrat: "Contrat de consignation signé avant la première livraison",
      cgv: "Devis ou conditions générales acceptés par écrit avant la première livraison",
      bon: "Mention sur les bons de livraison seulement",
      aucun: "Aucun écrit accepté par le client"
    },
    separation: {
      zone: "Zone séparée, bacs étiquetés au nom du fournisseur",
      references: "Bacs à vos références, sans votre nom",
      melange: "Mélangé avec les mêmes pièces achetées ailleurs"
    },
    nature: {
      individualises: "Pièces identifiables une à une (numéro de série, lot)",
      fongibles: "Pièces interchangeables (même nature, même qualité)",
      incorporables: "Pièces incorporées dans la production du client"
    },
    inventaire: {
      contradictoire: "Inventaire contradictoire, procès-verbal signé des deux parties",
      client: "Comptage fait par le client seul",
      aucun: "Aucun inventaire"
    },
    risques: {
      client: "Le contrat met les pertes à la charge du client",
      fournisseur: "Le contrat laisse les pertes au fournisseur",
      silence: "Le contrat ne dit rien"
    },
    garde: {
      gratuite: "Garde gratuite pour le client",
      remuneree: "Vous payez le client pour la garde"
    },
    assurance: {
      client: "Le client assure le stock comme biens de tiers, attestation reçue",
      fournisseur: "Vous assurez vous-même le stock chez le client",
      aucune: "Personne n'assure le stock",
      inconnue: "Vous ne savez pas"
    },
    revente: {
      interdite: "Interdite en l'état sans prélèvement",
      autorisee: "Autorisée, ou rien n'est prévu"
    },
    procedure: {
      aucune: "Aucune procédure connue",
      demande: "Procédure ouverte, demande en revendication envoyée dans les trois mois",
      encours: "Procédure ouverte, publiée il y a moins de trois mois, rien envoyé",
      expiree: "Procédure ouverte, plus de trois mois depuis la publication, rien envoyé"
    }
  };
  var DEFAULTS = {
    modele: "depot", ecrit: "cgv", separation: "references", nature: "fongibles", inventaire: "client",
    risques: "silence", garde: "gratuite", assurance: "inconnue", revente: "interdite", procedure: "aucune",
    stock: "36000", prelevements: "9000", factJours: "30", paiementJours: "45", ecart: "2.5", invJours: "90"
  };
  var REV_LABELS = {
    probable: "Probable",
    incertaine: "Incertaine",
    fragile: "Fragile",
    eteinte: "Probablement perdue (délai dépassé)"
  };
  var TVA_LABELS = {
    depot: "Au prélèvement",
    reserve: "Dès la remise matérielle du stock",
    flou: "À clarifier selon la qualification"
  };
  var DELAI_LABELS = {
    aucune: "Trois mois après la publication, si une procédure s'ouvre",
    demande: "Demande envoyée : suivre le délai d'un mois, puis d'un mois",
    encours: "Urgent : avant la fin des trois mois",
    expiree: "Dépassé"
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
  function fmtEur(n) { return fmtNum(n) + " € HT"; }
  function fmtPct(n) { return fmtNum(n) + " %"; }
  function pluriel(n, s, p) { return n + " " + (n > 1 ? (p || s + "s") : s); }
  function tousLes(n) { return n === 1 ? "chaque jour" : "tous les " + n + " jours"; }
  function clampNum(v, min, max, dflt) {
    var n = dec(v);
    if (!isFinite(n) || n < min) return dflt;
    return Math.min(n, max);
  }

  function normalize(raw) {
    var x = {};
    raw = raw || {};
    Object.keys(DEFAULTS).forEach(function (k) {
      var v = raw[k] === undefined || raw[k] === null ? DEFAULTS[k] : String(raw[k]);
      if (LABEL_SETS[k] && !Object.prototype.hasOwnProperty.call(LABEL_SETS[k], v)) v = DEFAULTS[k];
      x[k] = v;
    });
    x.S = clampNum(x.stock, 0, 1000000000, 0);
    x.M = clampNum(x.prelevements, 0, 1000000000, 0);
    x.F = Math.floor(clampNum(x.factJours, 0, 366, 0));
    x.D = Math.floor(clampNum(x.paiementJours, 0, 366, 0));
    x.E = clampNum(x.ecart, 0, 100, 0);
    x.I = Math.floor(clampNum(x.invJours, 0, 3650, 0));
    return x;
  }

  function computeConsignation(raw) {
    var x = normalize(raw);
    var incomplet = !(x.S > 0);
    var nonFacture = round2(x.M * x.F / 30);
    var factureNonPaye = round2(x.M * x.D / 30);
    var creances = round2(nonFacture + factureNonPaye);
    var manquant = round2(x.S * x.E / 100);
    var present = round2(x.S - manquant);
    var expoMax = round2(x.S + creances);
    var expoSi = round2(creances + manquant);

    var rev;
    if (x.procedure === "expiree") rev = "eteinte";
    else if (x.modele === "flou" || x.ecrit === "aucun" || (x.modele === "reserve" && x.ecrit === "bon") || (x.inventaire === "aucun" && x.separation === "melange")) rev = "fragile";
    else if (x.ecrit === "bon" || x.separation === "melange" || x.inventaire !== "contradictoire" || x.nature === "incorporables" || x.procedure === "encours" || x.revente === "autorisee") rev = "incertaine";
    else rev = "probable";
    var expoProbable = rev === "probable" ? expoSi : expoMax;

    var c = [];
    function add(id, statut, texte) {
      var p = POINTS.filter(function (q) { return q.id === id; })[0];
      c.push({ id: id, point: p.label, statut: statut, texte: texte });
    }

    if (x.modele === "depot") add("montage", "ok", "Dépôt : vous restez propriétaire jusqu'au prélèvement, qui vaut vente (articles 1915, 1196 et 1585 du code civil).");
    else if (x.modele === "reserve") add("montage", "ok", "Vente avec réserve de propriété (articles 2367 et 2368) : tout le stock est vendu à la livraison, la propriété vous reste jusqu'au paiement complet.");
    else add("montage", "bad", "Le montage n'est pas écrit : le juge le qualifiera d'après les faits. Écrivez dépôt avec vente au prélèvement, ou vente avec réserve de propriété.");

    if (x.ecrit === "contrat") add("ecrit", "ok", "Écrit signé avant la première livraison : c'est votre meilleure preuve (articles 1924 et 2368, article L. 624-16 du code de commerce).");
    else if (x.ecrit === "cgv") add("ecrit", "ok", "Écrit accepté avant la première livraison : il peut régir l'ensemble des livraisons (L. 624-16, alinéa 2). Gardez la preuve de l'acceptation.");
    else if (x.ecrit === "bon") {
      if (x.modele === "reserve") add("ecrit", "bad", "Une mention sur les bons de livraison seulement est fragile pour une réserve de propriété : la clause doit être convenue par écrit au plus tard à la livraison (L. 624-16, alinéa 2).");
      else add("ecrit", "warn", "Une mention sur les bons de livraison prouve la remise, pas les règles du stock. Faites accepter un écrit qui les fixe.");
    } else add("ecrit", "bad", "Sans écrit, le dépositaire est cru sur sa déclaration au-delà du seuil de l'article 1359 (article 1924). Entre commerçants, la preuve est libre (L. 110-3), mais elle sera difficile.");

    if (x.separation === "zone") add("separation", "ok", "Zone séparée et étiquetée : un administrateur voit tout de suite que le stock n'appartient pas au client.");
    else if (x.separation === "references") add("separation", "warn", "Vos références permettent le rapprochement, mais rien n'indique que le stock est à vous. Étiquetez les bacs à votre nom.");
    else if (x.nature === "fongibles") add("separation", "warn", "Biens fongibles mélangés : la revendication porte sur des biens de même nature et de même qualité (L. 624-16, alinéa 3), partagés au prorata s'il y a plusieurs revendiquants (com., 29 novembre 2016, n° 15-12.350).");
    else add("separation", "bad", "Pièces mélangées sans identification : prouver que ce sont les vôtres sera très difficile (article 1932, restitution de la chose même).");

    if (x.nature === "individualises") add("nature", "ok", "Pièces identifiables une à une : l'existence en nature se prouve bien.");
    else if (x.nature === "fongibles") add("nature", "info", "Biens fongibles : revendication possible sur des biens de même nature et de même qualité, appréciée au jour de l'ouverture (com., 5 mars 2002, n° 98-17.585 ; com., 29 novembre 2016, n° 15-12.350).");
    else add("nature", "warn", "Une pièce incorporée n'est revendicable que si elle se sépare sans dommage (L. 624-16, alinéa 3). Chaque incorporation doit être déclarée comme prélèvement, puis facturée.");

    if (x.inventaire === "contradictoire") {
      if (x.I > 0 && x.I <= 92) add("inventaire", "ok", "Inventaire contradictoire " + tousLes(x.I) + " : il prouve l'existence en nature et fonde la facture des manquants.");
      else if (x.I === 0) add("inventaire", "warn", "Inventaire contradictoire sans rythme fixé : écrivez une fréquence, mensuelle ou trimestrielle.");
      else add("inventaire", "warn", "Inventaire contradictoire, mais espacé de " + pluriel(x.I, "jour") + " : resserrez-le, au moins chaque trimestre.");
    } else if (x.inventaire === "client") add("inventaire", "warn", "Comptage du client seul : utile, mais contestable. Faites signer un procès-verbal contradictoire.");
    else add("inventaire", "bad", "Aucun inventaire : vous ne pourrez pas prouver ce qui se trouve en nature chez le client.");

    if (x.risques === "client") add("risques", "ok", "Les pertes sont à la charge du client, sauf force majeure : cela reprend la jurisprudence sur le dépositaire (1re civ., 14 octobre 2010, n° 09-16.967 ; com., 18 février 2026, n° 24-17.226).");
    else if (x.risques === "fournisseur") add("risques", "info", "Vous gardez les pertes : intégrez-les à votre prix et assurez le stock.");
    else if (x.modele === "depot") add("risques", "warn", "Le contrat est muet : le client, dépositaire, doit prouver qu'il est étranger à la perte (articles 1927 et 1933, jurisprudence citée). Écrivez-le pour éviter la discussion.");
    else if (x.modele === "reserve") add("risques", "bad", "Le contrat est muet : propriétaire, vous gardez les risques (article 1196). Ajoutez une clause qui les transfère au client dès la livraison.");
    else add("risques", "warn", "Le contrat est muet et le montage flou : la charge des pertes sera discutée.");

    if (x.garde === "gratuite") add("garde", "info", "Garde gratuite : le dépôt est essentiellement gratuit (article 1917) et le client doit les soins qu'il donne à ses propres biens (article 1927). Écrivez qui paie l'installation (article 1947).");
    else add("garde", "ok", "Garde rémunérée : le client répond de sa garde avec plus de rigueur (article 1928, 2°).");

    if (x.assurance === "client") add("assurance", "ok", "Stock assuré comme biens de tiers : vos droits se reportent sur l'indemnité (article 2372, L. 624-18).");
    else if (x.assurance === "fournisseur") add("assurance", "ok", "Vous assurez le stock : vérifiez que la police couvre vos biens dans les locaux du client.");
    else if (x.assurance === "aucune") add("assurance", "bad", "Personne n'assure le stock : un sinistre chez le client vous laisse une simple créance.");
    else add("assurance", "warn", "Vous ne savez pas qui assure le stock : demandez l'attestation.");

    if (x.revente === "interdite") add("revente", "ok", "Revente en l'état interdite sans prélèvement : vous évitez le conflit avec un sous-acquéreur (article 2276).");
    else add("revente", "warn", "Revente possible : face à un sous-acquéreur de bonne foi, vous ne reprenez pas la marchandise (article 2276 ; com., 17 novembre 2021, n° 20-14.420). Il reste le prix encore dû (L. 624-18).");

    if (x.procedure === "aucune") add("procedure", "info", "Aucune procédure : si elle s'ouvre, vous aurez trois mois à compter de la publication du jugement au BODACC pour revendiquer (L. 624-9, R. 621-8).");
    else if (x.procedure === "demande") add("procedure", "ok", "Demande envoyée dans le délai : sans acquiescement complet dans le mois, saisissez le juge-commissaire dans le mois suivant (R. 624-13 ; com., 3 mai 2016, n° 14-24.586).");
    else if (x.procedure === "encours") add("procedure", "bad", "Procédure ouverte et rien envoyé : adressez la demande en revendication par lettre recommandée avant la fin des trois mois (L. 624-9, R. 624-13). Une reconnaissance de l'administrateur ne suffit pas (com., 29 novembre 2016, n° 15-10.608).");
    else add("procedure", "bad", "Plus de trois mois depuis la publication sans demande : la revendication n'est probablement plus recevable (L. 624-9). Il reste la déclaration de créance.");

    var nbOk = 0, nbWarn = 0, nbBad = 0, nbInfo = 0;
    c.forEach(function (p) { if (p.statut === "ok") nbOk++; else if (p.statut === "warn") nbWarn++; else if (p.statut === "bad") nbBad++; else nbInfo++; });
    var etat = nbBad > 0 ? "bad" : nbWarn > 0 ? "warn" : "ok";
    var verdict;
    if (incomplet) verdict = "Indiquez la valeur du stock déposé pour calculer l'exposition.";
    else if (nbBad > 0) verdict = "À reprendre avant le prochain réapprovisionnement : " + pluriel(nbBad, "point bloquant", "points bloquants") + ", " + pluriel(nbWarn, "point à revoir", "points à revoir") + ".";
    else if (nbWarn > 0) verdict = "Défendable, avec " + pluriel(nbWarn, "point à revoir", "points à revoir") + ".";
    else verdict = "Le stock est bien protégé : montage écrit, preuve solide, risques et assurance réglés.";

    var preuveCharge;
    if (x.modele === "depot") preuveCharge = "Vous prouvez le dépôt et son contenu (bons de livraison signés, inventaires). Le client, dépositaire, prouve qu'il est étranger à une perte (articles 1927 et 1933).";
    else if (x.modele === "reserve") preuveCharge = "Vous prouvez la clause écrite, convenue au plus tard à la livraison, et l'existence en nature des biens au jour de l'ouverture. Sans clause sur les risques, la perte reste pour vous (article 1196).";
    else preuveCharge = "Vous devez d'abord prouver quel contrat a été conclu. Sans écrit, le client est cru sur sa déclaration au-delà du seuil de l'article 1359 (article 1924), sous réserve de la liberté de la preuve entre commerçants (L. 110-3).";

    var tvaTexte;
    if (x.modele === "depot") tvaTexte = "TVA exigible au prélèvement, quand le client reçoit le pouvoir de disposer des pièces comme un propriétaire (BOI-TVA-BASE-20-10).";
    else if (x.modele === "reserve") tvaTexte = "TVA exigible dès la remise matérielle du stock, que le client ait payé ou non (BOI-TVA-BASE-20-10, § 130).";
    else tvaTexte = "Selon la qualification retenue, la TVA est exigible à la livraison du stock ou au prélèvement : faites trancher la question par votre expert-comptable.";

    var rythme = x.F === 0 ? "à chaque prélèvement" : "au moins " + tousLes(x.F);
    var paiement = x.D === 0 ? "payables comptant" : "payables à " + pluriel(x.D, "jour") + " date de facture";
    var invClause = x.I > 0 && x.I <= 92 ? x.I : 30;
    var clause;
    if (x.modele === "reserve") {
      clause = "Réserve de propriété. Le stock livré dans les locaux du client lui est vendu à sa livraison. Le fournisseur en conserve la propriété jusqu'au paiement complet du prix. Les risques de perte et de détérioration passent au client dès la livraison. Le client conserve le stock dans une zone séparée, identifiée au nom du fournisseur, et ne le revend pas en l'état avant paiement sans accord écrit.\n\n" +
        "Facturation. Le stock est facturé à sa livraison, " + paiement + ".\n\n" +
        "Inventaire et assurance. Un inventaire contradictoire a lieu au moins " + tousLes(invClause) + ". Le client assure le stock pour sa valeur de remplacement et en remet l'attestation. À défaut de paiement à l'échéance, le fournisseur peut reprendre le stock impayé.";
    } else {
      clause = "Stock en dépôt. Le stock remis par le fournisseur dans les locaux du client, tel qu'il figure aux bons de livraison signés, est un dépôt. Le fournisseur en reste propriétaire jusqu'à son prélèvement. Le client le conserve dans une zone séparée, identifiée au nom du fournisseur, et ne le revend pas en l'état sans accord écrit.\n\n" +
        "Prélèvements. Chaque prélèvement vaut achat par le client, au prix du tarif applicable au jour du prélèvement. La propriété et les risques des pièces prélevées passent au client au moment du prélèvement. Les prélèvements sont déclarés et facturés " + rythme + ", " + paiement + ".\n\n" +
        "Garde, inventaire, assurance. Le client a la garde du stock dès sa remise et en répond, sauf force majeure ou défaut de la marchandise antérieur à la remise. Un inventaire contradictoire a lieu au moins " + tousLes(invClause) + " ; les manquants sont facturés au prix des prélèvements. Le client assure le stock pour sa valeur de remplacement en tant que biens de tiers et en remet l'attestation. Le fournisseur peut reprendre à tout moment le stock non prélevé, sans préavis en cas d'impayé.";
    }

    var actions = [];
    if (x.procedure === "encours") actions.push("Envoyer aujourd'hui la demande en revendication par lettre recommandée avec avis de réception à l'administrateur (ou au débiteur), copie au mandataire judiciaire, avec la liste des références et le dernier inventaire.");
    if (x.procedure === "demande") actions.push("Noter la date de réception de votre demande : sans acquiescement complet dans le mois, saisir le juge-commissaire dans le mois suivant.");
    if (x.procedure === "encours" || x.procedure === "demande" || x.procedure === "expiree") actions.push("Déclarer au mandataire judiciaire les prélèvements non payés et les manquants, dans le délai fixé par l'avis du BODACC.");
    if (x.modele === "flou") actions.push("Choisir le montage et le faire accepter par écrit : dépôt avec vente au prélèvement, ou vente avec réserve de propriété.");
    if (x.ecrit === "bon" || x.ecrit === "aucun") actions.push("Faire signer un contrat de consignation, ou un devis qui en reprend les règles, avant le prochain réapprovisionnement.");
    if (x.inventaire !== "contradictoire" || x.I === 0 || x.I > 92) actions.push("Organiser un inventaire contradictoire et le répéter au moins chaque trimestre, procès-verbal signé des deux parties.");
    if (x.separation !== "zone") actions.push("Séparer le stock et étiqueter les bacs au nom du fournisseur.");
    if (x.risques === "silence") actions.push("Écrire qui supporte les pertes constatées à l'inventaire.");
    if (x.assurance === "aucune" || x.assurance === "inconnue") actions.push("Obtenir l'attestation d'assurance du stock, ou l'assurer vous-même.");
    if (x.revente === "autorisee") actions.push("Interdire la revente en l'état sans prélèvement préalable.");
    if (manquant > 0) actions.push("Facturer les manquants constatés : " + fmtEur(manquant) + ".");
    if (creances > 0) actions.push("Créances sans garantie : " + fmtEur(creances) + ". Raccourcir le rythme de facturation ou le délai de paiement les réduit directement.");
    if (x.procedure === "aucune") actions.push("Surveiller les publications du BODACC pour ce client : un jugement fait courir vos trois mois.");
    actions.push("Faire valider par votre expert-comptable le rythme de facturation et le moment de la TVA.");

    var message;
    if (x.procedure === "encours" || x.procedure === "demande") {
      message = "Objet : demande en revendication du stock en dépôt\n\nLettre recommandée avec demande d'avis de réception, copie au mandataire judiciaire.\n\nMaître,\n\nNous avons appris l'ouverture d'une procédure collective à l'égard de la société [client], publiée le [date]. Nous sommes propriétaires d'un stock de marchandises remis à cette société et détenu dans ses locaux, en vertu de [contrat ou devis accepté, date].\n\nNous revendiquons, sur le fondement des articles L. 624-9 et L. 624-16 du code de commerce, les marchandises qui se retrouvent en nature, soit au dernier inventaire du [date] une valeur de " + fmtEur(present) + ", dont nous joignons la liste par référence et quantité, avec les bons de livraison et l'inventaire. Notre demande emporte demande en restitution.\n\nNous déclarons par ailleurs nos créances au titre des prélèvements non payés.\n\nVeuillez agréer, Maître, l'expression de nos salutations distinguées.";
    } else {
      message = "Objet : stock en dépôt dans vos locaux, inventaire et conditions\n\nBonjour,\n\nNotre stock en dépôt dans vos locaux représente aujourd'hui " + fmtEur(x.S) + " au prix convenu. Pour le suivre dans de bonnes conditions, nous vous proposons :\n\n1. un inventaire contradictoire le [date], avec une personne de chaque côté, puis au moins " + tousLes(invClause) + " ;\n2. la facturation des prélèvements " + rythme + ", " + paiement + (manquant > 0 ? ", et la facturation des pièces manquantes au dernier comptage (" + fmtEur(manquant) + ")" : "") + " ;\n3. l'étiquetage des bacs à notre nom, dans une zone séparée ;\n4. la transmission de votre attestation d'assurance couvrant les biens de tiers en dépôt.\n\nNous vous adressons le texte des conditions correspondantes, à nous retourner signé.\n\nCordialement,";
    }

    var recap = "Montage : " + LABEL_SETS.modele[x.modele] + " ; écrit : " + LABEL_SETS.ecrit[x.ecrit] + "\n" +
      "Stock : " + LABEL_SETS.separation[x.separation] + " ; " + LABEL_SETS.nature[x.nature] + "\n" +
      "Inventaire : " + LABEL_SETS.inventaire[x.inventaire] + (x.I > 0 ? ", " + tousLes(x.I) : ", sans rythme fixé") + " ; écart : " + fmtPct(x.E) + "\n" +
      "Risques : " + LABEL_SETS.risques[x.risques] + " ; assurance : " + LABEL_SETS.assurance[x.assurance] + "\n" +
      "Procédure : " + LABEL_SETS.procedure[x.procedure] + " ; revendication : " + REV_LABELS[rev] + "\n" +
      "Stock déposé : " + fmtEur(x.S) + " ; manquants : " + fmtEur(manquant) + " ; prélevé non facturé : " + fmtEur(nonFacture) + " ; facturé non payé : " + fmtEur(factureNonPaye) + "\n" +
      "Exposition maximale : " + fmtEur(expoMax) + " ; si la revendication aboutit : " + fmtEur(expoSi) + " ; exposition probable : " + fmtEur(expoProbable) + "\n" +
      "TVA : " + TVA_LABELS[x.modele] + "\n" +
      "Points : " + nbBad + " bloquant(s), " + nbWarn + " à revoir\n" +
      "Verdict : " + verdict + "\n" +
      "Résultat indicatif, pas un conseil juridique.";

    return {
      x: x, incomplet: incomplet, rev: rev, revLabel: REV_LABELS[rev], tva: x.modele, tvaLabel: TVA_LABELS[x.modele], tvaTexte: tvaTexte,
      delai: x.procedure, delaiLabel: DELAI_LABELS[x.procedure],
      nonFacture: nonFacture, factureNonPaye: factureNonPaye, creances: creances, manquant: manquant, present: present,
      expoMax: expoMax, expoSi: expoSi, expoProbable: expoProbable,
      creancesLabel: fmtEur(creances), manquantLabel: fmtEur(manquant),
      expoMaxLabel: fmtEur(expoMax), expoSiLabel: fmtEur(expoSi), expoProbableLabel: fmtEur(expoProbable),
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
  REV_LABELS,
  TVA_LABELS,
  DELAI_LABELS,
  computeConsignation,
  normalize,
  tousLes,
  fmtNum,
  fmtEur,
  fmtPct,
  dec,
  pluriel,
  round2,
};
