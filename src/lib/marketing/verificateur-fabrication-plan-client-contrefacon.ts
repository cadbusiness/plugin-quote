/* eslint-disable */
// @ts-nocheck

  var SLUG = "verificateur-fabrication-plan-client-contrefacon";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "origine", label: "Origine de la forme ou du plan" },
    { id: "droit", label: "Droit de propriété intellectuelle identifié" },
    { id: "autorisation", label: "Titulaire et autorisation de fabriquer" },
    { id: "verification", label: "Vérification faite avant de fabriquer" },
    { id: "clause", label: "Clause de garantie dans le devis" },
    { id: "role", label: "Votre position de fabricant (articles L615-1, L521-1, L716-4)" },
    { id: "destination", label: "Pays de destination et exportation" },
    { id: "titre", label: "Durée du titre" },
    { id: "alerte", label: "Réclamation ou signal reçu" },
    { id: "assurance", label: "Assurance" }
  ];
  var LABEL_SETS = {
    origine: {
      client: "Plan ou fichier fourni par le client",
      commun: "Conçu avec le client (ses cotes, vos choix de fabrication)",
      atelier: "Conçu par votre atelier",
      copie: "Reproduction d'une pièce existante ou d'un échantillon"
    },
    droit: {
      ne_sait_pas: "Je ne sais pas",
      aucun_connu: "Aucun droit connu",
      brevet: "Brevet ou certificat d'utilité",
      modele: "Dessin ou modèle enregistré",
      marque: "Marque ou logo à reproduire sur la pièce",
      droit_auteur: "Forme originale protégée par le droit d'auteur"
    },
    titulaire: {
      sans_objet: "Sans objet (aucun droit identifié)",
      client: "Le client lui-même",
      tiers_licence: "Un tiers, avec une licence écrite au client",
      tiers_sans: "Un tiers, sans autorisation connue",
      inconnu: "Je ne sais pas qui"
    },
    verification: {
      aucune: "Aucune vérification",
      declaration_client: "Déclaration écrite du client",
      recherche_inpi: "Recherche dans les bases INPI et Espacenet",
      avis_conseil: "Avis d'un conseil en propriété industrielle ou d'un avocat"
    },
    clause: {
      aucune: "Aucune clause sur les plans et les droits",
      simple: "Le client garantit être titulaire, sans plus",
      complete: "Garantie, indemnisation, frais de défense, information et suspension"
    },
    assurance: {
      ne_sait_pas: "Je ne sais pas si ma RC couvre la contrefaçon",
      non: "Contrefaçon exclue de ma RC",
      oui: "Couverture confirmée par écrit par l'assureur"
    },
    destination: {
      france: "France",
      ue: "France et autres pays de l'Union européenne",
      export_hors_ue: "Export hors de l'Union européenne"
    },
    volume: {
      proto: "Prototype ou présérie (quelques pièces)",
      serie: "Série"
    },
    alerte: {
      aucune: "Aucune",
      doute: "Ressemblance remarquée avec un produit d'un tiers",
      mise_en_garde: "Lettre de mise en garde reçue (vous ou le client)",
      saisie: "Saisie-contrefaçon ou assignation"
    }
  };
  var DEFAULTS = {
    origine: "client",
    droit: "ne_sait_pas",
    titulaire: "sans_objet",
    verification: "declaration_client",
    clause: "simple",
    assurance: "ne_sait_pas",
    destination: "france",
    volume: "serie",
    alerte: "aucune",
    dateDepot: "2022-03-15",
    dateLivraison: "2026-11-27",
    dateCalcul: "2026-12-03",
    quantite: "2000",
    prixUnitaire: "18.40",
    tauxRedevance: "5"
  };
  var DATE_IDS = ["dateDepot", "dateLivraison", "dateCalcul"];
  var NUM_IDS = ["quantite", "prixUnitaire", "tauxRedevance"];
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var NOM_DROIT = {
    ne_sait_pas: "un droit non identifié",
    aucun_connu: "aucun droit connu",
    brevet: "un brevet",
    modele: "un dessin ou modèle enregistré",
    marque: "une marque",
    droit_auteur: "un droit d'auteur"
  };
  var ARTICLE_DROIT = {
    brevet: "articles L613-3 et L615-1",
    modele: "articles L513-4 et L521-1",
    marque: "articles L713-2 et L716-4",
    droit_auteur: "articles L122-4 et L335-3"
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
    var x = {};
    raw = raw || {};
    Object.keys(DEFAULTS).forEach(function (k) {
      var v = raw[k] === undefined || raw[k] === null ? DEFAULTS[k] : String(raw[k]);
      if (LABEL_SETS[k] && !Object.prototype.hasOwnProperty.call(LABEL_SETS[k], v)) v = DEFAULTS[k];
      x[k] = v;
    });
    x.identifie = x.droit !== "ne_sait_pas" && x.droit !== "aucun_connu";
    if (!x.identifie) x.titulaire = "sans_objet";
    else if (x.titulaire === "sans_objet") x.titulaire = "inconnu";
    x.D = parseDate(x.dateDepot);
    x.L = parseDate(x.dateLivraison);
    x.C = parseDate(x.dateCalcul);
    x.Q = Math.round(clampNum(x.quantite, 0, 10000000, 0));
    x.P = clampNum(x.prixUnitaire, 0, 1000000, 0);
    x.T = clampNum(x.tauxRedevance, 0, 50, 0);
    return x;
  }

  // Durée du titre : fin maximale et échéance de la période en cours.
  // Brevet : 20 ans à compter du dépôt (L611-2). Dessin ou modèle : périodes de 5 ans, 25 ans au plus (L513-1).
  // Marque : 10 ans indéfiniment renouvelable (L712-1).
  function dureeTitre(x) {
    var r = { applicable: false, finMax: NaN, periode: NaN, expire: false, connu: false };
    if (x.droit !== "brevet" && x.droit !== "modele" && x.droit !== "marque") return r;
    r.applicable = true;
    if (!isFinite(x.D) || !isFinite(x.C)) return r;
    r.connu = true;
    if (x.droit === "brevet") {
      r.finMax = addYears(x.D, 20);
      r.periode = r.finMax;
      r.expire = x.C >= r.finMax;
      return r;
    }
    if (x.droit === "modele") {
      r.finMax = addYears(x.D, 25);
      r.expire = x.C >= r.finMax;
      var k = 1;
      while (k < 5 && addYears(x.D, 5 * k) <= x.C) k++;
      r.periode = addYears(x.D, 5 * k);
      return r;
    }
    var j = 1;
    while (addYears(x.D, 10 * j) <= x.C && j < 100) j++;
    r.periode = addYears(x.D, 10 * j);
    return r;
  }

  function computeContrefacon(raw) {
    var x = normalize(raw);
    var c = [];
    var add = function (id, statut, texte) {
      var p = POINTS.filter(function (q) { return q.id === id; })[0];
      c.push({ id: id, point: p.label, statut: statut, texte: texte });
    };
    var dt = dureeTitre(x);
    var titreExpire = dt.applicable && dt.connu && dt.expire && x.droit !== "marque";
    var alerteForte = x.alerte === "mise_en_garde" || x.alerte === "saisie";

    // 1. Origine
    if (x.origine === "client") add("origine", "info", "Le plan vient du client : c'est lui qui sait d'où vient la forme et s'il a le droit de la faire fabriquer. Demandez-le par écrit, car c'est vous qui fabriquez.");
    else if (x.origine === "commun") add("origine", "info", "Conception partagée : notez dans le devis qui a fourni quoi (cotes, forme, choix de fabrication). En cas de réclamation, c'est ce partage qui dira qui garantit l'autre.");
    else if (x.origine === "atelier") add("origine", "info", "Vous avez conçu la pièce : le client attendra de vous une garantie. Vérifiez vous-même les droits des tiers et limitez votre garantie aux éléments que vous avez dessinés.");
    else add("origine", "warn", "Reproduire une pièce existante est la situation la plus exposée : une forme vendue sur le marché peut être couverte par un modèle, un brevet ou une marque. Demandez au client d'où vient la pièce et s'il en a les droits.");

    // 2. Droit identifié
    if (x.droit === "ne_sait_pas") add("droit", "warn", "Vous ne savez pas si la pièce est protégée. Demandez au client s'il existe un brevet, un modèle ou une marque, et sur quel produit il s'est inspiré.");
    else if (x.droit === "aucun_connu") add("droit", x.verification === "aucune" ? "warn" : "ok", x.verification === "aucune" ? "Aucun droit connu, mais personne n'a cherché : « aucun connu » ne veut pas dire « aucun »." : "Aucun droit connu après vérification. Gardez la trace de ce qui a été vérifié, et quand.");
    else add("droit", "info", "Droit identifié : " + NOM_DROIT[x.droit] + " (" + ARTICLE_DROIT[x.droit] + " du code de la propriété intellectuelle). Fabriquer sans l'accord du titulaire est un acte de contrefaçon.");

    // 3. Titulaire et autorisation
    if (!x.identifie) add("autorisation", "info", "Sans droit identifié, il n'y a pas d'autorisation à demander. Le point devient bloquant si un droit apparaît en cours de route.");
    else if (titreExpire) add("autorisation", "ok", "Le titre est expiré à la date de calcul : plus besoin d'autorisation pour la suite. Les fabrications faites pendant sa durée restent attaquables pendant cinq ans.");
    else if (x.titulaire === "client") add("autorisation", x.verification === "recherche_inpi" || x.verification === "avis_conseil" ? "ok" : "warn", x.verification === "recherche_inpi" || x.verification === "avis_conseil" ? "Le client est titulaire et c'est vérifié : il vous autorise à fabriquer en passant commande." : "Le client se dit titulaire. Demandez le numéro du titre et vérifiez le nom du titulaire dans la base de l'INPI.");
    else if (x.titulaire === "tiers_licence") add("autorisation", "warn", "Un tiers est titulaire et le client a une licence. Demandez une copie de la licence et vérifiez qu'elle permet de faire fabriquer par un sous-traitant, dans votre pays, pour cette quantité.");
    else if (x.titulaire === "tiers_sans") add("autorisation", "bad", "Un tiers est titulaire et personne n'a son accord. Ne fabriquez pas en l'état : la fabrication elle-même est interdite sans son consentement.");
    else add("autorisation", "bad", "Un droit existe mais vous ne savez pas à qui il appartient. Identifiez le titulaire avant de fabriquer.");

    // 4. Vérification
    if (x.verification === "aucune") add("verification", x.origine === "copie" ? "bad" : "warn", x.origine === "copie" ? "Copie d'une pièce existante sans aucune vérification : c'est le cas à ne pas lancer. Une recherche dans les bases de l'INPI et d'Espacenet prend une heure." : x.volume === "serie" ? "Personne n'a vérifié, et c'est une série. Demandez au moins une déclaration écrite du client, et faites une recherche simple avant de lancer l'outillage." : "Personne n'a vérifié. Pour un prototype, une déclaration écrite du client suffit souvent ; refaites le point avant la série.");
    else if (x.verification === "declaration_client") add("verification", "info", "La déclaration du client vous sert contre lui, pour vous retourner vers lui. Elle ne vous protège pas face au titulaire du droit, qui peut agir contre vous.");
    else if (x.verification === "recherche_inpi") add("verification", "ok", "Recherche faite dans les bases publiques. Gardez la date et les mots-clés : c'est utile pour montrer votre sérieux, même si la bonne foi n'exonère pas le fabricant d'un produit breveté.");
    else add("verification", "ok", "Avis d'un professionnel : c'est la vérification la plus sûre. Gardez-le avec le dossier.");

    // 5. Clause
    if (x.clause === "aucune") add("clause", x.origine === "atelier" ? "warn" : "bad", x.origine === "atelier" ? "Aucune clause : si un tiers attaque, le client se retournera vers vous sans limite écrite. Écrivez ce que vous garantissez, et jusqu'où." : "Aucune clause : vous fabriquez sur le plan d'un autre sans garantie écrite. En cas de réclamation, vous devrez prouver la faute du client pour vous retourner contre lui.");
    else if (x.clause === "simple") add("clause", "warn", "Le client garantit être titulaire, mais rien ne dit qui paie les frais de défense, les pièces bloquées et l'outillage. Complétez la clause.");
    else add("clause", "ok", "Clause complète : garantie, indemnisation, frais de défense, information et droit de suspendre. Vérifiez qu'elle figure dans le devis accepté, pas seulement dans vos conditions générales.");

    // 6. Position de fabricant
    if (x.droit === "brevet") add("role", "info", "Pour un brevet, la bonne foi ne protège que ceux qui ne fabriquent pas (article L615-1, alinéa 3). Le fabricant reste responsable, même s'il ignorait le brevet.");
    else if (x.droit === "modele" || x.droit === "marque" || x.droit === "droit_auteur") add("role", "info", "La fabrication fait partie des actes interdits sans l'accord du titulaire. Vous êtes en première ligne : c'est chez vous que la saisie-contrefaçon peut avoir lieu.");
    else add("role", "info", "Vous êtes le fabricant : si un droit apparaît, c'est votre fabrication qui sera visée en premier, avant la revente par le client.");

    // 7. Destination
    if (x.destination === "france") add("destination", "ok", "Vente en France : un titre français ou un titre européen valable en France suffit à vous viser. Rien de plus à vérifier sur ce point.");
    else if (x.destination === "ue") add("destination", "info", "Un titre français ne couvre que la France, mais le titulaire peut avoir un brevet européen ou un modèle de l'Union européenne. Élargissez la recherche aux pays de vente.");
    else add("destination", "warn", "L'exportation fait partie des actes interdits en France (articles L613-3 et L513-4), et la douane peut retenir les marchandises sur demande du titulaire. Le pays de destination a ses propres titres.");

    // 8. Durée du titre
    if (!dt.applicable) {
      if (x.droit === "droit_auteur") add("titre", "info", "Le droit d'auteur dure toute la vie de l'auteur et 70 ans après sa mort (article L123-1), sans dépôt. Il n'y a pas de date à vérifier dans une base.");
      else add("titre", "info", "Sans titre identifié, pas de date à contrôler. Si un titre apparaît, sa date de dépôt dira jusqu'à quand il peut être opposé.");
    } else if (!dt.connu) add("titre", "warn", "Indiquez la date de dépôt du titre et la date de calcul : la durée de protection en dépend.");
    else if (x.droit === "brevet") add("titre", dt.expire ? "ok" : "info", dt.expire ? "Brevet expiré le " + fmtDate(dt.finMax) + " au plus tard (20 ans après le dépôt, article L611-2)." : "Brevet en vigueur au plus tard jusqu'au " + fmtDate(dt.finMax) + " (20 ans après le dépôt, article L611-2), s'il est maintenu. Un certificat d'utilité dure 10 ans : vérifiez le type de titre.");
    else if (x.droit === "modele") add("titre", dt.expire ? "ok" : "info", dt.expire ? "Modèle expiré : 25 ans au plus depuis le dépôt, atteints le " + fmtDate(dt.finMax) + " (article L513-1)." : "Période en cours jusqu'au " + fmtDate(dt.periode) + ", prorogeable par périodes de 5 ans jusqu'au " + fmtDate(dt.finMax) + " au plus (article L513-1). Vérifiez la prorogation dans la base de l'INPI.");
    else add("titre", "info", "Une marque se renouvelle tous les 10 ans sans limite (article L712-1). Renouvellement suivant : " + fmtDate(dt.periode) + ".");

    // 9. Alerte
    if (x.alerte === "aucune") add("alerte", "ok", "Aucune réclamation reçue. Si une arrive, prévenez le client par écrit le jour même.");
    else if (x.alerte === "doute") add("alerte", "warn", "Une ressemblance a été remarquée. Signalez-la au client par écrit et demandez-lui de confirmer ses droits avant la prochaine livraison.");
    else if (x.alerte === "mise_en_garde") add("alerte", "bad", "Une mise en garde est arrivée. Ne reconnaissez rien, prévenez le client par écrit, appelez la garantie, et décidez avec lui de suspendre ou non la fabrication.");
    else add("alerte", "bad", "Saisie-contrefaçon ou assignation : consultez un avocat sans attendre, conservez tous les documents, appelez le client en garantie.");

    // 10. Assurance
    if (x.assurance === "oui") add("assurance", "info", "Couverture confirmée par écrit : vérifiez le plafond, la franchise et les conditions de déclaration, souvent courtes.");
    else if (x.assurance === "non") add("assurance", "warn", "La contrefaçon est exclue de votre assurance : la clause de garantie du client est votre seule protection financière.");
    else add("assurance", "warn", "Demandez à votre assureur si la contrefaçon est couverte. Elle est souvent exclue des contrats de responsabilité civile.");

    var nbOk = 0, nbWarn = 0, nbBad = 0, nbInfo = 0;
    c.forEach(function (p) { if (p.statut === "ok") nbOk++; else if (p.statut === "warn") nbWarn++; else if (p.statut === "bad") nbBad++; else nbInfo++; });
    var etat = nbBad > 0 ? "bad" : nbWarn > 0 ? "warn" : "ok";
    var verdict = nbBad > 0 ? "Risque élevé : " + pluriel(nbBad, "point bloquant", "points bloquants") + " à traiter avant de fabriquer ou de livrer." : nbWarn > 0 ? "Risque à réduire : " + pluriel(nbWarn, "point") + " à revoir." : "Risque maîtrisé : aucun point bloquant ni à revoir.";
    var niveau = nbBad > 0 ? "Élevé" : nbWarn > 0 ? "À réduire" : "Maîtrisé";

    var ca = round2(x.Q * x.P);
    var redevance = round2(ca * x.T / 100);
    var prescription = isFinite(x.L) ? addYears(x.L, 5) : NaN;
    var prescriptionLabel = isFinite(prescription) ? fmtDate(prescription) + " au plus tôt" : "date à saisir";
    var roleLabel = x.droit === "brevet" ? "Fabricant : responsable même de bonne foi" : x.identifie ? "Fabricant : acte interdit sans accord du titulaire" : "Fabricant : à vérifier avant de produire";
    var titreLabel;
    if (!dt.applicable) titreLabel = x.droit === "droit_auteur" ? "Vie de l'auteur et 70 ans" : "Sans objet";
    else if (!dt.connu) titreLabel = "date à saisir";
    else if (x.droit === "brevet") titreLabel = (dt.expire ? "Expiré, fin le " : "Au plus tard le ") + fmtDate(dt.finMax);
    else if (x.droit === "modele") titreLabel = dt.expire ? "Expiré, fin le " + fmtDate(dt.finMax) : "Période jusqu'au " + fmtDate(dt.periode) + ", 25 ans au plus le " + fmtDate(dt.finMax);
    else titreLabel = "Renouvellement le " + fmtDate(dt.periode);

    // Clause
    var cl = [];
    if (x.origine === "atelier") {
      cl.push("Conception et droits de propriété intellectuelle. Les pièces sont conçues par [atelier] d'après le cahier des charges du client. [Atelier] déclare n'avoir connaissance, à la date du devis, d'aucun droit de tiers sur la forme proposée.");
      cl.push("[Atelier] garantit le client contre toute action d'un tiers fondée sur un brevet, un dessin ou modèle, une marque ou un droit d'auteur et visant les seuls éléments qu'il a conçus, dans la limite du prix hors taxes de la commande. Cette garantie ne couvre pas les cotes, formes, logos et modifications imposés par le client.");
    } else {
      cl.push("Plans, modèles et droits de propriété intellectuelle. Les pièces sont fabriquées d'après les plans, modèles et spécifications " + (x.origine === "commun" ? "définis avec le client, qui en a fourni les cotes et la forme" : "fournis par le client") + ". Le client déclare être titulaire des droits de propriété intellectuelle sur ces éléments, ou disposer des autorisations nécessaires pour les faire fabriquer" + (x.destination === "france" ? "" : ", les exporter") + " et les commercialiser.");
      cl.push("Le client garantit [atelier] contre toute réclamation ou action d'un tiers fondée sur un brevet, un dessin ou modèle, une marque ou un droit d'auteur, et l'indemnise des condamnations prononcées, des frais de défense raisonnables et du coût des pièces et outillages devenus inutilisables.");
    }
    if (x.droit === "marque") cl.push("Les marques et logos à reproduire sur les pièces sont fournis par le client, qui garantit en être titulaire ou licencié pour ce produit.");
    cl.push("Chaque partie informe l'autre par écrit, sans délai, de toute réclamation reçue. En cas de réclamation, [atelier] peut suspendre la fabrication et les livraisons après en avoir informé le client par écrit, sans pénalité de retard ; les pièces déjà fabriquées restent dues.");
    var clause = cl.join(" ");

    // Actions
    var actions = [];
    if (alerteForte) {
      actions.push("Ne répondez pas sur le fond au titulaire et ne reconnaissez rien. Accusez réception et dites que vous examinez la demande.");
      actions.push("Envoyez le jour même au client le courrier ci-dessous, avec une copie de la réclamation.");
      if (x.alerte === "saisie") actions.push("Appelez un avocat aujourd'hui. Gardez tous les plans, bons de commande, factures et échanges : ils seront demandés.");
      else actions.push("Faites lire la réclamation par un conseil en propriété industrielle ou un avocat avant toute nouvelle livraison.");
    }
    c.forEach(function (p) {
      if (p.statut !== "bad" && p.statut !== "warn") return;
      if (p.id === "origine") actions.push("Demandez au client, par écrit, d'où vient la pièce reproduite et s'il en a les droits.");
      if (p.id === "droit") actions.push("Demandez au client s'il existe un brevet, un modèle ou une marque sur la pièce, et cherchez sur data.inpi.fr et Espacenet.");
      if (p.id === "autorisation" && p.statut === "bad") actions.push("Suspendez le lancement tant que le titulaire n'est pas identifié et que son accord n'est pas écrit.");
      if (p.id === "autorisation" && p.statut === "warn") actions.push(x.titulaire === "client" ? "Demandez le numéro du titre et vérifiez le titulaire dans la base de l'INPI." : "Demandez une copie de la licence et vérifiez qu'elle couvre la fabrication par un sous-traitant.");
      if (p.id === "verification") actions.push("Faites au moins une recherche dans les bases publiques avant de lancer l'outillage.");
      if (p.id === "clause") actions.push("Ajoutez la clause ci-dessous au devis, et faites-la accepter avec lui.");
      if (p.id === "destination") actions.push("Demandez la liste des pays de vente et élargissez la recherche à ces pays.");
      if (p.id === "titre") actions.push("Relevez la date de dépôt et l'état du titre dans la base de l'INPI.");
      if (p.id === "alerte" && x.alerte === "doute") actions.push("Signalez la ressemblance au client par écrit avant la prochaine livraison.");
      if (p.id === "assurance") actions.push("Demandez à votre assureur, par écrit, si la contrefaçon est couverte, avec quel plafond.");
    });
    if (actions.length === 0) actions.push("Rien de bloquant. Classez la déclaration du client, la recherche et le devis accepté dans le même dossier.");

    // Courrier
    var m = [];
    if (alerteForte) {
      m.push("Objet : commande n° [numéro], réclamation d'un tiers pour contrefaçon");
      m.push("Madame, Monsieur,");
      m.push("Nous avons reçu " + (x.alerte === "saisie" ? "une procédure (saisie-contrefaçon ou assignation)" : "une lettre de mise en garde") + " d'un tiers qui estime que les pièces fabriquées d'après vos plans reproduisent " + NOM_DROIT[x.droit] + " lui appartenant. Vous en trouverez la copie jointe. Nous ne lui avons rien reconnu.");
      if (x.clause === "aucune") m.push("Notre devis ne contient pas de clause sur ce point. Les plans venant de vous, nous vous demandons de nous confirmer par écrit que vous prenez en charge cette réclamation et ses conséquences.");
      else m.push("Conformément à la clause de notre devis sur les plans et les droits de propriété intellectuelle, nous vous demandons de prendre en charge cette réclamation et ses conséquences.");
      m.push("Merci de nous adresser sous huit jours les éléments qui établissent vos droits (numéro du titre, licence, antériorité) et vos instructions. Dans l'attente, nous suspendons les livraisons restantes ; les pièces déjà fabriquées restent à votre disposition.");
    } else {
      m.push("Objet : devis n° [numéro], plans fournis et droits de propriété intellectuelle");
      m.push("Madame, Monsieur,");
      m.push("Avant de lancer la fabrication de " + (fmtNum(x.Q) + (x.Q > 1 ? " pièces" : " pièce")) + " d'après " + (x.origine === "atelier" ? "notre conception" : x.origine === "copie" ? "la pièce que vous nous avez remise" : "vos plans") + ", nous avons besoin de trois confirmations écrites.");
      m.push("1. Qui est titulaire des droits sur la forme de la pièce (brevet, dessin ou modèle, marque, droit d'auteur), et sous quel numéro de titre s'il y en a un. 2. Si un tiers est titulaire, la copie de la licence qui vous permet de faire fabriquer cette pièce par un sous-traitant. 3. Les pays où les pièces seront vendues.");
      m.push("Notre devis contient une clause sur les plans et les droits de propriété intellectuelle. Merci de la relire avec votre acceptation.");
    }
    m.push("Bien cordialement,");
    m.push("[Nom, fonction, atelier]");
    var message = m.join("\n\n");

    var recap = [
      "Vérificateur fabrication sur plan client (hypothèses à adapter)",
      "Origine : " + LABEL_SETS.origine[x.origine],
      "Droit : " + LABEL_SETS.droit[x.droit] + " · titulaire : " + LABEL_SETS.titulaire[x.titulaire],
      "Vérification : " + LABEL_SETS.verification[x.verification] + " · clause : " + LABEL_SETS.clause[x.clause],
      "Destination : " + LABEL_SETS.destination[x.destination] + " · " + LABEL_SETS.volume[x.volume],
      "Valeur des pièces : " + fmtEur(ca) + " HT (" + (fmtNum(x.Q) + (x.Q > 1 ? " pièces" : " pièce")) + " à " + fmtEur(x.P) + ")",
      "Redevance hypothétique à " + fmtPct(x.T) + " : " + fmtEur(redevance),
      "Durée du titre : " + titreLabel,
      "Action du titulaire possible jusqu'au : " + prescriptionLabel,
      "Contrôle : " + pluriel(nbBad, "point bloquant", "points bloquants") + ", " + pluriel(nbWarn, "point") + " à revoir",
      "Verdict : " + verdict
    ].join("\n");

    return {
      x: x, controles: c, nbOk: nbOk, nbWarn: nbWarn, nbBad: nbBad, nbInfo: nbInfo, etat: etat, verdict: verdict, niveau: niveau,
      ca: ca, redevance: redevance, prescription: prescription, prescriptionLabel: prescriptionLabel, roleLabel: roleLabel,
      titre: dt, titreLabel: titreLabel, clause: clause, actions: actions, message: message, recap: recap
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
  NOM_DROIT,
  ARTICLE_DROIT,
  MOIS,
  computeContrefacon,
  normalize,
  dureeTitre,
  parseDate,
  toParts,
  addYears,
  fmtDate,
  isoDate,
  fmtNum,
  fmtEur,
  fmtPct,
  dec,
  round2 as round,
  round2,
  pluriel,
  clampNum,
};
