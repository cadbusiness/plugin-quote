/* eslint-disable */
// @ts-nocheck


  var SLUG = "verificateur-questionnaire-anticorruption-fournisseur";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "seuils", label: "Seuils de l'article 17 (client)" },
    { id: "identite", label: "Identification et bénéficiaires effectifs" },
    { id: "signataire", label: "Signature du questionnaire" },
    { id: "codeConduite", label: "Code de conduite" },
    { id: "cadeaux", label: "Règle sur les cadeaux et invitations" },
    { id: "cadeauMontant", label: "Cadeau habituel et plafond du client" },
    { id: "intermediaires", label: "Intermédiaires et commissions" },
    { id: "acteursPublics", label: "Relations avec des acteurs publics" },
    { id: "antecedents", label: "Poursuites et condamnations" },
    { id: "sousTraitants", label: "Sous-traitants" },
    { id: "compte", label: "Compte bancaire et paiements" },
    { id: "resiliation", label: "Clause de résiliation" },
    { id: "audit", label: "Clause d'audit" },
    { id: "formation", label: "Sensibilisation des personnes exposées" },
    { id: "delai", label: "Délai de réponse" }
  ];
  var LABEL_SETS = {
    identite: {
      complet: "Kbis récent, actionnaires et bénéficiaires effectifs prêts à transmettre",
      partiel: "Kbis prêt, bénéficiaires effectifs ou actionnaires encore à rassembler",
      refus: "Vous ne souhaitez pas communiquer vos actionnaires ou bénéficiaires effectifs"
    },
    signataire: {
      dirigeant: "Le dirigeant",
      delegue: "Une personne qui a le pouvoir d'engager l'entreprise",
      commercial: "Le commercial qui suit le dossier, sans délégation"
    },
    codeConduite: {
      diffuse: "Code de conduite écrit et remis aux salariés",
      ecrit: "Code de conduite écrit, jamais diffusé",
      aucun: "Aucun code de conduite"
    },
    cadeaux: {
      ecrite: "Règle écrite sur les cadeaux et invitations, avec un montant",
      orale: "Pratique orale, sans règle écrite",
      aucune: "Aucune règle sur les cadeaux"
    },
    intermediaires: {
      aucun: "Aucun intermédiaire dans la relation",
      contrat: "Agent ou apporteur déclaré, contrat écrit, commission documentée",
      opaque: "Agent ou apporteur sans contrat écrit, ou commission non documentée"
    },
    acteursPublics: {
      aucune: "Pas de relation avec des acteurs publics pour cette activité",
      occasionnelles: "Relations occasionnelles (marchés publics, autorisations)",
      frequentes: "Relations fréquentes avec des acteurs publics, ou export en zone exposée"
    },
    antecedents: {
      aucun: "Aucune poursuite ni condamnation",
      anciens: "Faits anciens, avec des mesures prises depuis",
      enCours: "Poursuite ou enquête en cours"
    },
    sousTraitants: {
      aucun: "Aucun sous-traitant sur ce contrat",
      declares: "Sous-traitants prévus et déclarés au client",
      nonDeclares: "Sous-traitants prévus, non déclarés"
    },
    compte: {
      france: "Compte au nom de la société, en France ou dans le pays de la prestation",
      etranger: "Compte à l'étranger, sans lien avec la prestation",
      tiers: "Paiement demandé sur plusieurs comptes ou au profit d'un tiers"
    },
    resiliation: {
      miseEnDemeure: "Résiliation pour manquement précis, après notification et délai de réponse",
      faits: "Résiliation immédiate limitée aux faits avérés ou graves",
      soupcon: "Résiliation sans indemnité sur simple soupçon"
    },
    audit: {
      pieces: "Audit sur pièces, avec préavis, frais à la charge du client",
      surPlace: "Audit sur place encadré (fréquence, préavis, frais prévus)",
      illimite: "Audit à tout moment, à vos frais"
    },
    formation: {
      forme: "Personnes en contact avec le client déjà sensibilisées",
      prevue: "Sensibilisation prévue, avec une date",
      aucune: "Aucune sensibilisation prévue"
    }
  };
  var DEFAULTS = {
    identite: "partiel",
    signataire: "dirigeant",
    codeConduite: "aucun",
    cadeaux: "orale",
    intermediaires: "contrat",
    acteursPublics: "aucune",
    antecedents: "aucun",
    sousTraitants: "declares",
    compte: "france",
    resiliation: "soupcon",
    audit: "illimite",
    formation: "prevue",
    effectifClient: "2300",
    caClientM: "900",
    montantAnnuel: "84000",
    dureeAns: "3",
    heuresReponse: "14",
    tauxHoraire: "55",
    joursMiseEnPlace: "3",
    tarifJour: "600",
    heuresSuiviAn: "11",
    commissionPct: "3",
    valeurCadeau: "180",
    plafondCadeau: "50",
    delaiDemande: "15",
    delaiNecessaire: "25"
  };
  var NUM_IDS = ["effectifClient", "caClientM", "montantAnnuel", "dureeAns", "heuresReponse", "tauxHoraire", "joursMiseEnPlace", "tarifJour", "heuresSuiviAn", "commissionPct", "valeurCadeau", "plafondCadeau", "delaiDemande", "delaiNecessaire"];
  var NUM_BOUNDS = {"effectifClient": [0, 1000000, 0], "caClientM": [0, 1000000, 0], "montantAnnuel": [0, 100000000, 0], "dureeAns": [1, 20, 1], "heuresReponse": [0, 1000, 0], "tauxHoraire": [0, 10000, 0], "joursMiseEnPlace": [0, 100, 0], "tarifJour": [0, 10000, 0], "heuresSuiviAn": [0, 1000, 0], "commissionPct": [0, 100, 0], "valeurCadeau": [0, 100000, 0], "plafondCadeau": [0, 100000, 0], "delaiDemande": [0, 365, 15], "delaiNecessaire": [0, 365, 0]};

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
  function fmtQte(n) {
    var s = fmtNum(n);
    if (s.indexOf(",") >= 0) s = s.replace(/0+$/, "");
    return s;
  }
  function fmtEur(n) { return fmtNum(n).replace(/,(\d)$/, ",$10") + " €"; }
  function fmtPct(n) { var s = fmtNum(n); if (s.indexOf(",") < 0) s += ",00"; else s = s.replace(/,(\d)$/, ",$10"); return s + " %"; }
  function pluriel(n, s, p) { return fmtQte(n) + " " + (Math.abs(n) < 2 ? s : (p || s + "s")); }
  function clampNum(v, min, max, def) {
    var n = dec(v);
    if (!isFinite(n)) return def;
    return Math.min(max, Math.max(min, n));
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
    ["effectifClient", "dureeAns", "delaiDemande", "delaiNecessaire"].forEach(function (k) { x[k] = Math.round(x[k]); });
    ["heuresReponse", "joursMiseEnPlace", "heuresSuiviAn"].forEach(function (k) { x[k] = Math.round(x[k] * 2) / 2; });
    ["caClientM", "montantAnnuel", "tauxHoraire", "tarifJour", "commissionPct", "valeurCadeau", "plafondCadeau"].forEach(function (k) { x[k] = round2(x[k]); });
    return x;
  }

  var TEXTES = {
    identite: {
      complet: ["ok", "Vos pièces d'identification sont prêtes. Joignez-les dès le premier envoi."],
      partiel: ["warn", "Rassemblez la liste de vos actionnaires et bénéficiaires effectifs, telle que déclarée au registre. Envoyez le Kbis sans attendre."],
      refus: ["bad", "Le refus non justifié de communiquer ces éléments est un signal d'alerte élevé pour le client. Sans ces informations, le référencement a peu de chances d'aboutir."]
    },
    signataire: {
      dirigeant: ["ok", "Le questionnaire est signé à un niveau qui engage l'entreprise."],
      delegue: ["ok", "Signature par une personne qui engage l'entreprise : gardez la trace de sa délégation."],
      commercial: ["warn", "Le questionnaire doit être signé à un niveau hiérarchique approprié. Faites-le signer par le dirigeant ou une personne qui engage l'entreprise."]
    },
    codeConduite: {
      diffuse: ["ok", "Joignez le code de conduite et dites comment il est remis aux salariés."],
      ecrit: ["warn", "Un code écrit mais jamais diffusé ne sert pas à grand chose. Remettez-le aux salariés et gardez une trace de la remise."],
      aucun: ["warn", "Une PME sous les seuils n'est pas obligée d'en avoir un. Répondez non, décrivez ce que vous faites déjà et donnez une date de mise en place."]
    },
    cadeaux: {
      ecrite: ["ok", "Votre règle sur les cadeaux est écrite. Vérifiez qu'elle n'est pas moins stricte que celle du client."],
      orale: ["warn", "Une pratique orale ne se montre pas. Écrivez une règle courte, avec un montant, pour les cadeaux offerts et reçus."],
      aucune: ["warn", "Fixez une règle écrite sur les cadeaux et invitations, offerts comme reçus, avec un montant."]
    },
    intermediaires: {
      aucun: ["ok", "Aucun intermédiaire : dites-le clairement dans le questionnaire."],
      contrat: ["ok", "Intermédiaire déclaré avec un contrat écrit : indiquez sa mission, sa rémunération et le compte sur lequel elle est versée."],
      opaque: ["bad", "Une commission liée à l'obtention du contrat, sans contrat écrit ni documentation, est un signal d'alerte. Écrivez le contrat de l'intermédiaire avant de répondre."]
    },
    acteursPublics: {
      aucune: ["ok", "Pas de relation avec des acteurs publics pour cette activité."],
      occasionnelles: ["warn", "Décrivez ces relations (marchés, autorisations) et la façon dont vous les encadrez. Le client y sera attentif."],
      frequentes: ["warn", "Relations fréquentes avec des acteurs publics ou export en zone exposée : le client vous rangera dans un groupe plus risqué. Préparez une réponse détaillée et des règles écrites."]
    },
    antecedents: {
      aucun: ["ok", "Aucune poursuite ni condamnation à déclarer."],
      anciens: ["warn", "Déclarez les faits anciens avec les mesures prises depuis. Un antécédent assorti de mesures correctrices ne vaut pas exclusion."],
      enCours: ["bad", "Une poursuite ou une enquête en cours doit être traitée avec votre avocat avant de répondre."]
    },
    sousTraitants: {
      aucun: ["ok", "Aucun sous-traitant sur ce contrat."],
      declares: ["ok", "Sous-traitants déclarés. Attendez-vous à devoir leur transmettre les mêmes engagements."],
      nonDeclares: ["bad", "La présence de sous-traitants non déclarés est un signal d'alerte. Déclarez-les dans le questionnaire et dans le devis."]
    },
    compte: {
      france: ["ok", "Compte au nom de la société, en lien avec la prestation."],
      etranger: ["warn", "Un compte à l'étranger sans lien avec la prestation appelle une explication. Préférez un compte au nom de la société dans le pays de la prestation."],
      tiers: ["bad", "Un paiement sur plusieurs comptes ou au profit d'un tiers fait partie des cas où l'AFA écrit que le tiers doit être écarté."]
    },
    resiliation: {
      miseEnDemeure: ["ok", "Résiliation pour des manquements précis, avec un délai de réponse : rédaction équilibrée."],
      faits: ["ok", "Résiliation immédiate limitée aux faits avérés ou graves : vérifiez que les prestations réalisées restent dues."],
      soupcon: ["warn", "Une résiliation sans indemnité sur simple soupçon donne au client une sortie libre. Proposez des manquements précis, une notification écrite et un délai pour répondre."]
    },
    audit: {
      pieces: ["ok", "Audit sur pièces avec préavis et frais pour le client."],
      surPlace: ["ok", "Audit sur place encadré : prévoyez le temps d'accompagnement dans le devis."],
      illimite: ["warn", "Le principe de l'audit est normal, l'absence de limite ne l'est pas. Proposez une fréquence, un préavis, un périmètre et une règle sur les frais."]
    },
    formation: {
      forme: ["ok", "Les personnes en contact avec le client sont sensibilisées."],
      prevue: ["ok", "Sensibilisation prévue : donnez la date dans le questionnaire et tenez-la."],
      aucune: ["warn", "Prévoyez au moins une sensibilisation courte pour les commerciaux et les techniciens en contact avec le client."]
    }
  };
  var ACTIONS = {
    identite: "Rassembler le Kbis récent et la liste des actionnaires et bénéficiaires effectifs.",
    signataire: "Faire signer le questionnaire par le dirigeant ou une personne qui engage l'entreprise.",
    codeConduite: "Écrire un code de conduite court, adapté à vos activités, et le remettre aux salariés.",
    cadeaux: "Écrire une règle sur les cadeaux et invitations, avec un montant.",
    cadeauMontant: "Aligner les cadeaux offerts aux personnes du client sur le plafond de sa politique.",
    intermediaires: "Signer un contrat écrit avec l'intermédiaire et documenter sa commission.",
    acteursPublics: "Décrire par écrit les relations avec des acteurs publics et la façon dont elles sont encadrées.",
    antecedents: "Préparer avec votre avocat la réponse sur les poursuites ou condamnations.",
    sousTraitants: "Déclarer les sous-traitants prévus dans le questionnaire et dans le devis.",
    compte: "Donner un compte au nom de la société, dans le pays de la prestation.",
    resiliation: "Proposer une clause de résiliation pour manquements précis, avec notification et délai de réponse.",
    audit: "Proposer une clause d'audit avec fréquence, préavis, périmètre et règle sur les frais.",
    formation: "Organiser une sensibilisation pour les personnes en contact avec le client.",
    delai: "Demander tout de suite, par écrit, un délai de réponse supplémentaire, et envoyer les pièces déjà prêtes."
  };

  function computeQuestionnaire(raw) {
    var x = normalize(raw);
    var assujetti = x.effectifClient >= 500 && x.caClientM > 100;
    var c = [];
    var add = function (id, statut, texte) {
      var p = POINTS.filter(function (q) { return q.id === id; })[0];
      c.push({ id: id, point: p.label, statut: statut, texte: texte });
    };
    add("seuils", "info", assujetti
      ? "Le client dépasse les deux seuils (au moins 500 salariés et plus de 100 millions d'euros) : évaluer ses fournisseurs de premier rang est une obligation pour lui."
      : "Le client est sous l'un des deux seuils : la demande vient de sa politique ou de son groupe. Si le groupe, dont la mère a son siège en France, dépasse les seuils, il est concerné.");
    ["identite", "signataire", "codeConduite", "cadeaux"].forEach(function (k) { add(k, TEXTES[k][x[k]][0], TEXTES[k][x[k]][1]); });
    var ecartCadeau = round2(Math.max(0, x.valeurCadeau - x.plafondCadeau));
    if (x.valeurCadeau <= x.plafondCadeau) add("cadeauMontant", "ok", x.valeurCadeau === 0 ? "Pas de cadeau habituel." : "Votre cadeau habituel reste sous le plafond du client.");
    else if (x.plafondCadeau === 0) add("cadeauMontant", "warn", "Le client interdit les cadeaux : supprimez-les pour les personnes de chez lui.");
    else add("cadeauMontant", "warn", "Votre cadeau habituel dépasse de " + fmtEur(ecartCadeau) + " le plafond du client. Une fois son code signé, c'est un manquement.");
    ["intermediaires", "acteursPublics", "antecedents", "sousTraitants", "compte", "resiliation", "audit", "formation"].forEach(function (k) { add(k, TEXTES[k][x[k]][0], TEXTES[k][x[k]][1]); });
    var joursManquants = Math.max(0, x.delaiNecessaire - x.delaiDemande);
    if (joursManquants === 0) add("delai", "ok", "Le délai demandé vous suffit.");
    else add("delai", "warn", "Il vous manque " + pluriel(joursManquants, "jour") + ". Demandez-les tout de suite, par écrit, en envoyant ce qui est déjà prêt.");

    var nbOk = 0, nbWarn = 0, nbBad = 0, nbInfo = 0;
    c.forEach(function (p) { if (p.statut === "ok") nbOk++; else if (p.statut === "warn") nbWarn++; else if (p.statut === "bad") nbBad++; else nbInfo++; });
    var etat, niveau, verdict;
    if (nbBad > 0) {
      etat = "bad"; niveau = "Bloqué";
      verdict = "À régler avant de répondre : " + pluriel(nbBad, "point bloquant", "points bloquants") + (nbWarn > 0 ? ", " + pluriel(nbWarn, "point") + " à revoir" : "") + ".";
    } else if (nbWarn > 0) {
      etat = "warn"; niveau = "À cadrer";
      verdict = "Réponse possible après mise à niveau : " + pluriel(nbWarn, "point") + " à revoir.";
    } else {
      etat = "ok"; niveau = "Prêt";
      verdict = "Dossier prêt à envoyer : aucun point à revoir.";
    }

    var coutReponse = round2(x.heuresReponse * x.tauxHoraire);
    var coutMise = round2(x.joursMiseEnPlace * x.tarifJour);
    var coutSuivi = round2(x.heuresSuiviAn * x.tauxHoraire * x.dureeAns);
    var coutTotal = round2(coutReponse + coutMise + coutSuivi);
    var montantDuree = round2(x.montantAnnuel * x.dureeAns);
    var part = montantDuree > 0 ? round2(coutTotal / montantDuree * 100) : null;
    var commissionAn = round2(x.montantAnnuel * x.commissionPct / 100);
    var commissionTotal = round2(commissionAn * x.dureeAns);

    var actions = [];
    c.forEach(function (p) { if ((p.statut === "warn" || p.statut === "bad") && ACTIONS[p.id]) actions.push(ACTIONS[p.id]); });
    actions.push("Garder une copie datée de ce que vous avez déclaré et signé, et la noter dans le dossier.");

    var clause = "Conformité et prévention de la corruption. Chaque partie s'interdit de proposer, promettre, donner, solliciter ou accepter, directement ou par un intermédiaire, un avantage indu en lien avec le présent contrat. Le prestataire déclare avoir répondu de bonne foi au questionnaire d'évaluation du client du [date] et informe le client par écrit, dans un délai de trente jours, de tout changement significatif (actionnaires, dirigeants, intermédiaires, sous-traitants intervenant sur le contrat).";
    if (x.intermediaires === "contrat") clause += " Cette offre a été apportée par [nom], intermédiaire rémunéré par le prestataire selon un contrat écrit ; aucune autre personne n'est rémunérée au titre de ce contrat.";
    if (x.sousTraitants === "declares") clause += " Les sous-traitants prévus sont : [liste].";
    clause += "\n\nEn cas de manquement à la présente clause, le client notifie au prestataire, par écrit, les faits reprochés. Le prestataire dispose de quinze jours pour y répondre. À défaut de réponse ou de mesures satisfaisantes, le client peut résilier le contrat par lettre recommandée, sans indemnité. En cas de faits d'une particulière gravité, la résiliation peut être immédiate. Les prestations réalisées jusqu'à la date de résiliation restent dues.";
    clause += "\n\nLe client peut vérifier le respect de la présente clause par un audit sur pièces, et au plus une fois par an par un audit sur place, avec un préavis écrit de trente jours. Les frais de l'auditeur sont à la charge du client, sauf si l'audit révèle un manquement grave du prestataire. Le temps d'accompagnement du prestataire est inclus à hauteur de " + pluriel(x.heuresSuiviAn, "heure") + " par an ; au delà, il est facturé " + fmtEur(x.tauxHoraire) + " HT de l'heure.";

    var corps = [];
    corps.push("Merci pour le dossier de référencement. Nous allons le remplir en entier et le faire signer par une personne qui engage la société.");
    if (x.identite === "complet") corps.push("Vous trouverez dès aujourd'hui notre extrait Kbis, la liste de nos bénéficiaires effectifs et notre RIB.");
    else if (x.identite === "partiel") corps.push("Vous trouverez dès aujourd'hui notre extrait Kbis et notre RIB. La liste de nos bénéficiaires effectifs suivra avec le questionnaire.");
    else corps.push("Vous trouverez dès aujourd'hui notre extrait Kbis et notre RIB. Nous revenons vers vous sur la question de l'actionnariat.");
    if (joursManquants > 0) corps.push("Pour le reste, nous avons besoin d'un peu plus de temps : pouvons-nous convenir d'un retour complet sous " + pluriel(x.delaiNecessaire, "jour") + " au lieu de " + pluriel(x.delaiDemande, "jour") + " ?");
    var neg = [];
    if (x.resiliation === "soupcon") neg.push("les cas de résiliation (des manquements précis, avec un délai de réponse)");
    if (x.audit === "illimite") neg.push("la fréquence, le préavis et les frais des audits");
    if (neg.length) corps.push("Sur le projet de contrat, nous acceptons le principe de la clause anticorruption et de la clause d'audit. Nous vous proposerons une rédaction sur " + neg.join(" et sur ") + ".");
    else corps.push("Le projet de clause anticorruption nous convient sur le principe.");
    if (x.intermediaires === "contrat") corps.push("Pour votre information, ce contact nous a été apporté par notre agent commercial, [nom], sous contrat écrit. Nous le mentionnerons dans le questionnaire.");
    var message = "Objet : votre questionnaire de référencement, devis n° [numéro]\n\nBonjour [Prénom],\n\n" + corps.join("\n\n") + "\n\nBonne journée,\n[Nom]\n[Société]";

    var lignes = [
      "Client : " + fmtQte(x.effectifClient) + " salariés, " + fmtQte(x.caClientM) + " M€ de chiffre d'affaires, " + (assujetti ? "au-dessus des seuils de l'article 17" : "sous l'un des seuils de l'article 17"),
      "Devis : " + fmtEur(x.montantAnnuel) + " HT par an sur " + pluriel(x.dureeAns, "an") + ", soit " + fmtEur(montantDuree) + " HT",
      "Cadre : réponse " + fmtEur(coutReponse) + ", mise en place " + fmtEur(coutMise) + ", suivi " + fmtEur(coutSuivi) + ", total " + fmtEur(coutTotal) + " HT" + (part === null ? "" : " (" + fmtPct(part) + " du contrat)"),
      "Intermédiaire : " + LABEL_SETS.intermediaires[x.intermediaires] + (x.commissionPct > 0 ? ", commission " + fmtEur(commissionAn) + " par an, " + fmtEur(commissionTotal) + " sur la durée" : ""),
      "Cadeau : " + fmtEur(x.valeurCadeau) + " pour un plafond client de " + fmtEur(x.plafondCadeau),
      "Délai demandé : " + pluriel(x.delaiDemande, "jour") + ", délai nécessaire : " + pluriel(x.delaiNecessaire, "jour"),
      "Contrôle : " + pluriel(nbBad, "point bloquant", "points bloquants") + ", " + pluriel(nbWarn, "point") + " à revoir",
      "Verdict : " + verdict
    ];
    var recap = lignes.join("\n");

    return {
      x: x, assujetti: assujetti, controles: c, nbOk: nbOk, nbWarn: nbWarn, nbBad: nbBad, nbInfo: nbInfo, etat: etat, niveau: niveau, verdict: verdict,
      coutReponse: coutReponse, coutMise: coutMise, coutSuivi: coutSuivi, coutTotal: coutTotal, montantDuree: montantDuree, part: part,
      commissionAn: commissionAn, commissionTotal: commissionTotal, ecartCadeau: ecartCadeau, joursManquants: joursManquants,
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
  NUM_BOUNDS,
  TEXTES,
  ACTIONS,
  computeQuestionnaire,
  normalize,
  fmtNum,
  fmtQte,
  fmtEur,
  fmtPct,
  dec,
  round2,
  pluriel,
  clampNum,
};
