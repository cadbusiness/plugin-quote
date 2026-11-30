/* eslint-disable */
// @ts-nocheck

  var SLUG = "verificateur-reclamation-livraison-non-conforme";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "champ", label: "Contrat et régime applicable" },
    { id: "apparence", label: "Défaut apparent ou non" },
    { id: "reserves", label: "Réserves faites à la réception" },
    { id: "preuve", label: "Preuve de l'état à la livraison" },
    { id: "transport", label: "Recours contre le transporteur" },
    { id: "mise", label: "Réclamation écrite du client" },
    { id: "delais", label: "Délais pour agir" },
    { id: "clause", label: "Clause de contrôle à réception" },
    { id: "usage", label: "Marchandise utilisée ou transformée" },
    { id: "montant", label: "Montants réclamés" }
  ];
  var LABEL_SETS = {
    contrat: {
      vente: "Vente de marchandises entre professionnels",
      fabrication: "Fabrication à la commande entre professionnels",
      international: "Vente ou transport international",
      consommateur: "Client consommateur"
    },
    transport: {
      aucun: "Enlèvement par le client ou livraison par vos propres moyens",
      tiers: "Transporteur tiers, en France"
    },
    nature: {
      quantite: "Quantité ou référence différente de la commande",
      aspect: "Aspect, couleur, dimension ou état visible",
      usage: "Défaut qui se révèle à l'usage",
      avarie: "Casse ou perte partielle pendant le transport"
    },
    apparence: {
      oui: "Oui, un contrôle normal à la livraison l'aurait vu",
      discutable: "Discutable, il fallait déballer ou mesurer",
      non: "Non, il ne se voit qu'à l'usage ou après transformation"
    },
    reserves: {
      aucune: "Aucune, bon de livraison signé sans mention",
      generales: "Générales, du type « sous réserve de déballage »",
      precises: "Précises, écrites sur le bon de livraison",
      refus: "Marchandise refusée à la livraison"
    },
    notification: {
      aucune: "Aucune notification écrite",
      mail: "Un simple e-mail",
      lrar3: "Lettre recommandée ou acte extrajudiciaire dans les trois jours",
      lrartard: "Lettre recommandée envoyée après les trois jours",
      expertise: "Demande d'expertise dans les trois jours"
    },
    preuve: {
      bonphotos: "Bon de livraison signé et photos datées de l'état",
      bon: "Bon de livraison signé, sans photo",
      rien: "Aucun bon signé ni photo"
    },
    usage: {
      non: "Non, la marchandise est intacte",
      oui: "Oui, elle a été posée, montée ou transformée"
    },
    clauseOpposable: {
      oui: "Oui, acceptée par écrit (devis signé, conditions paraphées)",
      non: "Non, jamais communiquée ou jamais acceptée"
    }
  };
  var DEFAULTS = {
    contrat: "vente", transport: "tiers", nature: "aspect", apparence: "oui", reserves: "aucune", notification: "mail",
    preuve: "bon", usage: "non", clauseOpposable: "oui",
    prix: "18600", conteste: "3022.5", annexe: "1400", jours: "6", clauseJours: "5"
  };
  var QUALIF_LABELS = {
    apparent: "Défaut apparent de conformité",
    discutable: "Défaut apparent discutable",
    cache: "Défaut non apparent (conformité ou vice caché)",
    avarie: "Avarie de transport",
    horschamp: "Hors du champ de l'outil"
  };
  var RECEV_LABELS = {
    couverte: "Probablement couverte par la réception sans réserve",
    incertaine: "Incertaine",
    ouverte: "Ouverte au client",
    horschamp: "Non évaluée"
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
    x.C = clampNum(x.conteste, 0, 1000000000, 0);
    x.A = clampNum(x.annexe, 0, 1000000000, 0);
    x.J = Math.floor(clampNum(x.jours, 0, 20000, 0));
    x.K = Math.floor(clampNum(x.clauseJours, 0, 3650, 0));
    return x;
  }

  function computeReclamation(raw) {
    var x = normalize(raw);
    var incomplet = !(x.P > 0);
    var horschamp = x.contrat === "international" || x.contrat === "consommateur";
    var qualif;
    if (horschamp) qualif = "horschamp";
    else if (x.nature === "avarie" && x.transport === "tiers") qualif = "avarie";
    else if (x.nature === "usage" || x.apparence === "non") qualif = "cache";
    else if (x.apparence === "discutable") qualif = "discutable";
    else qualif = "apparent";

    var preuveSolide = x.preuve !== "rien";
    var recev;
    if (horschamp) recev = "horschamp";
    else if (qualif === "apparent") recev = x.reserves === "aucune" && preuveSolide ? "couverte" : x.reserves === "generales" || x.reserves === "aucune" ? "incertaine" : "ouverte";
    else if (qualif === "discutable") recev = x.reserves === "precises" || x.reserves === "refus" ? "ouverte" : "incertaine";
    else recev = "ouverte";

    var expoMax = round2(x.C + x.A);
    var expoSiReception = qualif === "apparent" || qualif === "discutable" ? 0 : expoMax;
    var expoProbable = recev === "couverte" ? 0 : expoMax;

    var transportConcerne = x.transport === "tiers" && !horschamp && (x.nature === "avarie" || x.nature === "quantite" || x.nature === "aspect");
    var recours;
    if (!transportConcerne) recours = "sansobjet";
    else if (x.notification === "lrar3" || x.notification === "expertise") recours = "preserve";
    else if (x.J <= 3) recours = "asecuriser";
    else if (x.reserves === "precises" || x.reserves === "refus") recours = "averifier";
    else recours = "eteint";
    var RECOURS_LABELS = { sansobjet: "Sans objet", preserve: "Préservé", asecuriser: "À sécuriser tout de suite", averifier: "À vérifier", eteint: "Probablement éteint" };

    var c = [];
    var add = function (id, statut, texte) {
      var p = POINTS.filter(function (q) { return q.id === id; })[0];
      c.push({ id: id, point: p.label, statut: statut, texte: texte });
    };

    if (x.contrat === "international") add("champ", "bad", "Une vente ou un transport international relève d'un régime propre (convention de Vienne pour la vente, convention CMR pour le transport routier). L'outil ne les traite pas : faites relire le contrat.");
    else if (x.contrat === "consommateur") add("champ", "bad", "Un client consommateur bénéficie de règles de conformité et de délais qui ne sont pas celles du code civil entre professionnels. L'outil ne les traite pas.");
    else if (x.contrat === "fabrication") add("champ", "info", "Fabrication à la commande : le client peut aussi invoquer l'écart avec ses plans ou ses tolérances. Les règles de réception ci-dessous restent un point de départ, vérifiez ce que le devis fixait comme tolérance.");
    else add("champ", "ok", "Vente de marchandises entre professionnels : les articles 1604 à 1624 du code civil sur la délivrance, la garantie des vices cachés (articles 1641 et suivants) et l'article L. 110-4 du code de commerce s'appliquent.");

    if (horschamp) add("apparence", "info", "Non évalué hors du champ de l'outil.");
    else if (qualif === "avarie") add("apparence", "info", "Une casse ou une perte partielle se constate en principe à la livraison. Le client professionnel doit contrôler le nombre de colis et leur état extérieur en présence du livreur.");
    else if (qualif === "apparent") add("apparence", "info", "Défaut visible à un contrôle normal. La Cour de cassation juge que la réception sans réserve couvre les défauts apparents de conformité (8 janvier 2002, n° 99-12.101 ; 17 février 2021, n° 18-15.012).");
    else if (qualif === "discutable") add("apparence", "warn", "Défaut qui demandait de déballer, de mesurer ou de tester. Le juge regarde ce que le client, en tant que professionnel, était en mesure de connaître (arrêt du 17 février 2021). Le résultat reste incertain.");
    else add("apparence", "info", "Défaut non décelable à la livraison : la réception sans réserve ne le couvre pas. Le client peut agir en conformité si la chose n'est pas celle commandée, ou en garantie des vices cachés (article 1641) si elle est impropre à l'usage.");

    if (horschamp) add("reserves", "info", "Non évalué hors du champ de l'outil.");
    else if (x.reserves === "aucune" && (qualif === "apparent" || qualif === "avarie")) add("reserves", "ok", "Bon de livraison signé sans mention : c'est votre meilleur argument contre un défaut apparent.");
    else if (x.reserves === "aucune") add("reserves", "info", "Aucune réserve, mais le défaut n'était pas clairement apparent : l'absence de mention ne vous protège pas ici.");
    else if (x.reserves === "generales") add("reserves", "warn", "Une mention générale ne dit pas ce qui est abîmé ou manquant. Le juge peut la tenir pour insuffisante. N'en tirez pas un argument sûr dans un sens ou dans l'autre.");
    else if (x.reserves === "precises") add("reserves", "warn", "Le client a décrit l'anomalie à la livraison. La réception ne couvre pas ce qu'il a réservé : traitez la réclamation sur le fond.");
    else add("reserves", "warn", "Marchandise refusée à la livraison : elle reste chez vous ou revient chez vous. Contrôlez le refus contradictoirement et ne facturez pas ce qui n'est pas accepté sans accord écrit.");

    if (horschamp) add("preuve", "info", "Non évalué hors du champ de l'outil.");
    else if (x.preuve === "bonphotos") add("preuve", "ok", "Bon signé et photos datées : vous prouvez à la fois l'absence de réserve et l'état au moment de la livraison.");
    else if (x.preuve === "bon") add("preuve", "warn", "Le bon signé prouve l'absence de mention, pas l'état de la marchandise. Rassemblez ce qui existe : photos au départ de l'entrepôt, bon de préparation, contrôle qualité.");
    else if (qualif === "apparent" || qualif === "avarie") add("preuve", "bad", "Sans bon signé ni photo, vous ne pouvez pas prouver la réception sans réserve : l'argument qui couvrait le défaut tombe. Cherchez l'accusé de réception du transporteur ou la preuve de livraison électronique.");
    else add("preuve", "warn", "Aucune pièce de livraison. Cherchez la preuve de livraison du transporteur et vos documents de sortie d'entrepôt.");

    if (recours === "sansobjet") add("transport", "info", x.transport === "tiers" ? "Le défaut décrit ne relève pas d'une avarie ou d'une perte partielle : le délai de trois jours de l'article L. 133-3 n'est pas en cause." : "Pas de transporteur tiers : l'article L. 133-3 du code de commerce ne joue pas.");
    else if (recours === "preserve") add("transport", "ok", "La protestation motivée ou la demande d'expertise est dans le délai de l'article L. 133-3 : votre recours contre le transporteur reste ouvert, sous réserve de la preuve de l'envoi et de la réception (Cass. com., 29 juin 2022, n° 20-19.258, inédit).");
    else if (recours === "asecuriser") add("transport", "warn", "Vous êtes encore dans les trois jours, jours fériés non compris. L'article L. 133-3 demande une protestation motivée notifiée au transporteur par acte extrajudiciaire ou lettre recommandée, ou une demande d'expertise. Envoyez-la maintenant, ou demandez au client de la faire.");
    else if (recours === "averifier") add("transport", "warn", "Le délai de trois jours est dépassé, sans notification valable au transporteur, mais des réserves précises figurent sur le bon. Le texte exige une notification formelle : faites examiner la portée de ces réserves avant d'écrire au transporteur.");
    else add("transport", "warn", "Le délai de trois jours est dépassé sans notification au transporteur : l'article L. 133-3 éteint l'action contre lui pour avarie ou perte partielle. Si le client vous rend responsable, vous risquez de payer sans recours.");

    if (horschamp) add("mise", "info", "Non évalué hors du champ de l'outil.");
    else if (x.notification === "aucune") add("mise", "info", "Le client n'a rien écrit. Les textes lus pour cet outil ne fixent pas de délai de réclamation propre au défaut de conformité entre professionnels, hors transport. Votre clause peut en fixer un, et le silence du client pèse dans la preuve.");
    else if (x.notification === "mail") add("mise", "info", "Un e-mail ne remplit pas l'article L. 133-3. Pour résoudre le contrat de son côté, le client doit d'abord vous mettre en demeure de livrer conforme dans un délai raisonnable (article 1226), sauf urgence.");
    else add("mise", "info", "Le client a notifié formellement. Si la lettre vaut mise en demeure au sens de l'article 1226, il peut ensuite résoudre le contrat à ses risques et périls, et vous devrez prouver que l'inexécution n'est pas suffisamment grave si vous le contestez.");

    if (horschamp) add("delais", "info", "Non évalué hors du champ de l'outil.");
    else if (qualif === "cache" && x.J > 730) add("delais", "warn", "Plus de deux ans se sont écoulés depuis la réception. Pour un vice caché, l'article 1648 compte deux ans à partir de la découverte du vice, pas de la livraison : la date de découverte décide.");
    else if (x.J > 1825) add("delais", "warn", "Plus de cinq ans depuis la réception : l'article L. 110-4 du code de commerce fixe cinq ans pour les obligations nées entre commerçants, sauf prescription spéciale plus courte. Le point de départ se discute.");
    else add("delais", "ok", "Le délai écoulé reste en deçà des prescriptions de cinq ans (article L. 110-4 du code de commerce) et, pour un vice caché, de deux ans à compter de la découverte (article 1648).");

    if (horschamp) add("clause", "info", "Non évalué hors du champ de l'outil.");
    else if (x.K === 0) add("clause", "warn", "Vous n'avez pas de clause de contrôle à réception. Écrivez-en une : la clause ci-dessous fixe le contrôle à la livraison, la forme des réserves et le délai pour un défaut caché.");
    else if (x.clauseOpposable === "non") add("clause", "warn", "Votre clause de " + pluriel(x.K, "jour") + " n'a pas été acceptée par écrit : le client peut soutenir qu'elle ne lui est pas opposable. Ne la brandissez pas comme seul argument.");
    else if (x.J > x.K) add("clause", "warn", "La réclamation du client est arrivée après le délai de " + pluriel(x.K, "jour") + " de votre clause, acceptée par écrit. Elle est invocable, mais sa force n'est pas garantie : elle ne peut pas servir à réduire la prescription sous un an (article 2254) et peut être discutée comme déséquilibrée.");
    else add("clause", "ok", "Le client a réclamé dans le délai de " + pluriel(x.K, "jour") + " prévu par votre clause : votre clause n'est donc pas en cause, la discussion porte sur le fond.");

    if (horschamp) add("usage", "info", "Non évalué hors du champ de l'outil.");
    else if (x.usage === "oui") add("usage", "warn", "La marchandise a été posée, montée ou transformée. Le contrôle contradictoire devient difficile et un client qui l'a utilisée en connaissance du défaut fragilise sa réclamation. Constatez l'état avant toute reprise.");
    else add("usage", "ok", "Marchandise intacte : un contrôle contradictoire et une reprise restent possibles.");

    if (horschamp) add("montant", "info", "Non évalué hors du champ de l'outil.");
    else if (x.C > x.P && x.P > 0) add("montant", "bad", "La valeur contestée dépasse le prix de la commande : le chiffre est incohérent. Demandez le détail et la liste des références concernées.");
    else if (x.A > x.C && x.A > 0) add("montant", "warn", "Les dommages annexes dépassent la valeur de la marchandise contestée. Vérifiez qu'ils sont prévisibles (article 1231-3) et si votre clause de responsabilité les plafonne.");
    else add("montant", "ok", "La valeur contestée est inférieure au prix de la commande et les dommages annexes restent mesurés. Demandez tout de même le détail poste par poste.");

    var nbOk = 0, nbWarn = 0, nbBad = 0, nbInfo = 0;
    c.forEach(function (p) { if (p.statut === "ok") nbOk++; else if (p.statut === "warn") nbWarn++; else if (p.statut === "bad") nbBad++; else nbInfo++; });
    var etat = nbBad > 0 ? "bad" : nbWarn > 0 ? "warn" : "ok";
    var verdict;
    if (horschamp) verdict = "Hors du champ de l'outil : faites relire le dossier avant de répondre au client.";
    else if (incomplet) verdict = "Indiquez le prix HT de la commande pour contrôler les montants.";
    else if (nbBad > 0) verdict = "À reprendre avant de répondre au client : " + pluriel(nbBad, "point bloquant", "points bloquants") + ", " + pluriel(nbWarn, "point à revoir", "points à revoir") + ".";
    else if (nbWarn > 0) verdict = "Défendable, avec " + pluriel(nbWarn, "point à revoir", "points à revoir") + ".";
    else verdict = "Le dossier est solide : livraison prouvée, délais tenus, montants cohérents.";

    var preuveCharge;
    if (horschamp) preuveCharge = "Non évalué : régime propre, hors du champ de l'outil.";
    else if (recev === "couverte") preuveCharge = "Le client qui réclame doit prouver l'écart avec la commande (article 1353). Vous prouvez la réception sans réserve avec le bon signé : pour un défaut apparent, elle couvre l'action en conformité.";
    else if (recev === "incertaine") preuveCharge = "Le client doit prouver l'écart avec la commande (article 1353). Votre argument de la réception sans réserve existe mais reste fragile : pièces de livraison incomplètes, mention générale ou défaut discutable.";
    else preuveCharge = "Le client doit prouver l'écart avec la commande ou le vice (article 1353). La réception ne le couvre pas : l'enjeu est la preuve de l'état de la marchandise à la livraison et de la cause du défaut.";

    var actions = [];
    if (horschamp) {
      actions.push("Faites relire le contrat par un conseil : le régime international ou consommateur ne suit pas les règles de cet outil.");
      actions.push("Ne répondez pas sur le fond avant cette relecture, et conservez le bon de livraison, les photos et la preuve de livraison du transporteur.");
    }
    else {
      actions.push("Répondez par écrit et vite, sans reconnaître de responsabilité, et demandez la liste précise des références, quantités et photos concernées.");
      if (preuveSolide) actions.push("Rassemblez le bon de livraison signé, les photos, le bon de préparation et la preuve de livraison du transporteur dans un seul dossier daté.");
      else actions.push("Demandez au transporteur sa preuve de livraison et cherchez vos documents de sortie d'entrepôt : sans pièce de livraison, votre position repose sur des témoignages.");
      if (recours === "asecuriser") actions.push("Envoyez au transporteur, dans les trois jours qui suivent la réception (jours fériés non compris), une protestation motivée par lettre recommandée, ou demandez une expertise.");
      if (recours === "eteint" || recours === "averifier") actions.push("Informez votre assureur et vérifiez le contrat de transport : le recours contre le transporteur n'est probablement plus ouvert, vous devez décider de la suite sans compter sur lui.");
      if (recev !== "couverte") actions.push("Proposez un contrôle contradictoire, avec date, méthode et présents, et demandez au client de conserver la marchandise en l'état.");
      if (x.usage === "oui") actions.push("Constatez l'état de la marchandise posée ou transformée avant toute reprise, de préférence par un tiers.");
      if (x.A > 0) actions.push("Demandez le détail chiffré des " + fmtEur(x.A) + " de dommages annexes et vérifiez votre clause de responsabilité.");
      if (x.K === 0) actions.push("Ajoutez la clause de réception ci-dessous à vos conditions et faites-la accepter par écrit dans le devis.");
    }

    var delaiClause = x.K > 0 ? x.K : 8;
    var clause = "Réception. Le client contrôle la marchandise à la livraison, en présence du livreur : nombre de colis, quantités, références et état apparent. Toute anomalie est écrite sur le bon de livraison, de façon précise (nature du défaut, nombre de pièces concernées). Une mention générale telle que « sous réserve de déballage » ne tient pas lieu de réserve." + "\n" +
      "Transport. Lorsque le transport est confié à un tiers, le client confirme ses réserves au transporteur par lettre recommandée ou acte extrajudiciaire dans les trois jours, jours fériés non compris, qui suivent la réception, avec copie au vendeur. Il peut aussi demander une expertise dans ce délai." + "\n" +
      "Défaut non décelable à la livraison. Le client informe le vendeur par écrit dans un délai de " + fmtNum(delaiClause) + " jours à compter de sa découverte, conserve la marchandise en l'état et permet un contrôle contradictoire. Le présent article ne limite pas les droits du client pour les défauts cachés, dans les conditions des articles 1641 et suivants du code civil.";

    var objet, corps;
    if (horschamp) {
      objet = "Objet : votre réclamation sur la livraison";
      corps = "Bonjour,\n\nNous avons bien reçu votre réclamation. Nous l'examinons avec nos conseils et vous répondons rapidement. Ce courrier ne vaut pas reconnaissance de responsabilité.\n\nCordialement,";
    } else if (recev === "couverte") {
      objet = "Objet : votre réclamation sur la livraison du [date de livraison]";
      corps = "Bonjour,\n\nNous avons bien reçu votre réclamation du [date]. Le bon de livraison du [date de livraison] a été signé sans réserve. Les écarts que vous décrivez étaient apparents à la livraison : selon la jurisprudence de la Cour de cassation, la réception sans réserve couvre les défauts apparents de conformité.\n\nNous ne pouvons donc pas reprendre la marchandise ni établir d'avoir à ce titre. Si vous disposez d'éléments montrant que ces écarts n'étaient pas décelables à la livraison, merci de nous les transmettre avec des photos datées, et nous les examinerons.\n\nCe courrier ne vaut pas renonciation à nos droits.\n\nCordialement,";
    } else {
      objet = "Objet : votre réclamation sur la livraison du [date de livraison]";
      corps = "Bonjour,\n\nNous avons bien reçu votre réclamation du [date]. Nous vous proposons un contrôle contradictoire sur place, avec une personne de chaque côté, avant toute reprise ou tout remplacement. Merci de conserver la marchandise en l'état, de ne pas la poser ni la transformer, et de nous transmettre des photos datées et la liste précise des références concernées.\n\n" + (x.C + x.A > 0 ? "Vous évoquez un montant de " + fmtEur(x.C + x.A) + ". Merci de nous en adresser le détail poste par poste, avec les justificatifs. " : "") + "Nous vous répondrons sur le fond après ce contrôle. Ce courrier ne vaut pas reconnaissance de responsabilité.\n\nCordialement,";
    }
    var message = objet + "\n\n" + corps;

    var recap = "Contrat : " + LABEL_SETS.contrat[x.contrat] + "\n" +
      "Nature du défaut : " + LABEL_SETS.nature[x.nature] + " ; qualification probable : " + QUALIF_LABELS[qualif] + "\n" +
      "Réserves : " + LABEL_SETS.reserves[x.reserves] + " ; preuve : " + LABEL_SETS.preuve[x.preuve] + "\n" +
      "Réclamation du client : recevabilité " + RECEV_LABELS[recev] + "\n" +
      "Recours contre le transporteur : " + RECOURS_LABELS[recours] + "\n" +
      "Prix de la commande : " + fmtEur(x.P) + " ; valeur contestée : " + fmtEur(x.C) + " ; dommages annexes : " + fmtEur(x.A) + "\n" +
      "Exposition maximale : " + fmtEur(expoMax) + " ; si la réception sans réserve est retenue : " + fmtEur(expoSiReception) + " ; exposition probable : " + fmtEur(expoProbable) + "\n" +
      "Points : " + nbBad + " bloquant(s), " + nbWarn + " à revoir\n" +
      "Verdict : " + verdict + "\n" +
      "Résultat indicatif, pas un conseil juridique.";

    return {
      x: x, incomplet: incomplet, horschamp: horschamp, qualif: qualif, qualifLabel: QUALIF_LABELS[qualif],
      recev: recev, recevLabel: RECEV_LABELS[recev], recours: recours, recoursLabel: RECOURS_LABELS[recours],
      expoMax: expoMax, expoSiReception: expoSiReception, expoProbable: expoProbable,
      expoMaxLabel: fmtEur(expoMax), expoSiReceptionLabel: fmtEur(expoSiReception), expoProbableLabel: fmtEur(expoProbable),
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
  RECEV_LABELS,
  computeReclamation,
  normalize,
  fmtNum,
  fmtEur,
  fmtPct,
  dec,
  pluriel,
  round2,
};
