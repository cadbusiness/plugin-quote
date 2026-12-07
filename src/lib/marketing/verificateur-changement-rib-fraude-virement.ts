/* eslint-disable */
// @ts-nocheck

  var SLUG = "verificateur-changement-rib-fraude-virement";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "canal", label: "Canal de la demande de changement" },
    { id: "contreAppel", label: "Vérification par un autre canal" },
    { id: "vop", label: "Vérification du bénéficiaire par la banque" },
    { id: "pays", label: "Pays du nouveau compte" },
    { id: "pression", label: "Urgence ou confidentialité demandée" },
    { id: "validation", label: "Validation interne du paiement" },
    { id: "documents", label: "Pièces fournies" },
    { id: "messagerie", label: "Messagerie (piratage, redirection)" },
    { id: "clause", label: "Mention ou clause dans le devis et la facture" },
    { id: "situation", label: "Situation du virement" }
  ];
  var LABEL_SETS = {
    role: {
      creancier: "Je suis le fournisseur : mon client a reçu ou payé un autre RIB",
      payeur: "Je suis le client : je dois payer un fournisseur"
    },
    canal: {
      portail: "Espace fournisseur ou portail déjà utilisé",
      main_propre: "Document remis en main propre et signé",
      email_habituel: "E-mail venant de l'adresse habituelle",
      courrier: "Courrier ou PDF sur papier à en-tête",
      telephone_entrant: "Appel reçu d'un numéro inconnu",
      email_proche: "E-mail d'une adresse qui ressemble à l'habituelle"
    },
    contreAppel: {
      aucune: "Aucune vérification",
      numero_message: "Rappel au numéro indiqué dans le message",
      numero_habituel: "Rappel au numéro habituel, connu avant la demande",
      rencontre: "Confirmation de vive voix lors d'un rendez-vous"
    },
    vop: {
      concordance: "Correspondance exacte",
      partielle: "Correspondance partielle (nom proche)",
      non_concordance: "Aucune correspondance",
      impossible: "Vérification impossible",
      non_faite: "Pas de vérification (virement groupé ou hors zone euro)"
    },
    pays: {
      meme_pays: "Même pays que le fournisseur",
      autre_zone_euro: "Autre pays de la zone euro",
      sepa_hors_euro: "Pays SEPA hors zone euro (Royaume-Uni, Suisse, Union hors euro)",
      hors_sepa: "Pays hors espace SEPA"
    },
    pression: {
      aucune: "Aucune",
      urgence: "Paiement présenté comme urgent",
      urgence_confidentiel: "Urgent et confidentiel, ou consigne de ne pas appeler"
    },
    validation: {
      aucune: "Une seule personne saisit et valide",
      une_personne: "Une seconde personne valide, sur la foi du même e-mail",
      double: "Deux personnes, dont une qui vérifie hors du fil d'e-mails"
    },
    documents: {
      aucun: "Aucun document",
      rib_seul: "Un RIB en pièce jointe",
      attestation: "RIB et attestation de la banque au nom exact du fournisseur"
    },
    messagerie: {
      aucun_signe: "Aucun signe de piratage après vérification",
      ne_sait_pas: "Pas encore vérifié",
      redirection: "Règle de transfert ou de redirection inconnue trouvée",
      piratage: "Piratage confirmé"
    },
    clause: {
      aucune: "Rien n'est écrit",
      mention: "Mention : nos coordonnées bancaires ne changent jamais par e-mail",
      complete: "Clause : procédure de changement écrite, contre-appel, délai"
    },
    etat: {
      pas_encore: "Pas encore payé",
      emis: "Virement parti vers le nouveau compte",
      recupere: "Fonds entièrement récupérés par la banque"
    }
  };
  var DEFAULTS = {
    role: "creancier",
    canal: "email_proche",
    contreAppel: "aucune",
    vop: "non_faite",
    pays: "autre_zone_euro",
    pression: "urgence",
    validation: "une_personne",
    documents: "rib_seul",
    messagerie: "ne_sait_pas",
    clause: "aucune",
    etat: "emis",
    dateDemande: "2026-11-12",
    dateVirement: "2026-11-20",
    dateEcheance: "2026-11-30",
    dateDecouverte: "2026-12-01",
    dateCalcul: "2026-12-07",
    montantFacture: "48600",
    montantVire: "48600",
    montantRecupere: "6200",
    montantAVenir: "0"
  };
  var DATE_IDS = ["dateDemande", "dateVirement", "dateEcheance", "dateDecouverte", "dateCalcul"];
  var NUM_IDS = ["montantFacture", "montantVire", "montantRecupere", "montantAVenir"];
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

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
  function pluriel(n, s, p = undefined) { return n + " " + (n > 1 ? (p || s + "s") : s); }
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
    if (y < 1950 || y > 2100 || mo < 1 || mo > 12 || d < 1) return NaN;
    var t = Date.UTC(y, mo - 1, d);
    var back = new Date(t);
    if (back.getUTCDate() !== d) return NaN;
    return Math.round(t / 86400000);
  }
  function toParts(n) { var d = new Date(n * 86400000); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate() }; }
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
    var x = {
      role: DEFAULTS.role,
      canal: DEFAULTS.canal,
      contreAppel: DEFAULTS.contreAppel,
      vop: DEFAULTS.vop,
      pays: DEFAULTS.pays,
      pression: DEFAULTS.pression,
      validation: DEFAULTS.validation,
      documents: DEFAULTS.documents,
      messagerie: DEFAULTS.messagerie,
      clause: DEFAULTS.clause,
      etat: DEFAULTS.etat,
      dateDemande: NaN,
      dateVirement: NaN,
      dateEcheance: NaN,
      dateDecouverte: NaN,
      dateCalcul: NaN,
      montantFacture: 0,
      montantVire: 0,
      montantRecupere: 0,
      montantAVenir: 0
    };
    raw = raw || {};
    Object.keys(DEFAULTS).forEach(function (k) {
      var v = raw[k] === undefined ? DEFAULTS[k] : raw[k];
      if (LABEL_SETS[k]) {
        x[k] = Object.prototype.hasOwnProperty.call(LABEL_SETS[k], v) ? v : DEFAULTS[k];
      } else if (DATE_IDS.indexOf(k) >= 0) {
        x[k] = parseDate(v);
      } else {
        x[k] = round2(clampNum(v, 0, 1000000000, 0));
      }
    });
    return x;
  }

  function computeRib(raw) {
    var x = normalize(raw);
    var creancier = x.role === "creancier";
    var paye = x.etat !== "pas_encore";
    var vire = paye ? x.montantVire : 0;
    var recup = x.etat === "recupere" ? vire : (x.etat === "emis" ? Math.min(x.montantRecupere, vire) : 0);
    var perte = round2(Math.max(0, vire - recup));
    var du = x.montantFacture;
    var delai = paye && isFinite(x.dateVirement) && isFinite(x.dateDemande) ? x.dateVirement - x.dateDemande : NaN;
    var delaiLabel;
    if (!paye) delaiLabel = "Sans objet (pas encore payé)";
    else if (!isFinite(delai)) delaiLabel = "date à saisir";
    else if (delai < 0) delaiLabel = "Virement daté avant la demande : vérifiez les dates";
    else delaiLabel = delai === 0 ? "Le jour même" : pluriel(delai, "jour");

    var c = {};
    var set = function (id, statut, texte) { c[id] = { id: id, statut: statut, texte: texte }; };

    // 1. Canal
    if (x.canal === "portail" || x.canal === "main_propre") set("canal", "ok", "Canal que l'escroc contrôle mal. Gardez quand même le contre-appel pour tout premier paiement vers un nouveau compte.");
    else if (x.canal === "email_proche") set("canal", "bad", "Une adresse qui ressemble à l'habituelle, à une lettre près, est le signe le plus courant d'une usurpation. C'était le cas dans l'affaire jugée le 17 juin 2026.");
    else if (x.canal === "telephone_entrant") set("canal", "warn", "Un appel d'un numéro inconnu ne prouve rien : la voix et le numéro affiché peuvent être imités. Rappelez vous-même au numéro habituel.");
    else if (x.canal === "courrier") set("canal", "warn", "Un papier à en-tête se copie en quelques minutes. Il ne remplace pas une confirmation par un canal connu.");
    else set("canal", "warn", "Une messagerie piratée envoie des e-mails depuis la vraie adresse. Le message peut être authentique en apparence et frauduleux.");

    // 2. Contre-appel
    if (x.contreAppel === "numero_habituel" || x.contreAppel === "rencontre") set("contreAppel", "ok", "C'est la parade que recommandent Cybermalveillance.gouv.fr et le ministère de l'Intérieur : confirmer par un canal connu avant la demande.");
    else if (x.contreAppel === "numero_message") set("contreAppel", "bad", "Rappeler le numéro donné dans le message, c'est appeler l'escroc. Utilisez le numéro de vos devis, factures ou contrats antérieurs.");
    else set("contreAppel", "bad", "Aucune vérification par un autre canal. C'est le point qui manque dans presque toutes les fraudes au faux RIB.");

    // 3. Vérification du bénéficiaire
    if (x.vop === "concordance") set("vop", "ok", "La banque du bénéficiaire confirme que le nom saisi correspond au compte. Cela ne prouve pas que ce compte soit le bon pour ce fournisseur : un escroc peut ouvrir un compte à un nom proche.");
    else if (x.vop === "partielle") set("vop", "warn", "Nom proche mais pas identique. La banque vous indique le nom réel du titulaire : s'il diffère de la raison sociale du fournisseur, ne payez pas.");
    else if (x.vop === "non_concordance") set("vop", "bad", "Le nom ne correspond pas au compte. Le règlement (UE) 2024/886 vous laisse payer quand même, mais la banque vous a prévenu : vous paieriez en connaissance de cause.");
    else if (x.vop === "impossible") set("vop", "warn", "Le contrôle n'a pas pu se faire. Rien n'est vérifié : traitez le compte comme inconnu.");
    else if (x.pays === "hors_sepa") set("vop", "warn", "Hors espace SEPA, la vérification du bénéficiaire n'existe pas. Seul le contre-appel protège.");
    else set("vop", "warn", "Pas de vérification. Une entreprise peut y renoncer pour un virement groupé (article 5 quater, paragraphe 6) : pour un nouveau compte, sortez-le du lot et faites un virement à part, vérifié.");

    // 4. Pays
    if (x.pays === "meme_pays") set("pays", "ok", "Compte dans le pays du fournisseur. Ce n'est pas une garantie, mais c'est cohérent.");
    else if (x.pays === "autre_zone_euro") set("pays", "warn", "Un fournisseur qui change de banque pour un autre pays doit pouvoir l'expliquer. Les comptes de l'escroc sont souvent à l'étranger.");
    else if (x.pays === "sepa_hors_euro") set("pays", "warn", "Pays SEPA hors zone euro : la vérification du bénéficiaire n'y est pas encore obligatoire partout (2027 pour l'Union hors euro, pas d'obligation pour le Royaume-Uni et la Suisse à ce jour).");
    else set("pays", "bad", "Compte hors espace SEPA pour un fournisseur qui avait un compte en Europe : arrêtez-vous et appelez.");

    // 5. Pression
    if (x.pression === "aucune") set("pression", "ok", "Pas de pression particulière.");
    else if (x.pression === "urgence") set("pression", "warn", "L'urgence sert à empêcher la vérification. Un vrai fournisseur accepte un délai de quelques jours pour un changement de compte.");
    else set("pression", "bad", "Urgent et confidentiel, ou consigne de ne pas appeler : c'est la marque de la fraude au faux ordre de virement. Ne payez pas.");

    // 6. Validation
    if (x.validation === "double") set("validation", "ok", "Deux personnes, dont une qui vérifie hors du fil d'e-mails : procédure recommandée par Cybermalveillance.gouv.fr.");
    else if (x.validation === "une_personne") set("validation", "warn", "Une seconde signature sur la foi du même e-mail ne vérifie rien. La seconde personne doit appeler elle-même.");
    else set("validation", "bad", "Une seule personne saisit et valide un changement de coordonnées : aucun garde-fou.");

    // 7. Documents
    if (x.documents === "attestation") set("documents", "ok", "Une attestation de la banque au nom exact aide, à condition de l'avoir vérifiée par un canal connu : un PDF se falsifie.");
    else if (x.documents === "rib_seul") set("documents", "warn", "Un RIB en pièce jointe est le document que l'escroc fabrique en premier. Il ne prouve rien sans contre-appel.");
    else set("documents", "warn", "Aucun document : demandez au moins un RIB, et confirmez-le par téléphone au numéro habituel.");

    // 8. Messagerie
    if (x.messagerie === "aucun_signe") set("messagerie", "ok", "Vérification faite : pas de règle de transfert inconnue ni de connexion suspecte.");
    else if (x.messagerie === "ne_sait_pas") set("messagerie", "warn", "Vérifiez les règles de transfert et de filtrage, et les connexions récentes, des deux côtés. Faites des captures avant de supprimer quoi que ce soit.");
    else if (x.messagerie === "redirection") set("messagerie", "bad", "Une règle de redirection inconnue montre que la messagerie est contrôlée par un tiers. Changez les mots de passe, activez la double authentification, gardez des captures.");
    else set("messagerie", "bad", "Piratage confirmé : prévenez tous les clients ou fournisseurs en cours par un canal connu, et déposez plainte (la plateforme THESEE reçoit ces plaintes en ligne).");

    // 9. Clause
    if (x.clause === "complete") set("clause", "ok", "Procédure écrite : le client sait qu'un changement passe par un courrier signé, un contre-appel et un délai. Vous pourrez le rappeler en cas de litige.");
    else if (x.clause === "mention") set("clause", "ok", "La mention prévient le client. Ajoutez le numéro à appeler en cas de doute.");
    else set("clause", "warn", "Rien n'est écrit. Une phrase sur le devis et la facture suffit à mettre le client en garde, et vous servira si un litige s'ouvre sur la faute de chacun.");

    // 10. Situation
    if (x.etat === "pas_encore") set("situation", "info", "Rien n'est parti. Ne payez pas tant que les points bloquants ne sont pas levés.");
    else if (x.etat === "emis") set("situation", "bad", "Le virement est parti" + (isFinite(delai) && delai >= 0 && delai <= 2 ? ", moins de trois jours après la demande," : "") + " : demandez à la banque du payeur le rappel des fonds aujourd'hui. " + (perte > 0 ? "Somme non récupérée à ce jour : " + fmtEur(perte) + "." : "Rien n'est perdu à ce jour si la banque bloque les fonds."));
    else set("situation", "ok", "Fonds récupérés en totalité. Payez ou encaissez sur le bon compte, après contre-appel.");

    var controles = POINTS.map(function (p) { return { id: p.id, point: p.label, statut: c[p.id].statut, texte: c[p.id].texte }; });
    var nbBad = controles.filter(function (r) { return r.statut === "bad"; }).length;
    var nbWarn = controles.filter(function (r) { return r.statut === "warn"; }).length;
    var etat = nbBad > 0 ? "bad" : (nbWarn > 0 ? "warn" : "ok");
    var niveau = nbBad > 0 ? "Élevé" : (nbWarn > 0 ? "À réduire" : "Maîtrisé");
    var verdict;
    if (x.etat === "emis") verdict = "Virement détourné probable : agissez aujourd'hui (" + pluriel(nbBad, "point bloquant", "points bloquants") + ", " + pluriel(nbWarn, "point à revoir", "points à revoir") + ").";
    else if (nbBad > 0 && x.etat === "pas_encore") verdict = "Ne payez pas : " + pluriel(nbBad, "point bloquant", "points bloquants") + " à lever avant le virement.";
    else if (nbBad > 0) verdict = "Risque élevé : " + pluriel(nbBad, "point bloquant", "points bloquants") + ".";
    else if (nbWarn > 0) verdict = "Risque à réduire : " + pluriel(nbWarn, "point à revoir", "points à revoir") + ".";
    else verdict = "Procédure solide : aucun point à revoir.";

    var perteLabel;
    if (!paye) perteLabel = "Personne pour l'instant";
    else if (perte <= 0) perteLabel = "Aucune perte à ce jour";
    else if (creancier) perteLabel = "Votre client, en principe : sa dette n'est pas éteinte";
    else perteLabel = "Vous, en principe : votre dette n'est pas éteinte";
    var perteTexte;
    if (!paye) perteTexte = "Tant que rien n'est payé, la question ne se pose pas. Vérifiez avant.";
    else if (creancier) perteTexte = "Un paiement fait à une personne qui usurpe l'identité du créancier n'est pas libératoire (article 1342-3 du code civil, Cass. com., 17 juin 2026, n° 24-13.306). Votre client vous doit toujours " + fmtEur(du) + ". Si une faute de votre côté a rendu la fraude possible, il peut vous demander réparation sur le terrain de la responsabilité (article 1240) : l'arrêt ne tranche pas ce point.";
    else perteTexte = "Un paiement fait à une personne qui usurpe l'identité du créancier n'est pas libératoire (article 1342-3 du code civil, Cass. com., 17 juin 2026, n° 24-13.306). Vous devez toujours " + fmtEur(du) + " au fournisseur. Votre recours vise l'escroc, et le fournisseur seulement si une faute de sa part a rendu la fraude possible (article 1240), ce qu'il faudra prouver.";

    var actionPaiement = isFinite(x.dateEcheance) ? fmtDate(addYears(x.dateEcheance, 5)) : "date à saisir";
    var actionCivile = paye ? (isFinite(x.dateDecouverte) ? fmtDate(addYears(x.dateDecouverte, 5)) : "date à saisir") : "Sans objet (pas encore payé)";
    var actionPenale = paye ? (isFinite(x.dateVirement) ? fmtDate(addYears(x.dateVirement, 6)) + " (indicatif)" : "date à saisir") : "Sans objet (pas encore payé)";

    var actions = [];
    if (x.etat === "emis") {
      if (creancier) {
        actions.push("Appelez le client aujourd'hui, au numéro habituel : date et montant du virement, IBAN de destination, et demande à sa banque de rappeler les fonds.");
        actions.push("Vérifiez votre messagerie : règles de transfert, connexions inconnues. Changez les mots de passe et activez la double authentification.");
        actions.push("Prévenez vos autres clients, par un canal connu, que vos coordonnées bancaires n'ont pas changé.");
        actions.push("Déposez plainte (commissariat, gendarmerie, ou par écrit au procureur ; plateforme THESEE si une messagerie a été piratée) et gardez les e-mails avec leurs en-têtes.");
        actions.push("Envoyez le courrier ci-dessous : la facture de " + fmtEur(du) + " reste due. Ne la passez pas en perte : l'action en paiement court jusqu'au " + actionPaiement + ".");
      } else {
        actions.push("Appelez votre banque maintenant et demandez le rappel des fonds. Plus le virement est récent, plus il y a de chances.");
        actions.push("Déposez plainte (commissariat, gendarmerie, ou par écrit au procureur ; plateforme THESEE si une messagerie a été piratée). La banque peut vous demander la copie.");
        actions.push("Prévenez le fournisseur au numéro habituel : sa messagerie a peut-être été piratée.");
        actions.push("Gardez les e-mails avec leurs en-têtes, le RIB reçu, l'ordre de virement et le relevé de compte.");
        actions.push("Bloquez ce RIB dans votre logiciel de paiement" + (x.montantAVenir > 0 ? " et les paiements programmés vers lui (" + fmtEur(x.montantAVenir) + ")" : "") + ".");
      }
    } else if (x.etat === "recupere") {
      actions.push(creancier ? "Fonds revenus chez le client : demandez-lui de régler la facture sur votre compte habituel, et confirmez-le par téléphone." : "Fonds revenus : réglez la facture sur le compte habituel, après contre-appel.");
      actions.push("Bloquez ce RIB dans votre logiciel de paiement" + (x.montantAVenir > 0 ? " et les paiements programmés vers lui (" + fmtEur(x.montantAVenir) + ")" : "") + ".");
      actions.push("Écrivez la procédure de changement de coordonnées et faites-la connaître à l'autre partie.");
    } else {
      if (c.contreAppel.statut === "bad") actions.push("Ne payez pas avant d'avoir appelé le fournisseur au numéro habituel, celui de vos devis ou contrats antérieurs.");
      if (c.vop.statut !== "ok") actions.push("Faites ce virement seul, hors fichier groupé, et lisez le résultat de la vérification du bénéficiaire avant de valider.");
      if (c.pression.statut !== "ok") actions.push("Refusez l'urgence : un changement de compte attend quelques jours.");
      if (c.validation.statut !== "ok") actions.push("Faites valider le changement par une seconde personne, qui appelle elle-même.");
      if (c.messagerie.statut === "bad") actions.push("Prévenez l'autre partie que votre messagerie ou la sienne est compromise, et déposez plainte.");
      if (actions.length === 0) actions.push("Procédure en place : gardez la trace du contre-appel (date, numéro, interlocuteur).");
    }
    if (x.clause === "aucune") actions.push("Ajoutez à vos devis et factures la mention ou la clause proposée ci-dessous.");

    var clause = creancier
      ? "Coordonnées bancaires et paiement. Les sommes dues au titre du présent devis sont payables uniquement sur le compte dont l'IBAN figure sur ce devis et sur nos factures, ouvert au nom de [raison sociale exacte]. Nous ne changeons jamais nos coordonnées bancaires par e-mail ni par téléphone. Un changement vous serait annoncé par lettre recommandée signée par [fonction du signataire] et ne prendrait effet qu'après votre appel au [numéro du standard figurant sur nos devis antérieurs], au plus tôt huit jours après sa réception. Avant un premier virement vers un compte, vérifiez le nom du bénéficiaire avec votre banque. Si vous recevez une demande de changement, appelez-nous avant de payer. Un virement fait sur un autre compte à la suite d'une usurpation de notre identité ne vaut pas paiement à notre égard (article 1342-3 du code civil ; Cass. com., 17 juin 2026, n° 24-13.306)."
      : "Coordonnées bancaires du fournisseur. Le fournisseur indique sur son devis l'IBAN du compte ouvert à son nom. Tout changement nous est demandé par lettre recommandée signée par un représentant habilité. Nous le confirmons par un appel au numéro figurant sur les devis antérieurs, jamais au numéro indiqué dans la demande, et ne payons pas sur le nouveau compte avant huit jours. Le fournisseur nous prévient sans délai, par téléphone et par écrit, de tout piratage de sa messagerie ou de ses comptes. Nous pouvons suspendre un paiement le temps de cette vérification sans que le retard nous soit reproché.";

    var message;
    if (creancier && paye) {
      message = "Objet : facture n° [numéro] du [date], virement fait sur un compte qui n'est pas le nôtre\n\nMadame, Monsieur,\n\nNous avons appris le " + fmtDate(x.dateDecouverte) + " que vous avez fait le " + fmtDate(x.dateVirement) + " un virement de " + fmtEur(vire) + " sur un compte qui ne nous appartient pas, à la suite d'une demande de changement de coordonnées bancaires que nous n'avons pas envoyée.\n\nNos coordonnées bancaires n'ont pas changé : ce sont celles de notre devis et de nos factures. Un paiement fait à une personne qui se fait passer pour le créancier n'éteint pas la dette (article 1342-3 du code civil ; Cour de cassation, chambre commerciale, 17 juin 2026, n° 24-13.306). La facture de " + fmtEur(du) + " reste donc due.\n\nNous vous demandons de saisir votre banque d'une demande de rappel des fonds, si ce n'est pas déjà fait, de déposer plainte et de nous transmettre une copie de l'ordre de virement et des messages reçus, avec leurs en-têtes. De notre côté, nous avons vérifié notre messagerie et déposé plainte.\n\n" + (recup > 0 ? "Vous nous indiquez que " + fmtEur(recup) + " ont été récupérés : merci de nous les verser sur notre compte habituel. " : "") + "Nous sommes prêts à discuter d'un échéancier pour le solde. Pour tout échange, appelez-nous au [numéro habituel].\n\n[Nom, fonction]";
    } else if (creancier) {
      message = "Objet : nos coordonnées bancaires n'ont pas changé\n\nMadame, Monsieur,\n\nVous nous signalez une demande de changement de nos coordonnées bancaires reçue le " + fmtDate(x.dateDemande) + ". Nous ne l'avons pas envoyée. Nos coordonnées sont celles de notre devis et de nos factures, et elles n'ont pas changé.\n\nNe faites aucun virement vers le compte indiqué dans ce message. Pour tout doute, appelez-nous au [numéro habituel]. Merci de nous transmettre le message reçu, avec ses en-têtes : nous déposons plainte.\n\n[Nom, fonction]";
    } else if (paye) {
      message = "Objet : virement du " + fmtDate(x.dateVirement) + " vers un compte indiqué dans un message à votre nom\n\nMadame, Monsieur,\n\nLe " + fmtDate(x.dateDemande) + ", nous avons reçu un message à votre nom nous demandant de régler votre facture sur un nouveau compte. Nous avons fait un virement de " + fmtEur(vire) + " le " + fmtDate(x.dateVirement) + ". Nous apprenons qu'il s'agit probablement d'une fraude.\n\nAvez-vous changé de coordonnées bancaires ? Votre messagerie a-t-elle pu être piratée ? Nous avons demandé à notre banque le rappel des fonds et nous déposons plainte. Nous vous transmettons le message reçu, avec ses en-têtes.\n\nNous vous proposons d'en parler au téléphone, au numéro habituel, pour convenir de la suite.\n\n[Nom, fonction]";
    } else {
      message = "Objet : confirmation de vos coordonnées bancaires avant paiement\n\nMadame, Monsieur,\n\nLe " + fmtDate(x.dateDemande) + ", nous avons reçu un message à votre nom nous demandant de régler votre facture sur un nouveau compte. Avant tout paiement, nous vous appelons au numéro habituel et nous vous demandons de nous confirmer ce changement par une lettre signée par un représentant habilité, avec une attestation de votre banque.\n\nSi vous n'êtes pas à l'origine de ce message, votre messagerie a peut-être été piratée : prévenez vos autres clients.\n\nLe règlement de " + fmtEur(du) + " sera fait dès la confirmation, sur le compte vérifié.\n\n[Nom, fonction]";
    }

    var recap = [
      "Changement de RIB, vérification au " + fmtDate(x.dateCalcul),
      "Position : " + LABEL_SETS.role[x.role],
      "Demande reçue le " + fmtDate(x.dateDemande) + " par : " + LABEL_SETS.canal[x.canal],
      "Situation : " + LABEL_SETS.etat[x.etat],
      "Délai entre la demande et le virement : " + delaiLabel,
      "Montant de la facture : " + fmtEur(du),
      "Montant viré vers le nouveau compte : " + fmtEur(vire),
      "Somme non récupérée : " + fmtEur(perte),
      "Paiements à bloquer vers ce compte : " + fmtEur(x.montantAVenir),
      "Qui supporte la perte, en principe : " + perteLabel,
      "Action en paiement de la facture jusqu'au : " + actionPaiement,
      "Action civile contre l'auteur ou un tiers fautif jusqu'au : " + actionCivile,
      "Plainte pénale possible jusqu'au : " + actionPenale,
      "Points bloquants : " + nbBad + " ; à revoir : " + nbWarn,
      "Verdict : " + verdict
    ].join("\n");

    return {
      x: x, controles: controles, nbBad: nbBad, nbWarn: nbWarn, etat: etat, niveau: niveau, verdict: verdict,
      vire: vire, recup: recup, perte: perte, du: du, delai: delai, delaiLabel: delaiLabel,
      perteLabel: perteLabel, perteTexte: perteTexte, actionPaiement: actionPaiement, actionCivile: actionCivile, actionPenale: actionPenale,
      clause: clause, actions: actions, message: message, recap: recap
    };
  }

function round(n) { return round2(n); }

export {
  SLUG,
  STATUT_LABELS,
  POINTS,
  LABEL_SETS,
  DEFAULTS,
  DATE_IDS,
  NUM_IDS,
  MOIS,
  computeRib,
  normalize,
  parseDate,
  toParts,
  addYears,
  fmtDate,
  isoDate,
  fmtNum,
  fmtEur,
  dec,
  round,
  round2,
  pluriel,
  clampNum,
};
