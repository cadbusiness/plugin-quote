/* eslint-disable */
// @ts-nocheck

  var SLUG = "calculateur-avoir-reprise-retour-marchandise";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "fondement", label: "Sur quoi repose la reprise (article 1193 du code civil)" },
    { id: "accord", label: "Accord écrit sur la reprise" },
    { id: "nature", label: "Nature de la marchandise" },
    { id: "etat", label: "État des pièces rendues (articles 1352 et 1352-1)" },
    { id: "clause", label: "Clause de reprise dans le devis ou les CGV" },
    { id: "couverture", label: "Frais de restockage et coûts réels (article 1231-5)" },
    { id: "avoir", label: "Avoir et TVA (CGI 289 I-5, BOFiP § 220 et 260)" },
    { id: "reglement", label: "Mode de règlement de l'avoir" },
    { id: "facture", label: "Facture initiale et déduction unilatérale" },
    { id: "imposition", label: "Reprise imposée par les conditions d'achat du client (L442-1)" }
  ];
  var LABEL_SETS = {
    fondement: {
      besoin: "Le client n'en a plus besoin (changement de besoin, surstock)",
      erreur: "Erreur de commande du client",
      geste: "Geste commercial que vous envisagez",
      clause: "Retour prévu au devis, aux CGV ou au contrat",
      defaut: "Défaut ou non-conformité constaté"
    },
    accord: {
      aucun: "Aucun accord sur la reprise",
      oral: "Accord oral (téléphone, visite)",
      ecrit: "Accord écrit (courriel ou courrier)",
      avenant: "Avenant ou bon de retour signé"
    },
    nature: {
      catalogue: "Article standard du catalogue",
      declinaison: "Standard modifié (couleur, longueur, marquage léger)",
      mesure: "Fabriqué sur mesure pour ce client",
      matiere: "Matière ou composant acheté pour cette commande"
    },
    etat: {
      neuf: "Neuf, emballage d'origine",
      ouvert: "Déballé, non utilisé",
      usage: "Monté ou utilisé",
      abime: "Abîmé ou incomplet"
    },
    clause: {
      aucune: "Aucune clause de reprise",
      taux: "Clause écrite avec un taux ou un forfait de reprise",
      gratuit: "Retour gratuit promis au client"
    },
    reglement: {
      imputer: "Avoir imputé sur une prochaine commande",
      rembourser: "Remboursement au client",
      compenser: "Déduction sur une autre facture due par le client"
    },
    imposition: {
      aucune: "Le client a demandé la reprise",
      cga: "Les conditions d'achat du client imposent la reprise"
    }
  };
  var DEFAULTS = {
    fondement: "besoin",
    accord: "ecrit",
    nature: "catalogue",
    etat: "neuf",
    clause: "aucune",
    reglement: "imputer",
    imposition: "aucune",
    quantite: "400",
    prixUnitaire: "62.50",
    quantiteRendue: "100",
    coutRevient: "41",
    tauxRestockage: "15",
    coutReception: "0.90",
    transportRetour: "120",
    tauxStock: "8",
    moisStock: "6",
    tva: "20",
    dejaPaye: "30000"
  };
  var NUM_IDS = ["quantite", "prixUnitaire", "quantiteRendue", "coutRevient", "tauxRestockage", "coutReception", "transportRetour", "tauxStock", "moisStock", "tva", "dejaPaye"];
  var DECOTE_NATURE = { catalogue: 0, declinaison: 0.1, mesure: 1, matiere: 1 };
  var DECOTE_ETAT = { neuf: 0, ouvert: 0.1, usage: 0.4, abime: 0.7 };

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
  function normalize(raw) {
    var r = raw || {};
    var x = {};
    Object.keys(LABEL_SETS).forEach(function (k) {
      x[k] = Object.prototype.hasOwnProperty.call(LABEL_SETS[k], r[k]) ? r[k] : DEFAULTS[k];
    });
    x.Q = Math.round(clampNum(r.quantite, 0, 10000000, 0));
    x.P = clampNum(r.prixUnitaire, 0, 1000000, 0);
    var qr = Math.round(clampNum(r.quantiteRendue, 0, 10000000, 0));
    x.clamped = qr > x.Q;
    x.R = Math.min(qr, x.Q);
    x.C = clampNum(r.coutRevient, 0, 1000000, 0);
    x.T = clampNum(r.tauxRestockage, 0, 100, 0);
    x.reception = clampNum(r.coutReception, 0, 100000, 0);
    x.transport = clampNum(r.transportRetour, 0, 10000000, 0);
    x.stockTaux = clampNum(r.tauxStock, 0, 100, 0);
    x.stockMois = clampNum(r.moisStock, 0, 120, 0);
    x.tva = clampNum(r.tva, 0, 25, 0);
    x.paye = clampNum(r.dejaPaye, 0, 100000000, 0);
    return x;
  }

  function computeReprise(raw) {
    var x = normalize(raw);
    var c = [];
    var add = function (id, statut, texte) {
      var p = POINTS.filter(function (q) { return q.id === id; })[0];
      c.push({ id: id, point: p.label, statut: statut, texte: texte });
    };

    // Montants
    var facture = round2(x.Q * x.P);
    var factureTtc = round2(facture * (1 + x.tva / 100));
    var brut = round2(x.R * x.P);
    var decote = 1 - (1 - DECOTE_NATURE[x.nature]) * (1 - DECOTE_ETAT[x.etat]);
    var decoteMontant = round2(brut * decote);
    var tauxEff = x.clause === "gratuit" ? 0 : x.T;
    var frais = round2(brut * tauxEff / 100);
    var avoirBrut = brut - decoteMontant - frais;
    var plancher = avoirBrut < 0;
    var avoirHt = plancher ? 0 : round2(avoirBrut);
    var avoirTva = round2(avoirHt * x.tva / 100);
    var avoirTtc = round2(avoirHt + avoirTva);
    var fraisRetenus = round2(brut - decoteMontant - avoirHt);

    // Coûts de la reprise pour le fournisseur
    var reprise = decote < 1;
    var coutReception = reprise ? round2(x.R * x.reception) : 0;
    var coutImmo = reprise ? round2(x.R * x.C * x.stockTaux / 100 * x.stockMois / 12) : 0;
    var coutTransport = reprise && x.R > 0 ? x.transport : 0;
    var coutsTotal = round2(coutReception + coutTransport + coutImmo);
    var plancherTaux = brut > 0 ? round2(coutsTotal / brut * 100) : 0;
    var margeOrigine = round2(x.R * (x.P - x.C));
    var net = round2(fraisRetenus + decoteMontant - coutsTotal);
    var ratio = coutsTotal > 0 ? round2(fraisRetenus / coutsTotal) : NaN;

    // Solde client
    var solde = round2(factureTtc - avoirTtc - x.paye);
    var soldeLabel = solde > 0 ? "Reste à payer par le client : " + fmtEur(solde) + " TTC" : solde < 0 ? "À rembourser ou à imputer : " + fmtEur(-solde) + " TTC" : "Facture soldée, rien à payer ni à rendre";
    var impayee = x.paye < factureTtc;

    var ecrit = x.accord === "ecrit" || x.accord === "avenant";
    var genereAvoir = x.R > 0;

    // 1. Fondement
    if (x.fondement === "defaut") add("fondement", "warn", "Un défaut ou une non-conformité ne relève pas de la reprise commerciale : le client a d'autres sanctions (article 1217 : réduction du prix, résolution, réparation). Traitez-le comme une réclamation. L'avoir calculé ici ne vaut que si vous convenez d'une reprise au prix.");
    else if (x.fondement === "clause") add("fondement", x.clause === "aucune" ? "warn" : "ok", x.clause === "aucune" ? "Vous indiquez un retour prévu au contrat, mais vous n'avez saisi aucune clause de reprise : relisez le devis, les CGV et les conditions d'achat avant de reprendre quoi que ce soit." : "Le retour est prévu par écrit : la reprise applique votre propre clause, sans demander de faveur au client.");
    else add("fondement", "info", "Un client qui a reçu la marchandise commandée n'a pas de droit de retour entre professionnels : le contrat ne se modifie que du consentement mutuel (article 1193). La reprise est un accord que vous fixez, avec le taux, l'état et le délai que vous voulez.");

    // 2. Accord
    if (x.accord === "aucun" && x.fondement !== "clause") add("accord", "bad", "Aucun accord : ne reprenez rien et n'émettez pas d'avoir. Un retour non annoncé ne vous engage à rien, et l'avoir ne se rattrape pas facilement une fois comptabilisé.");
    else if (x.accord === "aucun") add("accord", "warn", "Même avec une clause, demandez un bon de retour écrit : quantités, état, date et transporteur.");
    else if (x.accord === "oral") add("accord", "warn", "Un accord oral ne se prouve pas bien : confirmez par courriel les quantités, le taux de frais, l'état attendu et le mode de règlement avant la reprise.");
    else add("accord", "ok", x.accord === "avenant" ? "Accord signé : gardez-le avec la facture initiale et l'avoir." : "Accord écrit : gardez le courriel avec la facture initiale et l'avoir.");

    // 3. Nature
    if (x.nature === "catalogue") add("nature", "ok", "Article standard : il peut être remis en stock et revendu, la reprise a un sens économique.");
    else if (x.nature === "declinaison") add("nature", "info", "Standard modifié : la revente est moins sûre, l'outil applique une décote d'exemple de 10 %. Dites au client que la reprise dépend de l'état.");
    else if (x.nature === "mesure") add("nature", "warn", "Fabriqué pour ce client : vous ne pouvez pas le revendre. L'outil retient une décote de 100 %, donc un avoir nul. Refusez, ou convenez d'une valeur matière si vous voulez faire un geste.");
    else add("nature", "warn", "Matière ou composant acheté pour cette commande : il n'a d'usage que pour elle. Même calcul que pour le sur mesure, avoir nul au prix de vente.");

    // 4. État
    if (x.etat === "neuf") add("etat", "ok", "Neuf et dans l'emballage d'origine : aucune décote. Précisez dans l'accord que vous contrôlez à réception.");
    else if (x.etat === "ouvert") add("etat", "info", "Déballé : décote d'exemple de 10 %. Après résolution du contrat, la chose se rend en nature et celui qui la rend répond des dégradations (articles 1352 et 1352-1) ; un accord amiable peut s'en inspirer.");
    else if (x.etat === "usage") add("etat", "warn", "Monté ou utilisé : décote d'exemple de 40 %. Un bien utilisé perd de la valeur, et vous ne pouvez pas toujours le revendre neuf. Écrivez la décote dans l'accord avant la reprise.");
    else add("etat", "warn", "Abîmé ou incomplet : décote d'exemple de 70 %. Si l'état vient du transport ou d'un défaut, vous n'êtes plus dans la reprise commerciale. Faites constater l'état par écrit à réception.");

    // 5. Clause
    var margeFrais = tauxEff > 0 || x.clause === "gratuit";
    if (x.clause === "aucune") add("clause", x.T > 0 ? "warn" : "info", x.T > 0 ? "Pas de clause : les frais de " + fmtPct(x.T) + " ne sont pas prévus au contrat. Faites-les accepter par écrit avant de reprendre, car le client peut refuser de payer ces frais." : "Pas de clause de reprise : écrivez-en une dans vos prochains devis, avec la clause ci-dessous.");
    else if (x.clause === "taux") add("clause", "ok", "Clause écrite avec un taux : vous l'appliquez. Vérifiez qu'elle figure bien dans le devis accepté ou dans des CGV signées.");
    else add("clause", "warn", "Vous avez promis un retour gratuit : les frais de restockage sont ramenés à 0 dans le calcul. Les ajouter après coup suppose l'accord du client (article 1193).");

    // 6. Couverture
    if (!genereAvoir) add("couverture", "info", "Aucune pièce rendue : rien à calculer.");
    else if (!reprise) add("couverture", "info", "Les pièces ne sont pas reprises à leur prix : vous gardez le prix facturé et la reprise ne vous coûte rien.");
    else if (tauxEff === 0 && coutsTotal > 0) add("couverture", "warn", "Aucun frais retenu : la reprise vous coûte " + fmtEur(coutsTotal) + " (réception, transport, immobilisation). Le taux plancher pour ne rien perdre est " + fmtPct(plancherTaux) + ".");
    else if (fraisRetenus < coutsTotal) add("couverture", "warn", "Les frais retenus (" + fmtEur(fraisRetenus) + ") sont inférieurs à vos coûts de reprise (" + fmtEur(coutsTotal) + "). Le taux plancher est " + fmtPct(plancherTaux) + ".");
    else if (isFinite(ratio) && ratio > 3 && x.clause === "taux") add("couverture", "warn", "Les frais retenus valent " + fmtNum(ratio) + " fois vos coûts réels. Si une clause fixe une somme forfaitaire pour le cas où le client rend la marchandise, le juge peut la modérer lorsqu'elle est manifestement excessive (article 1231-5). Ce repère de 3 fois est celui de l'outil, pas un seuil légal.");
    else add("couverture", "ok", "Les frais retenus (" + fmtEur(fraisRetenus) + ") couvrent vos coûts de reprise (" + fmtEur(coutsTotal) + ").");

    // 7. Avoir
    if (!genereAvoir || avoirHt === 0) add("avoir", "info", genereAvoir ? "L'avoir calculé est nul : si vous ne reprenez rien, n'émettez pas d'avoir. Si vous reprenez à une autre valeur, saisissez-la dans l'accord et dans l'avoir." : "Aucune pièce rendue : pas d'avoir.");
    else add("avoir", "info", "L'avoir porte son propre numéro, cite le numéro et la date de la facture initiale, indique le montant hors taxes (" + fmtEur(avoirHt) + ") et la TVA correspondante (" + fmtEur(avoirTva) + "), avec les noms et adresses des parties (CGI 289 I-5 ; BOFiP § 220 et 260). Le client assujetti réduit sa TVA déduite d'autant. Ne facturez pas les frais à part sans avoir vérifié leur régime de TVA : l'outil les déduit de l'avoir.");

    // 8. Règlement
    if (!genereAvoir) add("reglement", "info", "Aucune pièce rendue : pas de règlement.");
    else if (avoirHt === 0) add("reglement", "info", "Aucun avoir : pas de règlement à prévoir.");
    else if (x.reglement === "compenser") add("reglement", solde >= 0 && impayee ? "ok" : "warn", solde >= 0 && impayee ? "L'avoir vient en déduction de la facture initiale encore due : le client paie " + fmtEur(Math.max(0, solde)) + " TTC." : "Rien ne reste à déduire sur cette facture : choisissez un remboursement ou un avoir imputé, ou visez une autre facture due par le client avec son accord.");
    else if (x.reglement === "rembourser") add("reglement", solde < 0 ? "ok" : "info", solde < 0 ? "Remboursement de " + fmtEur(-solde) + " TTC : fixez le délai dans l'accord." : "Le client doit encore de l'argent sur cette facture : rien à rembourser, l'avoir se déduit.");
    else add("reglement", "info", "Un avoir imputé est un crédit, pas un paiement : fixez sa durée et dites s'il se rembourse en cas de non-commande. Sans cela, le client le réclamera en argent.");

    // 9. Facture initiale
    if (!genereAvoir) add("facture", "info", "Aucune pièce rendue.");
    else if (impayee && !ecrit) add("facture", "warn", "La facture n'est pas payée en totalité (" + fmtEur(Math.max(0, factureTtc - x.paye)) + " TTC restent dus) et la reprise n'est pas écrite : le client ne peut pas décider seul de rendre la marchandise et de réduire la facture : tant que vous n'avez rien accepté, la facture reste due (article 1193).");
    else if (impayee) add("facture", "info", "La facture est en partie impayée : l'avoir réduit ce qui reste dû, sans effacer le reste. Relancez le solde normalement.");
    else add("facture", "ok", "La facture est payée : l'avoir crée une créance du client, à régler selon le mode choisi.");

    // 10. Imposition
    if (x.imposition === "cga") add("imposition", "warn", "Une clause de reprise imposée par le client, sans frais et sans limite, peut créer un déséquilibre significatif : l'article L442-1, I, 2° engage la responsabilité de son auteur. Dans un arrêt non publié du 31 mars 2021 (pourvoi 19-15.913), la Cour de cassation a cassé l'arrêt qui ordonnait une reprise d'invendus prévue au contrat-cadre sans rechercher si la clause était licite au regard de ce texte, alors dans sa version ancienne (article L442-6). Négociez le taux, l'état et le délai avant d'accepter.");
    else add("imposition", "ok", "Vous reprenez à la demande du client, sans clause imposée : c'est un accord ordinaire.");

    var nbOk = 0, nbWarn = 0, nbBad = 0, nbInfo = 0;
    c.forEach(function (p) { if (p.statut === "ok") nbOk++; else if (p.statut === "warn") nbWarn++; else if (p.statut === "bad") nbBad++; else nbInfo++; });
    var etat = nbBad > 0 ? "bad" : nbWarn > 0 ? "warn" : "ok";
    var verdict;
    if (!genereAvoir) verdict = "Aucune pièce rendue : rien à calculer.";
    else if (nbBad > 0) verdict = "Reprise bloquée : " + pluriel(nbBad, "point bloquant", "points bloquants") + " à traiter avant de reprendre la marchandise.";
    else if (nbWarn > 0) verdict = "Reprise possible sous conditions : " + pluriel(nbWarn, "point") + " à revoir.";
    else verdict = "Reprise cadrée : accord, frais et avoir sont en ordre.";
    var niveau = !genereAvoir ? "Sans objet" : nbBad > 0 ? "Bloquée" : nbWarn > 0 ? "À cadrer" : "Cadrée";

    // Clause type
    var pc = [];
    pc.push("Retour de marchandise. Aucune marchandise livrée conforme ne peut être retournée sans l'accord écrit préalable de [fournisseur]. Les articles standard du catalogue, neufs, non déballés et dans leur emballage d'origine, peuvent être repris sur demande écrite du client dans un délai de [30] jours à compter de la livraison. Les articles fabriqués, modifiés ou achetés à la demande du client ne sont ni repris ni échangés.");
    pc.push("La reprise donne lieu à un avoir calculé sur le prix hors taxes facturé, diminué de frais de remise en stock de [" + (x.T > 0 ? fmtNum(x.T) : "15") + "] % et, si les articles sont déballés ou incomplets, d'une décote fixée après contrôle à réception. Le transport retour est à la charge du client, sauf accord contraire écrit.");
    pc.push("L'avoir rappelle le numéro et la date de la facture initiale, indique le montant hors taxes et la TVA, et " + (x.reglement === "rembourser" ? "est remboursé dans un délai de [30] jours après le contrôle des articles repris" : x.reglement === "compenser" ? "se déduit des sommes dues par le client au titre de la facture initiale" : "s'impute sur les commandes passées dans un délai de [12] mois ; il n'est pas remboursable") + ". Les articles défectueux ou non conformes relèvent de la procédure de réclamation, et non du présent article.");
    var clause = pc.join(" ");

    // Actions
    var actions = [];
    if (!genereAvoir) actions.push("Saisissez le nombre de pièces rendues pour obtenir l'avoir.");
    else {
      c.forEach(function (p) {
        if (p.statut !== "bad" && p.statut !== "warn") return;
        if (p.id === "fondement" && x.fondement === "defaut") actions.push("Traitez le défaut comme une réclamation : constat écrit, photos, délai de réponse.");
        if (p.id === "fondement" && x.fondement === "clause") actions.push("Relisez la clause de retour avant de répondre au client.");
        if (p.id === "accord") actions.push("Envoyez le courrier ci-dessous et attendez la réponse écrite du client avant la reprise.");
        if (p.id === "nature") actions.push("Refusez la reprise au prix de vente, ou proposez une valeur matière écrite.");
        if (p.id === "etat") actions.push("Faites constater l'état des pièces à réception, avec photos, et écrivez la décote dans l'accord.");
        if (p.id === "clause") actions.push("Ajoutez la clause ci-dessous à vos devis et à vos CGV.");
        if (p.id === "couverture") actions.push("Relevez le taux plancher de " + fmtPct(plancherTaux) + " et fixez des frais au moins égaux, ou acceptez de perdre la différence.");
        if (p.id === "reglement") actions.push("Choisissez le mode de règlement dans l'accord : imputation avec une durée, remboursement avec un délai, ou déduction sur la facture due.");
        if (p.id === "facture") actions.push("Gardez la facture due : le client ne déduit rien tant que l'avoir n'est pas émis.");
        if (p.id === "imposition") actions.push("Négociez le taux de frais, l'état et le délai avant d'accepter la clause du client.");
      });
      actions.push("Émettez l'avoir seulement après contrôle des pièces reçues, avec le numéro et la date de la facture initiale.");
    }

    // Courrier
    var m = [];
    m.push("Objet : facture n° [numéro] du [date], proposition de reprise de " + (x.R > 0 ? pluriel(x.R, "article") : "marchandise"));
    m.push("Madame, Monsieur,");
    if (x.fondement === "defaut") m.push("Nous avons bien noté votre signalement. Avant toute reprise, nous vous demandons des photos et la description du défaut. Si la reprise est retenue, elle se fera selon les conditions ci-dessous.");
    else m.push("Vous nous demandez de reprendre " + pluriel(x.R, "article") + " livrés sur la facture n° [numéro] du [date]. Notre contrat ne prévoit pas de droit de retour pour une marchandise conforme. Nous pouvons néanmoins l'accepter aux conditions suivantes.");
    m.push("1. Valeur des articles : " + pluriel(x.R, "article") + " à " + fmtEur(x.P) + " HT, soit " + fmtEur(brut) + " HT. 2. Frais de remise en stock : " + fmtPct(tauxEff) + ", soit " + fmtEur(frais) + " HT. " + (decoteMontant > 0 ? "3. Décote pour l'état : " + fmtEur(decoteMontant) + " HT, après contrôle. " : "") + "Avoir proposé : " + fmtEur(avoirHt) + " HT, TVA " + fmtEur(avoirTva) + ", soit " + fmtEur(avoirTtc) + " TTC, " + (x.reglement === "rembourser" ? "remboursé après contrôle des articles" : x.reglement === "compenser" ? "déduit de la facture ci-dessus" : "imputé sur votre prochaine commande") + ".");
    m.push("Les articles doivent nous parvenir neufs, dans leur emballage d'origine, à vos frais, sous " + "[8]" + " jours. L'avoir est émis après contrôle. Sans votre réponse écrite à ces conditions, nous ne reprendrons pas la marchandise et la facture reste due.");
    m.push("Bien cordialement,");
    m.push("[Nom, fonction, société]");
    var message = m.join("\n\n");

    var recap = [
      "Calculateur d'avoir de reprise (hypothèses à adapter)",
      "Fondement : " + LABEL_SETS.fondement[x.fondement] + " · accord : " + LABEL_SETS.accord[x.accord],
      "Marchandise : " + LABEL_SETS.nature[x.nature] + " · état : " + LABEL_SETS.etat[x.etat],
      "Facture : " + pluriel(x.Q, "article") + " à " + fmtEur(x.P) + " HT, soit " + fmtEur(facture) + " HT et " + fmtEur(factureTtc) + " TTC (TVA " + fmtPct(x.tva) + "), déjà payé " + fmtEur(x.paye),
      "Rendu : " + pluriel(x.R, "article") + " pour " + fmtEur(brut) + " HT" + (x.clamped ? " (ramené à la quantité facturée)" : ""),
      "Frais de restockage : " + fmtPct(tauxEff) + ", soit " + fmtEur(frais) + " · décote : " + fmtEur(decoteMontant),
      "Avoir : " + fmtEur(avoirHt) + " HT, TVA " + fmtEur(avoirTva) + ", " + fmtEur(avoirTtc) + " TTC",
      soldeLabel,
      "Coûts de la reprise : " + fmtEur(coutsTotal) + " (réception " + fmtEur(coutReception) + ", transport " + fmtEur(coutTransport) + ", immobilisation " + fmtEur(coutImmo) + ") · taux plancher " + fmtPct(plancherTaux),
      "Conservé après coûts : " + fmtEur(net) + " · marge d'origine sur ces pièces : " + fmtEur(margeOrigine),
      "Contrôle : " + pluriel(nbBad, "point bloquant", "points bloquants") + ", " + pluriel(nbWarn, "point") + " à revoir",
      "Verdict : " + verdict
    ].join("\n");

    return {
      x: x, controles: c, nbOk: nbOk, nbWarn: nbWarn, nbBad: nbBad, nbInfo: nbInfo, etat: etat, verdict: verdict, niveau: niveau,
      facture: facture, factureTtc: factureTtc, brut: brut, decote: decote, decoteMontant: decoteMontant, tauxEff: tauxEff, frais: frais,
      fraisRetenus: fraisRetenus, avoirHt: avoirHt, avoirTva: avoirTva, avoirTtc: avoirTtc, plancherAvoir: plancher,
      reprise: reprise, coutReception: coutReception, coutTransport: coutTransport, coutImmo: coutImmo, coutsTotal: coutsTotal, plancherTaux: plancherTaux, margeOrigine: margeOrigine,
      net: net, ratio: ratio, solde: solde, soldeLabel: soldeLabel, impayee: impayee,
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
  DECOTE_NATURE,
  DECOTE_ETAT,
  computeReprise,
  normalize,
  fmtNum,
  fmtEur,
  fmtPct,
  dec,
  round2,
  pluriel,
  clampNum,
};
