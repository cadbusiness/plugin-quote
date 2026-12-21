/* eslint-disable */
// @ts-nocheck


  var SLUG = "verificateur-sous-traitance-rgpd-article-28";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "role", label: "Votre rôle (articles 26 et 28)" },
    { id: "ecrit", label: "Contrat écrit (article 28, paragraphe 9)" },
    { id: "description", label: "Description du traitement (article 28, paragraphe 3)" },
    { id: "instructions", label: "Instructions documentées (point a)" },
    { id: "confidentialite", label: "Confidentialité du personnel (point b)" },
    { id: "securite", label: "Sécurité (point c et article 32)" },
    { id: "sousTraitants", label: "Sous-traitants ultérieurs (points d, paragraphes 2 et 4)" },
    { id: "assistance", label: "Aide pour les droits et les articles 32 à 36 (points e et f)" },
    { id: "violation", label: "Notification des violations (article 33, paragraphe 2)" },
    { id: "finContrat", label: "Fin du contrat (point g)" },
    { id: "audits", label: "Informations et audits (point h)" },
    { id: "transferts", label: "Transferts hors de l'Union (chapitre V)" }
  ];
  var LABEL_SETS = {
    role: {
      st: "Vous traitez les données pour le compte du client (sous-traitant)",
      rt: "Vous décidez vous-même des finalités (responsable de traitement)",
      conjoint: "Vous décidez ensemble des finalités (responsables conjoints)",
      aucun: "Vous n'avez accès à aucune donnée personnelle du client"
    },
    ecrit: {
      signe: "Contrat ou annexe signé, y compris en version électronique",
      devis: "Clause dans le devis ou les conditions acceptés par écrit",
      email: "Simple échange d'e-mails",
      rien: "Rien d'écrit"
    },
    description: {
      complet: "Objet, durée, nature, finalité, données et personnes décrits",
      partiel: "Description incomplète ou trop générale",
      absent: "Aucune description du traitement"
    },
    instructions: {
      oui: "Traitement sur instruction documentée du client",
      non: "Rien sur les instructions"
    },
    confidentialite: {
      oui: "Personnel tenu à la confidentialité",
      non: "Rien sur la confidentialité du personnel"
    },
    securite: {
      annexe: "Annexe qui décrit les mesures réellement en place",
      generale: "Phrase générale sur des mesures appropriées",
      absent: "Rien sur la sécurité"
    },
    sousTraitants: {
      specifique: "Autorisation spécifique, liste jointe",
      generale: "Autorisation générale, information préalable et droit d'objection",
      interdit: "Interdiction de tout sous-traitant ultérieur",
      silence: "Rien sur les sous-traitants ultérieurs"
    },
    assistance: {
      oui: "Aide prévue pour les droits des personnes et les articles 32 à 36",
      partiel: "Aide prévue sur une partie seulement",
      non: "Aucune aide prévue"
    },
    violation: {
      delai: "Délai précis en heures pour prévenir le client",
      meilleurs: "Dans les meilleurs délais, sans chiffre",
      absent: "Rien sur les violations de données"
    },
    finContrat: {
      choix: "Restitution ou suppression, au choix du client",
      suppression: "Suppression seulement, ou au choix du prestataire",
      absent: "Rien sur la fin du contrat"
    },
    audits: {
      encadre: "Audits prévus avec préavis, fréquence et frais",
      libre: "Audits à tout moment, sans modalités",
      absent: "Rien sur les audits"
    },
    transferts: {
      aucun: "Aucune donnée hors de l'Union, y compris par vos outils",
      cct: "Transferts hors de l'Union encadrés (adéquation ou clauses types)",
      nonencadre: "Transferts hors de l'Union sans encadrement",
      inconnu: "Vous ne savez pas"
    },
    sensibles: {
      non: "Pas de données sensibles",
      oui: "Données sensibles (santé, biométrie, opinions, etc.)"
    }
  };
  var DEFAULTS = {
    role: "st",
    ecrit: "devis",
    description: "partiel",
    instructions: "oui",
    confidentialite: "oui",
    securite: "generale",
    sousTraitants: "generale",
    assistance: "partiel",
    violation: "delai",
    finContrat: "choix",
    audits: "libre",
    transferts: "aucun",
    sensibles: "non",
    delaiHeures: "24",
    joursMiseEnPlace: "1.5",
    joursAuditAn: "1",
    tjm: "620",
    montantAnnuel: "11160",
    dureeAns: "3"
  };
  var NUM_IDS = ["delaiHeures", "joursMiseEnPlace", "joursAuditAn", "tjm", "montantAnnuel", "dureeAns"];
  var NUM_BOUNDS = {
    delaiHeures: [0, 720, 24],
    joursMiseEnPlace: [0, 100, 0],
    joursAuditAn: [0, 50, 0],
    tjm: [0, 10000, 0],
    montantAnnuel: [0, 100000000, 0],
    dureeAns: [1, 20, 1]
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
    x.delaiHeures = Math.round(x.delaiHeures);
    x.dureeAns = Math.round(x.dureeAns);
    x.joursMiseEnPlace = Math.round(x.joursMiseEnPlace * 2) / 2;
    x.joursAuditAn = Math.round(x.joursAuditAn * 2) / 2;
    x.tjm = round2(x.tjm);
    x.montantAnnuel = round2(x.montantAnnuel);
    return x;
  }

  function computeSousTraitance(raw) {
    var x = normalize(raw);
    var st = x.role === "st";
    var h = x.delaiHeures;
    var reste = x.violation === "delai" ? Math.max(0, 72 - h) : null;
    var c = [];
    var add = function (id, statut, texte, demande) {
      var p = POINTS.filter(function (q) { return q.id === id; })[0];
      c.push({ id: id, point: p.label, statut: statut, texte: texte, demande: demande || "" });
    };
    var so = "Sans objet pour ce rôle.";

    if (x.role === "st") add("role", "ok", "Vous traitez les données pour le compte du client : l'article 28 s'applique, et un contrat écrit est obligatoire pour lui comme pour vous.");
    else if (x.role === "rt") add("role", "info", "Vous décidez des finalités pour votre propre compte : vous êtes responsable de traitement, et un contrat de sous-traitance au sens de l'article 28 est inadapté. Dites-le au client.");
    else if (x.role === "conjoint") add("role", "warn", "Vous décidez ensemble des finalités : c'est l'article 26 qui demande un accord entre responsables conjoints, pas un contrat de sous-traitance.", "Remplacer le contrat de sous-traitance par un accord entre responsables conjoints (article 26).");
    else add("role", "info", "Aucun accès à des données personnelles du client : il n'y a pas de contrat de sous-traitance à signer. Dites-le par écrit et décrivez la prestation.");

    if (!st) {
      ["ecrit", "description", "instructions", "confidentialite", "securite", "sousTraitants", "assistance", "violation", "finContrat", "audits", "transferts"].forEach(function (id) { add(id, "info", so); });
    } else {
      if (x.ecrit === "signe") add("ecrit", "ok", "Contrat écrit, y compris en format électronique : la forme demandée par l'article 28, paragraphe 9, est respectée.");
      else if (x.ecrit === "devis") add("ecrit", "ok", "Une clause dans un devis ou des conditions acceptés par écrit vaut forme écrite, à condition qu'elle contienne toutes les mentions de l'article 28.");
      else if (x.ecrit === "email") add("ecrit", "warn", "Un échange d'e-mails est fragile : rassemblez les mentions dans un document unique, annexé au devis ou signé.", "Rassembler les engagements dans un document unique annexé au devis.");
      else add("ecrit", "bad", "Rien d'écrit : l'article 28 exige un contrat ou un autre acte juridique écrit avant le traitement.", "Signer un contrat de sous-traitance avant le démarrage.");

      if (x.description === "complet") add("description", "ok", "Objet, durée, nature, finalité, types de données et catégories de personnes sont décrits.");
      else if (x.description === "partiel") add("description", "warn", "Description incomplète : précisez l'objet, la durée, la nature et la finalité, les types de données et les catégories de personnes, avec des éléments vrais.", "Compléter la description du traitement (objet, durée, données, personnes concernées).");
      else add("description", "bad", "Aucune description : c'est la première chose que l'article 28, paragraphe 3, demande.", "Ajouter une description du traitement.");

      if (x.instructions === "oui") add("instructions", "ok", "Vous ne traitez les données que sur instruction documentée du client, transferts compris.");
      else add("instructions", "bad", "Il manque l'engagement de ne traiter les données que sur instruction documentée (point a).", "Ajouter l'engagement de traiter les données sur instruction documentée.");

      if (x.confidentialite === "oui") add("confidentialite", "ok", "Les personnes qui accèdent aux données sont tenues à la confidentialité.");
      else add("confidentialite", "bad", "Il manque l'engagement de confidentialité des personnes autorisées (point b).", "Ajouter l'engagement de confidentialité du personnel.");

      if (x.securite === "annexe") add("securite", "ok", "Une annexe décrit les mesures en place : le client peut vérifier, vous pouvez prouver.");
      else if (x.securite === "generale" && x.sensibles === "oui") add("securite", "bad", "Avec des données sensibles, une phrase générale ne suffit pas : décrivez les mesures en annexe (article 32).", "Joindre une annexe de sécurité détaillée, adaptée aux données sensibles.");
      else if (x.securite === "generale") add("securite", "warn", "Une phrase sur des mesures appropriées ne décrit rien : joignez une annexe courte avec les mesures que vous appliquez vraiment.", "Remplacer la phrase générale par une annexe des mesures de sécurité réellement en place.");
      else add("securite", "bad", "Rien sur la sécurité : le point c renvoie aux mesures de l'article 32.", "Ajouter les mesures de sécurité de l'article 32 en annexe.");

      if (x.sousTraitants === "specifique") add("sousTraitants", "ok", "Autorisation spécifique avec liste jointe : chaque ajout demandera l'accord écrit du client.");
      else if (x.sousTraitants === "generale") add("sousTraitants", "ok", "Autorisation générale : vous informez le client de tout ajout ou remplacement, et il peut s'y opposer. Joignez la liste actuelle.");
      else if (x.sousTraitants === "interdit") add("sousTraitants", "warn", "Interdiction totale : vérifiez que votre hébergeur, votre outil de tickets et vos sauvegardes n'ont pas accès aux données, sinon vous êtes en défaut dès le premier jour.", "Remplacer l'interdiction par une autorisation avec la liste de nos sous-traitants ultérieurs.");
      else add("sousTraitants", "bad", "Rien sur les sous-traitants ultérieurs : sans autorisation écrite, vous ne pouvez faire appel à aucun prestataire qui accède aux données (article 28, paragraphe 2).", "Prévoir une autorisation écrite, spécifique ou générale, avec la liste de nos sous-traitants ultérieurs.");

      if (x.assistance === "oui") add("assistance", "ok", "Aide prévue pour les demandes des personnes et pour la sécurité, les violations et l'analyse d'impact.");
      else if (x.assistance === "partiel") add("assistance", "warn", "L'aide n'est prévue que sur une partie : les points e et f couvrent les droits des personnes et les articles 32 à 36. Précisez aussi si ce temps est inclus ou facturé.", "Préciser l'aide pour les droits des personnes et les articles 32 à 36, et si ce temps est facturé.");
      else add("assistance", "bad", "Aucune aide prévue : les points e et f l'exigent.", "Ajouter l'aide pour les droits des personnes et les articles 32 à 36.");

      if (x.violation === "delai") {
        if (h === 0) add("violation", "warn", "Un délai de 0 heure n'est pas tenable : fixez un délai réaliste, 24 heures est un compromis fréquent.", "Fixer un délai réaliste pour la première alerte, par exemple 24 heures.");
        else if (h < 24) add("violation", "warn", pluriel(h, "heure") + " pour prévenir le client : il reste " + pluriel(reste, "heure") + " au client sur ses 72, mais ce délai suppose une astreinte. Chiffrez-la ou proposez 24 heures.", "Porter le délai de notification à 24 heures, ou chiffrer une astreinte.");
        else if (h <= 48) add("violation", "ok", pluriel(h, "heure") + " pour prévenir le client : il lui reste " + pluriel(reste, "heure") + " sur les 72 heures de l'article 33 pour notifier la CNIL, si besoin.");
        else if (h < 72) add("violation", "warn", pluriel(h, "heure") + " pour prévenir le client : il ne lui reste que " + pluriel(reste, "heure") + " sur ses 72. Le client voudra moins.", "Raccourcir le délai de notification pour laisser du temps au client.");
        else add("violation", "bad", pluriel(h, "heure") + " pour prévenir le client : il ne peut plus tenir ses 72 heures. L'article 33, paragraphe 2, demande de prévenir dans les meilleurs délais.", "Fixer un délai de notification nettement inférieur à 72 heures.");
      } else if (x.violation === "meilleurs") add("violation", "ok", "Dans les meilleurs délais : c'est le texte de l'article 33, paragraphe 2. Le client demandera souvent un chiffre.");
      else add("violation", "bad", "Rien sur les violations : vous devez prévenir le client dans les meilleurs délais (article 33, paragraphe 2), et l'aider pour sa notification.", "Ajouter l'engagement de notifier toute violation, avec un délai.");

      if (x.finContrat === "choix") add("finContrat", "ok", "Restitution ou suppression au choix du client, puis destruction des copies : c'est le point g.");
      else if (x.finContrat === "suppression") add("finContrat", "warn", "Le point g laisse le choix au client entre restitution et suppression. Prévoyez aussi le sort des sauvegardes.", "Laisser au client le choix entre restitution et suppression, sauvegardes comprises.");
      else add("finContrat", "bad", "Rien sur la fin du contrat : le point g exige la restitution ou la suppression des données.", "Ajouter la restitution ou la suppression des données en fin de contrat.");

      if (x.audits === "encadre") add("audits", "ok", "Audits prévus avec préavis, fréquence et frais : l'obligation du point h est respectée sans coût ouvert.");
      else if (x.audits === "libre") add("audits", "warn", "Audits à tout moment, sans modalités : le point h vous oblige à permettre les audits, pas à en payer le coût sans limite. Proposez un questionnaire d'abord, un audit par an, 30 jours de préavis.", "Encadrer les audits : questionnaire d'abord, un audit sur place par an, préavis de 30 jours, temps inclus puis facturé.");
      else add("audits", "bad", "Rien sur les audits : le point h exige de fournir les informations et de permettre les audits.", "Ajouter les informations à fournir et les modalités d'audit.");

      if (x.transferts === "aucun") add("transferts", "ok", "Aucune donnée hors de l'Union, outils de support compris.");
      else if (x.transferts === "cct") add("transferts", "ok", "Transferts encadrés : listez-les en annexe. Les clauses types de l'article 28 ne suffisent pas à encadrer un transfert.");
      else if (x.transferts === "nonencadre") add("transferts", "bad", "Transferts hors de l'Union sans encadrement : il faut un outil du chapitre V du RGPD, ou ne plus faire passer de données par cet outil.", "Encadrer les transferts hors de l'Union, ou les supprimer.");
      else add("transferts", "warn", "Vous ne savez pas : vérifiez où vos outils (hébergeur, tickets, e-mails, sauvegardes) traitent les données.", "Vérifier où nos outils traitent les données avant de signer.");
    }

    var nbOk = 0, nbWarn = 0, nbBad = 0, nbInfo = 0;
    c.forEach(function (p) { if (p.statut === "ok") nbOk++; else if (p.statut === "warn") nbWarn++; else if (p.statut === "bad") nbBad++; else nbInfo++; });

    var niveau, verdict, etat;
    if (x.role === "aucun") { niveau = "Sans objet"; verdict = "Pas de contrat de sous-traitance à signer : aucune donnée personnelle du client."; etat = "neutral"; }
    else if (x.role === "rt") { niveau = "Hors article 28"; verdict = "Pas de contrat de sous-traitance : vous êtes responsable de traitement pour cette prestation."; etat = "neutral"; }
    else if (x.role === "conjoint") { niveau = "Accord article 26"; verdict = "Responsables conjoints : prévoyez un accord au sens de l'article 26, pas un contrat de sous-traitance."; etat = "warn"; }
    else if (nbBad > 0) { niveau = "À compléter"; verdict = "À compléter avant de signer : " + pluriel(nbBad, "point bloquant", "points bloquants") + ", " + pluriel(nbWarn, "point") + " à revoir."; etat = "bad"; }
    else if (nbWarn > 0) { niveau = "À cadrer"; verdict = "Contrat signable après ajustements : " + pluriel(nbWarn, "point") + " à revoir."; etat = "warn"; }
    else { niveau = "Conforme"; verdict = "Contrat conforme à l'article 28 sur les 12 points contrôlés."; etat = "ok"; }

    var coutMise = round2(x.joursMiseEnPlace * x.tjm);
    var coutAudits = round2(x.joursAuditAn * x.tjm * x.dureeAns);
    var coutTotal = round2(coutMise + coutAudits);
    var montantDuree = round2(x.montantAnnuel * x.dureeAns);
    var part = montantDuree > 0 ? round2(coutTotal / montantDuree * 100) : 0;
    var coutAnnuel = round2(coutTotal / x.dureeAns);

    // Clause
    var clause;
    if (x.role === "aucun") clause = "Données personnelles. La présente prestation ne donne pas accès à des données à caractère personnel de [Client]. Si cela devait changer, un contrat conforme à l'article 28 du règlement (UE) 2016/679 serait signé avant tout accès.";
    else if (x.role === "rt") clause = "Données personnelles. Pour la présente prestation, [Prestataire] traite des données à caractère personnel pour ses propres finalités, en qualité de responsable de traitement. Aucun contrat de sous-traitance au sens de l'article 28 du règlement (UE) 2016/679 n'est requis ; chaque partie respecte ses propres obligations.";
    else if (x.role === "conjoint") clause = "Données personnelles. Les parties déterminent conjointement les finalités et les moyens du traitement. Un accord au sens de l'article 26 du règlement (UE) 2016/679, signé avant le démarrage, précise leurs obligations respectives, notamment pour l'information des personnes et l'exercice de leurs droits.";
    else {
      var notif = x.violation === "delai" && h > 0 && h < 72 ? "dans les " + pluriel(h, "heure") + " suivant sa connaissance" : x.violation === "meilleurs" ? "dans les meilleurs délais après en avoir pris connaissance" : "dans les [24] heures suivant sa connaissance";
      var sst = x.sousTraitants === "specifique" ? "n'a recours à d'autres sous-traitants qu'avec l'accord écrit préalable de [Client] (liste en annexe)" : "n'a recours à d'autres sous-traitants que dans les conditions prévues au contrat (liste en annexe, information préalable de 30 jours et droit d'objection de [Client])";
      var aud = x.joursAuditAn > 0 ? "Un audit par an est possible sur préavis de 30 jours ; " + pluriel(x.joursAuditAn, "jour") + " par an " + (x.joursAuditAn < 2 ? "est inclus" : "sont inclus") + ", le temps supplémentaire est facturé au tarif du présent devis." : "Les audits sont possibles sur préavis de 30 jours ; le temps passé est facturé au tarif du présent devis.";
      clause = "Protection des données personnelles. Pour l'exécution de la présente prestation, [Prestataire] traite des données à caractère personnel pour le compte de [Client], en qualité de sous-traitant au sens de l'article 28 du règlement (UE) 2016/679. Ce traitement est régi par un contrat de sous-traitance écrit, signé avant le démarrage, qui précise l'objet, la durée, la nature et la finalité du traitement, les types de données et les catégories de personnes concernées. [Prestataire] ne traite les données que sur instruction documentée de [Client], veille à la confidentialité de son personnel, applique les mesures de sécurité décrites en annexe, " + sst + ", signale toute violation de données " + notif + ", aide [Client] à répondre aux demandes des personnes concernées et à respecter les articles 32 à 36, et, au terme de la prestation, restitue ou supprime les données au choix de [Client]. " + aud + (x.transferts === "cct" ? " Les transferts de données hors de l'Union européenne sont encadrés conformément au chapitre V du règlement (liste en annexe)." : "");
    }

    // Actions
    var actions = [];
    c.forEach(function (p) { if ((p.statut === "bad" || p.statut === "warn") && p.demande) actions.push(p.demande); });
    if (st && x.sensibles === "oui") actions.push("Données sensibles : faites relire le contrat par votre délégué à la protection des données ou un avocat.");
    if (st && coutTotal > 0) actions.push("Ajoutez au devis le temps du cadre RGPD : " + fmtEur(coutMise) + " HT de mise en place et " + pluriel(x.joursAuditAn, "jour") + " d'audit par an, soit " + fmtEur(coutTotal) + " HT sur " + pluriel(x.dureeAns, "an") + ".");
    if (st) actions.push("Vérifiez que vos propres sous-traitants (hébergeur, outils) ont un contrat conforme, et gardez-en une copie.");
    if (x.role === "aucun") actions.push("Répondez par écrit au client que la prestation ne donne accès à aucune donnée personnelle.");
    if (x.role === "rt") actions.push("Expliquez au client pourquoi vous êtes responsable de traitement, et proposez une clause qui le dit.");
    if (x.role === "conjoint") actions.push("Préparez un accord entre responsables conjoints (article 26) à la place du contrat de sous-traitance.");

    // Courriel
    var corps;
    var demandes = c.filter(function (p) { return (p.statut === "bad" || p.statut === "warn") && p.demande; }).map(function (p) { return p.demande; });
    if (x.role === "aucun") corps = "Merci pour l'envoi de votre accord de traitement des données. Pour cette prestation, nous n'avons accès à aucune donnée personnelle de vos clients ou de vos salariés : il n'y a donc pas de contrat de sous-traitance au sens de l'article 28 du RGPD à signer. Si cela devait changer, nous en signerions un avant tout accès.";
    else if (x.role === "rt") corps = "Merci pour l'envoi de votre accord de traitement des données. Pour cette prestation, nous traitons les données pour nos propres finalités : nous sommes responsable de traitement, et un contrat de sous-traitance au sens de l'article 28 ne correspond pas à la situation. Nous vous proposons une clause qui précise le rôle de chacun.";
    else if (x.role === "conjoint") corps = "Merci pour l'envoi de votre accord de traitement des données. Comme nous décidons ensemble des finalités du traitement, nous vous proposons un accord entre responsables conjoints au sens de l'article 26 du RGPD, plutôt qu'un contrat de sous-traitance.";
    else {
      corps = "Merci pour l'envoi de votre accord de traitement des données. Nous agissons comme sous-traitant pour cette prestation et nous signerons un contrat conforme à l'article 28 du RGPD avant le démarrage.\n\n";
      if (demandes.length) corps += "Après relecture, " + pluriel(demandes.length, "point demande", "points demandent") + " un ajustement :\n\n" + demandes.map(function (d, i) { return (i + 1) + ". " + d; }).join("\n");
      else corps += "Après relecture, le document nous convient sur les douze points que nous avons vérifiés.";
      if (coutMise > 0) corps += "\n\nLa mise en place de ce cadre représente " + pluriel(x.joursMiseEnPlace, "jour") + " (" + fmtEur(coutMise) + " HT), ajouté en ligne séparée dans le devis mis à jour ci-joint.";
    }
    var message = "Objet : votre accord de traitement des données, devis n° [numéro]\n\nBonjour [Prénom],\n\n" + corps + "\n\nBonne journée,\n[Nom]\n[Société]";

    var lignes = [
      "Rôle : " + LABEL_SETS.role[x.role],
      "Contrat : " + LABEL_SETS.ecrit[x.ecrit]
    ];
    if (st) {
      lignes.push("Notification : " + (x.violation === "delai" ? pluriel(h, "heure") + ", il reste " + pluriel(reste, "heure") + " au client sur 72" : LABEL_SETS.violation[x.violation]));
      lignes.push("Sous-traitants ultérieurs : " + LABEL_SETS.sousTraitants[x.sousTraitants]);
      lignes.push("Audits : " + LABEL_SETS.audits[x.audits]);
    }
    lignes.push("Devis : " + fmtEur(x.montantAnnuel) + " HT par an sur " + pluriel(x.dureeAns, "an") + ", soit " + fmtEur(montantDuree) + " HT");
    lignes.push("Cadre RGPD : mise en place " + fmtEur(coutMise) + " HT, audits " + fmtEur(coutAudits) + " HT, total " + fmtEur(coutTotal) + " HT (" + fmtPct(part) + " du contrat)");
    lignes.push("Contrôle : " + pluriel(nbBad, "point bloquant", "points bloquants") + ", " + pluriel(nbWarn, "point") + " à revoir");
    lignes.push("Verdict : " + verdict);
    var recap = lignes.join("\n");

    return {
      x: x, controles: c, nbOk: nbOk, nbWarn: nbWarn, nbBad: nbBad, nbInfo: nbInfo, etat: etat, niveau: niveau, verdict: verdict,
      reste: reste, coutMise: coutMise, coutAudits: coutAudits, coutTotal: coutTotal, montantDuree: montantDuree, part: part, coutAnnuel: coutAnnuel,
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
  computeSousTraitance,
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
