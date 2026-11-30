/* eslint-disable */
// @ts-nocheck

  var SLUG = "verificateur-obligation-moyens-resultat";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "engagement", label: "Ce que promet le devis" },
    { id: "coherence", label: "Conditions générales et promesse du devis" },
    { id: "alea", label: "Part d'aléa" },
    { id: "donnees", label: "Données fournies par le client" },
    { id: "maitrise", label: "Maîtrise de l'exécution" },
    { id: "securite", label: "Sécurité des personnes" },
    { id: "preuve", label: "Preuve de ce que vous avez fait" },
    { id: "plafond", label: "Plafond de responsabilité (article 1170)" },
    { id: "previsible", label: "Dommage prévisible (article 1231-3)" },
    { id: "incident", label: "Réclamation en cours" }
  ];
  var LABEL_SETS = {
    prestation: {
      fourniture: "Vente ou fourniture de produits",
      fabrication: "Fabrication sur mesure",
      installation: "Installation ou pose",
      maintenance: "Maintenance ou réparation",
      transport: "Transport ou livraison",
      conseil: "Conseil, étude ou diagnostic",
      logiciel: "Développement ou intégration logicielle"
    },
    engagement: {
      resultat: "Le devis promet un résultat chiffré (performance, délai, valeur mesurable)",
      moyens: "Le devis décrit des moyens (visites, heures, compétences, méthode)",
      rien: "Le devis ne dit rien sur la nature de l'engagement"
    },
    alea: {
      faible: "Faible : le résultat dépend surtout de votre travail",
      moyen: "Moyen : quelques facteurs vous échappent",
      fort: "Fort : le résultat dépend de beaucoup de choses hors de votre main"
    },
    donnees: {
      non: "Le client ne fournit rien dont dépend le résultat",
      verifiees: "Le client fournit des données ou des plans, et vous les avez vérifiés",
      brutes: "Le client fournit des données ou des plans, repris tels quels"
    },
    maitrise: {
      totale: "Vous maîtrisez toute l'exécution",
      partage: "D'autres intervenants touchent au même ouvrage",
      faible: "Le client ou des tiers gardent la main sur une partie décisive"
    },
    securite: {
      non: "Non, la prestation ne touche pas la sécurité des personnes",
      oui: "Oui, un défaut peut blesser quelqu'un"
    },
    clauseQualif: {
      aucune: "Rien dans vos conditions générales",
      moyens: "Vos conditions disent « obligation de moyens »",
      resultat: "Vos conditions disent « obligation de résultat »"
    },
    clauseLimite: {
      aucune: "Aucun plafond de responsabilité",
      plafond: "Un plafond en pourcentage du prix",
      exclusion: "Une exclusion totale de responsabilité"
    },
    essentielle: {
      oui: "Oui, le plafond touche ce que le client achète vraiment",
      non: "Non, il porte sur un point accessoire"
    },
    preuve: {
      completes: "Rapports, mesures, photos et procès-verbal datés",
      partielles: "Quelques éléments, pas tout",
      aucune: "Rien d'écrit"
    },
    incident: {
      aucun: "Aucune réclamation, vous préparez le devis",
      resultat: "Le client dit que le résultat promis n'est pas atteint",
      dommage: "Le client dit avoir subi un dommage (panne, casse, perte)"
    }
  };
  var DEFAULTS = {
    prestation: "installation", engagement: "resultat", alea: "faible", donnees: "verifiees", maitrise: "partage",
    securite: "non", clauseQualif: "moyens", clauseLimite: "plafond", essentielle: "oui", preuve: "partielles", incident: "resultat",
    prix: "38500", prejudice: "9200", plafondPct: "20"
  };
  var QUALIF_LABELS = {
    resultat: "Obligation de résultat probable",
    grise: "Zone grise : qualification incertaine",
    moyens: "Obligation de moyens probable"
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
    x.P = clampNum(x.prix, 0, 1000000000, 0);
    x.R = clampNum(x.prejudice, 0, 1000000000, 0);
    x.pct = clampNum(x.plafondPct, 0, 1000, 0);
    return x;
  }

  function scoreQualif(x) {
    var s = 0;
    s += { resultat: 3, moyens: -3, rien: 0 }[x.engagement];
    s += { fourniture: 2, fabrication: 2, transport: 2, installation: 1, maintenance: 0, conseil: -2, logiciel: -1 }[x.prestation];
    s += { faible: 1, moyen: 0, fort: -2 }[x.alea];
    s += { non: 1, verifiees: 0, brutes: -1 }[x.donnees];
    s += { totale: 1, partage: -1, faible: -2 }[x.maitrise];
    s += { resultat: 1, moyens: -1, aucune: 0 }[x.clauseQualif];
    return s;
  }

  function computeObligation(raw) {
    var x = normalize(raw);
    var incomplet = !(x.P > 0);
    var score = scoreQualif(x);
    var qualif = score >= 3 ? "resultat" : score <= -3 ? "moyens" : "grise";
    var securiteResultat = x.securite === "oui" && ["installation", "maintenance", "fabrication", "fourniture"].indexOf(x.prestation) >= 0;
    var reclamation = x.incident !== "aucun";
    var plafondMontant = x.clauseLimite === "plafond" ? round2(x.P * x.pct / 100) : x.clauseLimite === "exclusion" ? 0 : null;
    var clauseFragile = x.clauseLimite !== "aucune" && x.essentielle === "oui" && (x.clauseLimite === "exclusion" || x.pct < 10);
    var expoAvec = 0, expoSans = 0;
    if (reclamation) {
      expoSans = round2(x.R);
      expoAvec = plafondMontant === null ? expoSans : round2(Math.min(x.R, plafondMontant));
    }
    var expoProbable = clauseFragile ? expoSans : expoAvec;
    var ratio = x.P > 0 ? round2(x.R / x.P * 100) : 0;

    var c = [];
    var add = function (id, statut, texte) {
      var p = POINTS.filter(function (q) { return q.id === id; })[0];
      c.push({ id: id, point: p.label, statut: statut, texte: texte });
    };

    // 1. Engagement
    if (x.engagement === "resultat") add("engagement", "info", "Le devis promet un résultat chiffré. C'est ce chiffre que le client vous opposera : s'il n'est pas atteint, il n'a pas à prouver une faute, c'est à vous de prouver une force majeure (article 1231-1).");
    else if (x.engagement === "moyens") add("engagement", "ok", "Le devis décrit des moyens. En cas de problème, le client devra en principe montrer que vous n'avez pas fait ce qu'un professionnel normalement compétent aurait fait.");
    else add("engagement", "warn", "Rien n'est écrit sur la nature de l'engagement. Le juge qualifiera lui-même, en regardant l'aléa, le rôle du client et ce que vous laissiez espérer. Écrivez-le dans le devis.");

    // 2. Cohérence
    if (x.engagement === "resultat" && x.clauseQualif === "moyens") add("coherence", "warn", "Vos conditions générales parlent d'obligation de moyens, mais le devis promet un chiffre. En cas de discordance, les conditions particulières l'emportent sur les conditions générales (article 1119, alinéa 3) : ne comptez pas sur la clause générale.");
    else if (x.engagement === "moyens" && x.clauseQualif === "resultat") add("coherence", "warn", "Vos conditions générales annoncent une obligation de résultat alors que le devis décrit des moyens. Retirez cette phrase ou précisez sur quoi porte le résultat : elle peut se retourner contre vous.");
    else if (x.engagement === "rien" && x.clauseQualif === "aucune") add("coherence", "warn", "Ni le devis ni vos conditions ne disent rien. Ajoutez une phrase simple qui sépare ce que vous garantissez (un chiffre, un délai) de ce que vous faites au mieux.");
    else add("coherence", "ok", "Le devis et vos conditions générales ne se contredisent pas sur la nature de l'engagement.");

    // 3. Aléa
    if (qualif === "resultat" && x.alea === "fort") add("alea", "warn", "Vous promettez un résultat alors que beaucoup de facteurs vous échappent. Limitez la promesse à ce que vous contrôlez, ou écrivez les conditions dans lesquelles le chiffre est garanti.");
    else if (x.alea === "fort") add("alea", "info", "Aléa fort : c'est l'argument principal pour une obligation de moyens. Décrivez dans le devis ce qui ne dépend pas de vous.");
    else if (x.alea === "moyen") add("alea", "info", "Aléa moyen : nommez dans le devis les deux ou trois facteurs qui vous échappent, pour que le juge les voie.");
    else add("alea", "info", "Aléa faible : si le résultat n'est pas atteint, il sera difficile de soutenir que ce n'était pas de votre fait.");

    // 4. Données
    if (x.donnees === "brutes") add("donnees", "warn", "Le résultat dépend de données du client reprises sans contrôle. Vérifiez-les ou écrivez qu'elles sont des hypothèses fournies par le client. Votre devoir d'information et de conseil reste entier (article 1112-1).");
    else if (x.donnees === "verifiees") add("donnees", "ok", "Les données du client sont vérifiées. Gardez une trace de ce contrôle et listez-les dans le devis comme hypothèses.");
    else add("donnees", "info", "Le client ne fournit rien dont dépend le résultat : vous en portez seul la responsabilité.");

    // 5. Maîtrise
    if (x.maitrise !== "totale" && x.engagement === "resultat") add("maitrise", "warn", "D'autres mains touchent à l'ouvrage. La Cour de cassation exige que le juge explique pourquoi il retient une obligation de résultat quand le prestataire ne maîtrise pas tous les éléments (Cass. com., 12 mai 2021, n° 19-18.593). Délimitez votre périmètre dans le devis.");
    else if (x.maitrise === "faible") add("maitrise", "info", "Le client ou des tiers gardent la main sur une partie décisive : argument pour une obligation de moyens, à écrire noir sur blanc.");
    else if (x.maitrise === "partage") add("maitrise", "info", "Plusieurs intervenants : précisez dans le devis où commence et où s'arrête votre lot.");
    else add("maitrise", "ok", "Vous maîtrisez l'exécution : personne d'autre ne pourra être mis en cause à votre place.");

    // 6. Sécurité
    if (securiteResultat) add("securite", "warn", "Sur la sécurité d'un équipement, la Cour de cassation retient une obligation de résultat pour le mainteneur (Cass. 3e civ., 5 novembre 2020, n° 19-10.857). Écrivez les contrôles de sécurité faits et datés à chaque intervention.");
    else if (x.securite === "oui") add("securite", "warn", "La prestation touche la sécurité des personnes. Les juges sont plus exigeants sur ce point : décrivez les vérifications faites et les consignes remises.");
    else add("securite", "ok", "La prestation ne touche pas la sécurité des personnes.");

    // 7. Preuve
    if (x.preuve === "aucune") add("preuve", "bad", qualif === "moyens" ? "Rien d'écrit : même en obligation de moyens, vous ne pourrez pas montrer ce que vous avez fait, et le juge peut présumer une faute quand le désordre persiste après votre intervention (Cass. 1re civ., 11 mai 2022, n° 20-19.732)." : "Rien d'écrit : vous ne pourrez ni montrer ce que vous avez fait, ni établir une cause étrangère. Commencez par dater et décrire ce qui existe.");
    else if (x.preuve === "partielles") add("preuve", "warn", "Quelques éléments seulement. Complétez avec un compte rendu daté de chaque intervention, les mesures faites et les échanges avec le client.");
    else add("preuve", "ok", qualif === "resultat" ? "Les preuves sont complètes. En obligation de résultat, elles ne suffisent pas à vous exonérer, mais elles servent à montrer une cause étrangère ou une faute du client." : "Les preuves sont complètes : elles répondent à l'accusation de faute.");

    // 8. Plafond
    if (x.clauseLimite === "aucune") add("plafond", "info", "Aucun plafond : vous répondez de tout le dommage prévisible lors de la conclusion du contrat (article 1231-3).");
    else if (x.clauseLimite === "exclusion") add("plafond", x.essentielle === "oui" ? "bad" : "warn", x.essentielle === "oui" ? "Une exclusion totale sur ce que le client achète vraiment prive l'obligation essentielle de sa substance : la clause est réputée non écrite (article 1170, et déjà Cass. com., 22 octobre 1996, n° 93-18.632, Chronopost)." : "Une exclusion totale reste fragile. Préférez un plafond chiffré, en pourcentage du prix.");
    else if (x.essentielle === "oui" && x.pct < 10) add("plafond", "bad", "Un plafond de " + fmtPct(x.pct) + " du prix sur l'obligation essentielle risque d'être jugé dérisoire et réputé non écrit (article 1170). Repère de prudence de l'outil : au moins 25 % du prix, ou le prix entier.");
    else if (x.essentielle === "oui" && x.pct < 25) add("plafond", "warn", "Plafond de " + fmtPct(x.pct) + " du prix, soit " + fmtEur(plafondMontant) + ", sur l'obligation essentielle. Il n'est pas forcément dérisoire, mais il sera discuté. Repère de prudence de l'outil : 25 % ou plus.");
    else if (x.pct < 10) add("plafond", "warn", "Plafond de " + fmtPct(x.pct) + " du prix, soit " + fmtEur(plafondMontant) + ". Il porte sur un point accessoire, mais un plafond aussi bas ressemble à une exclusion : il sera discuté.");
    else add("plafond", "ok", "Plafond de " + fmtPct(x.pct) + " du prix, soit " + fmtEur(plafondMontant) + ". Il ne vide pas l'obligation de sa substance. Il tombe en cas de faute lourde ou dolosive.");

    // 9. Prévisible
    if (!reclamation) add("previsible", "info", "Pas de réclamation. Indiquez dans le devis l'usage prévu par le client : c'est ce qui rend un dommage prévisible ou non.");
    else if (x.R > x.P && x.P > 0) add("previsible", "warn", "Le montant réclamé (" + fmtEur(x.R) + ") dépasse le prix (" + fmtEur(x.P) + "). Vérifiez ce qui était prévisible lors de la conclusion du contrat : hors faute lourde ou dolosive, le reste n'est pas dû (article 1231-3).");
    else add("previsible", "ok", "Le montant réclamé représente " + fmtPct(ratio) + " du prix. Demandez quand même le détail : chaque poste doit être prouvé et prévisible.");

    // 10. Incident
    if (x.incident === "aucun") add("incident", "info", "Aucune réclamation : c'est le bon moment pour écrire la nature de l'engagement et le plafond dans le devis.");
    else if (x.incident === "dommage" && x.preuve === "aucune") add("incident", "bad", "Un dommage est allégué et vous n'avez aucune trace écrite. Prévenez votre assureur, demandez une constatation contradictoire et ne reconnaissez rien par écrit avant.");
    else if (x.incident === "dommage") add("incident", "warn", "Un dommage est allégué. Prévenez votre assureur de responsabilité civile, proposez une constatation contradictoire et demandez le détail chiffré.");
    else add("incident", "warn", "Le client dit que le résultat n'est pas atteint. Proposez une mesure contradictoire, avec la méthode prévue au devis, avant toute discussion d'argent.");

    var nbOk = 0, nbWarn = 0, nbBad = 0, nbInfo = 0;
    c.forEach(function (p) { if (p.statut === "ok") nbOk++; else if (p.statut === "warn") nbWarn++; else if (p.statut === "bad") nbBad++; else nbInfo++; });
    var etat = nbBad > 0 ? "bad" : nbWarn > 0 ? "warn" : "ok";
    var verdict;
    if (incomplet) verdict = "Indiquez le prix HT de la commande pour calculer le plafond et l'exposition.";
    else if (nbBad > 0) verdict = "À reprendre avant de répondre au client : " + pluriel(nbBad, "point bloquant", "points bloquants") + ", " + pluriel(nbWarn, "point à revoir", "points à revoir") + ".";
    else if (nbWarn > 0) verdict = "Défendable, avec " + pluriel(nbWarn, "point à revoir", "points à revoir") + ".";
    else verdict = "Le dossier est cohérent : l'engagement est écrit, prouvé et plafonné sans excès.";

    var preuveCharge = qualif === "resultat" ? "Le client prouve que le résultat promis n'est pas atteint. Vous ne vous en sortez qu'en prouvant une force majeure, ou une faute du client ou d'un tiers qui en a les caractères." : qualif === "moyens" ? "Le client doit prouver que vous n'avez pas agi comme un professionnel compétent. Si le désordre persiste après votre intervention, le juge peut toutefois présumer la faute." : "Tout dépendra de ce que le devis promettait. Préparez-vous comme si le juge retenait le résultat sur les chiffres écrits, et les moyens sur le reste.";

    var actions = [];
    if (x.engagement !== "moyens") actions.push("Relisez le devis ligne par ligne et soulignez chaque chiffre promis : débit, rendement, délai, tolérance, disponibilité. Chacun peut devenir une obligation de résultat.");
    if (x.engagement === "moyens") actions.push("Vérifiez qu'aucune ligne du devis, aucun courriel commercial ni aucune fiche produit ne promet un chiffre que vous n'avez pas écrit comme garanti.");
    if (x.engagement === "resultat" && x.clauseQualif === "moyens") actions.push("Ne répondez pas au client en invoquant la phrase « obligation de moyens » de vos conditions générales : le devis l'emporte (article 1119). Cherchez plutôt une cause étrangère ou une donnée fausse du client.");
    if (x.donnees === "brutes") actions.push("Listez les données reçues du client (plans, cotes, débits, volumes) et écrivez-les dans le devis comme hypothèses de calcul.");
    if (x.maitrise !== "totale") actions.push("Ajoutez au devis une ligne « Limites de la prestation » qui nomme les lots des autres intervenants.");
    if (securiteResultat || x.securite === "oui") actions.push("Faites signer ou envoyez par écrit, à chaque intervention, la liste des contrôles de sécurité réalisés.");
    if (x.preuve !== "completes") actions.push("Rassemblez dès aujourd'hui les comptes rendus, photos datées, mesures et courriels. Ce que vous n'avez pas écrit à l'époque ne se reconstitue pas.");
    if (clauseFragile) actions.push("Remplacez la clause actuelle par un plafond chiffré qui ne vide pas l'engagement : par exemple le prix HT de la commande.");
    if (x.clauseLimite === "aucune") actions.push("Ajoutez un plafond chiffré pour les prochains devis, avec l'exclusion des dommages indirects et une réserve pour la faute lourde ou dolosive.");
    if (reclamation) actions.push("Proposez au client une constatation contradictoire, avec date, méthode et présents, avant de parler d'indemnité.");
    if (x.incident === "dommage") actions.push("Déclarez le sinistre à votre assureur de responsabilité civile professionnelle dans le délai de votre contrat d'assurance.");
    if (reclamation && x.R > 0) actions.push("Demandez au client le détail chiffré des " + fmtEur(x.R) + " réclamés, poste par poste, avec les justificatifs.");
    if (actions.length < 2) actions.push("Gardez ce récapitulatif dans le dossier du client, avec la date du jour.");

    var pctClause = x.clauseLimite === "plafond" && x.pct >= 10 ? x.pct : 100;
    var montantClause = round2(x.P * pctClause / 100);
    var lignesResultat = x.engagement === "resultat" || qualif === "resultat";
    var clause = "Nature de l'engagement. " + (lignesResultat
      ? "Le prestataire garantit les seuls résultats chiffrés suivants : [résultat, valeur, méthode et conditions de mesure]. Ces résultats supposent l'exactitude des données fournies par le client, listées en annexe. Pour tout le reste de la prestation, le prestataire est tenu d'apporter les soins et la compétence d'un professionnel."
      : "Le prestataire s'engage à exécuter la prestation avec les soins et la compétence d'un professionnel, selon la méthode décrite au devis. Il ne garantit pas un résultat déterminé, sauf mention chiffrée expresse dans le devis.") + "\n" +
      "Limites de la prestation. Ne sont pas compris : [lots et interventions d'autres entreprises, équipements existants, données non vérifiées]." + "\n" +
      "Responsabilité. Sauf faute lourde ou dolosive, la responsabilité du prestataire est limitée aux dommages prévisibles lors de la conclusion du contrat et plafonnée à " + fmtNum(pctClause) + " % du prix HT de la commande" + (x.P > 0 ? ", soit " + fmtEur(montantClause) : "") + ". Ce plafond ne s'applique pas aux dommages corporels." + "\n" +
      "Réclamation. Toute réclamation sur un résultat garanti est faite par écrit et donne lieu à une mesure contradictoire, selon la méthode prévue au devis, avant toute retenue sur le prix.";

    var objet, corps;
    if (x.incident === "aucun") {
      objet = "Objet : ce que nous garantissons dans notre devis";
      corps = "Bonjour,\n\nAvant signature, nous précisons ce que notre devis garantit. " + (lignesResultat ? "Les résultats chiffrés indiqués dans le devis sont garantis dans les conditions de mesure qui y figurent, à partir des données que vous nous avez transmises." : "Nous nous engageons sur la méthode et les moyens décrits, sans garantir un résultat chiffré qui dépend aussi d'éléments hors de notre intervention.") + " Notre responsabilité est plafonnée à " + fmtNum(pctClause) + " % du prix HT, hors faute lourde ou dolosive et hors dommages corporels.\n\nN'hésitez pas à nous demander de préciser un point avant de signer.\n\nCordialement,";
    } else if (x.incident === "resultat") {
      objet = "Objet : votre réclamation sur le résultat de notre prestation";
      corps = "Bonjour,\n\nNous avons bien reçu votre réclamation. Nous vous proposons une mesure contradictoire sur place, selon la méthode prévue au devis, en présence d'une personne de votre équipe. Merci de nous indiquer deux créneaux.\n\n" + (x.R > 0 ? "Vous évoquez un montant de " + fmtEur(x.R) + ". Pour l'examiner, merci de nous transmettre le détail poste par poste et les justificatifs. " : "") + "Nous vous répondrons sur le fond après la mesure. Ce courrier ne vaut pas reconnaissance de responsabilité.\n\nCordialement,";
    } else {
      objet = "Objet : le dommage que vous nous signalez";
      corps = "Bonjour,\n\nNous avons bien reçu votre signalement. Nous en informons notre assureur et vous proposons une constatation contradictoire sur place, avant toute réparation ou remplacement, sauf urgence de sécurité. Merci de conserver les pièces et de prendre des photos datées.\n\n" + (x.R > 0 ? "Vous évoquez un montant de " + fmtEur(x.R) + ". Merci de nous en transmettre le détail et les justificatifs. " : "") + "Ce courrier ne vaut pas reconnaissance de responsabilité.\n\nCordialement,";
    }
    var message = objet + "\n\n" + corps;

    var plafondLabel = plafondMontant === null ? "Aucun plafond" : x.clauseLimite === "exclusion" ? "Exclusion totale" : fmtEur(plafondMontant);
    var recap = "Prestation : " + LABEL_SETS.prestation[x.prestation] + "\n" +
      "Engagement écrit : " + LABEL_SETS.engagement[x.engagement] + "\n" +
      "Qualification probable : " + QUALIF_LABELS[qualif] + " (indice " + score + ")\n" +
      "Charge de la preuve : " + preuveCharge + "\n" +
      "Prix de la commande : " + fmtEur(x.P) + " ; montant réclamé : " + fmtEur(x.R) + " ; plafond : " + plafondLabel + "\n" +
      "Exposition avec la clause : " + fmtEur(expoAvec) + " ; si la clause est écartée : " + fmtEur(expoSans) + "\n" +
      "Points : " + nbBad + " bloquant(s), " + nbWarn + " à revoir\n" +
      "Verdict : " + verdict + "\n" +
      "Résultat indicatif, pas un conseil juridique.";

    return {
      x: x, incomplet: incomplet, score: score, qualif: qualif, qualifLabel: QUALIF_LABELS[qualif], securiteResultat: securiteResultat,
      plafondMontant: plafondMontant, plafondLabel: plafondLabel, clauseFragile: clauseFragile,
      expoAvec: expoAvec, expoSans: expoSans, expoProbable: expoProbable, ratio: ratio,
      expoAvecLabel: fmtEur(expoAvec), expoSansLabel: fmtEur(expoSans), expoProbableLabel: fmtEur(expoProbable),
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
  QUALIF_LABELS,
  computeObligation,
  scoreQualif,
  normalize,
  fmtNum,
  fmtEur,
  fmtPct,
  dec,
  pluriel,
  round2,
};
