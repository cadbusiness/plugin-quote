/* eslint-disable */
// @ts-nocheck
  var SLUG = "verificateur-devis-devise-etrangere";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "paiement", label: "Monnaie de paiement" },
    { id: "indexation", label: "Clause de change et indexation" },
    { id: "taux", label: "Cours de conversion écrit" },
    { id: "clause", label: "Partage du risque de change" },
    { id: "couverture", label: "Couverture" },
    { id: "marge", label: "Marge dans le scénario défavorable" },
    { id: "delai", label: "Durée d'exposition" },
    { id: "acompte", label: "Acompte" },
    { id: "tva", label: "TVA et facture en devise" },
    { id: "procedure", label: "Recouvrement et procédure collective" }
  ];
  var LABEL_SETS = {
    devise: {
      usd: "Dollar US (USD)",
      gbp: "Livre sterling (GBP)",
      chf: "Franc suisse (CHF)",
      cad: "Dollar canadien (CAD)",
      xof: "Franc CFA d'Afrique de l'Ouest (XOF)",
      autre: "Autre devise"
    },
    client: {
      etranger: "Client établi hors de France, livraison hors de France",
      flux: "Client établi en France, opération avec un flux international",
      france: "Client établi en France, opération purement interne"
    },
    usage: {
      oui: "Oui, cette devise est d'usage courant pour ce type d'opération",
      non: "Non",
      inconnu: "Vous ne savez pas"
    },
    mode: {
      devise: "Prix en devise, payé en devise",
      contrevaleur: "Prix en devise, payé en euros à la contre-valeur",
      euros: "Prix en euros, une partie de vos coûts en devise"
    },
    clause: {
      aucune: "Rien sur le change",
      fixe: "Contre-valeur en euros à un cours fixé dans le devis",
      tunnel: "Partage : la variation au-delà d'un seuil est répercutée sur le prix",
      validite: "Seulement une durée de validité courte du prix"
    },
    couverture: {
      aucune: "Aucune",
      terme: "Change à terme avec votre banque",
      assurance: "Assurance change de Bpifrance Assurance Export"
    },
    tauxSource: {
      bce: "Taux de référence de la BCE à une date précise, écrit dans le devis",
      banque: "Cours de votre banque au jour du paiement",
      non: "Rien d'écrit"
    },
    tva: {
      france: "TVA française facturée",
      exoneree: "Opération exonérée, ou TVA due par le client",
      inconnu: "Vous ne savez pas"
    }
  };
  var DEFAULTS = {
    devise: "chf", client: "etranger", usage: "inconnu", mode: "devise", clause: "aucune", couverture: "aucune", tauxSource: "non", tva: "exoneree",
    montant: "184000", coutsEur: "150000", coutsDev: "13800", taux: "0.92", variation: "10", seuil: "3", acompte: "30", couvert: "0", delai: "150"
  };
  var CODES = { usd: "USD", gbp: "GBP", chf: "CHF", cad: "CAD", xof: "XOF", autre: "unités de devise" };
  var PARITE_XOF = 655.957;
  var PMT_LABELS = {
    permis: "Permis",
    justifier: "À justifier",
    interdit: "Non permis en l'état",
    euros: "Sans objet : paiement en euros"
  };

  function dec(v) {
    if (v === null || v === undefined) return NaN;
    var s = String(v).replace(/[\s\u00a0\u202f]/g, "").replace(",", ".");
    if (s === "" || !/^-?\d*\.?\d+$/.test(s)) return NaN;
    return parseFloat(s);
  }
  function round2(n) { return Math.round(n * 100) / 100; }
  function round4(n) { return Math.round(n * 10000) / 10000; }
  function grp(ip) { return String(ip).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function fmtNum(n) {
    var r = round2(n);
    var neg = r < 0; r = Math.abs(r);
    var ip = Math.floor(r), fp = Math.round((r - ip) * 100);
    if (fp === 100) { ip += 1; fp = 0; }
    var s = grp(ip);
    if (fp > 0) s += "," + (fp < 10 ? "0" : "") + fp;
    return (neg ? "-" : "") + s;
  }
  function fmtTaux(n) {
    var r = round4(n);
    var ip = Math.floor(r), fp = Math.round((r - ip) * 10000);
    if (fp === 10000) { ip += 1; fp = 0; }
    var s = grp(ip);
    if (fp > 0) { var f = String(fp); while (f.length < 4) f = "0" + f; s += "," + f.replace(/0+$/, ""); }
    return s;
  }
  function fmtEur(n) { return fmtNum(n) + " € HT"; }
  function fmtPct(n) { return fmtNum(n) + " %"; }
  function pluriel(n, s, p) { return n + " " + (n > 1 ? (p || s + "s") : s); }
  function clampNum(v, min, max, dflt) {
    var n = dec(v);
    if (!isFinite(n) || n < min) return dflt;
    return Math.min(n, max);
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function normalize(raw) {
    var x = {};
    raw = raw || {};
    Object.keys(DEFAULTS).forEach(function (k) {
      var v = raw[k] === undefined || raw[k] === null ? DEFAULTS[k] : String(raw[k]);
      if (LABEL_SETS[k] && !Object.prototype.hasOwnProperty.call(LABEL_SETS[k], v)) v = DEFAULTS[k];
      x[k] = v;
    });
    x.M = clampNum(x.montant, 0, 1000000000, 0);
    x.Ce = clampNum(x.coutsEur, 0, 1000000000, 0);
    x.Cd = clampNum(x.coutsDev, 0, 1000000000, 0);
    x.T = x.devise === "xof" ? PARITE_XOF : clampNum(x.taux, 0, 1000000, 0);
    x.V = x.devise === "xof" ? 0 : clampNum(x.variation, 0, 90, 0);
    x.S = clampNum(x.seuil, 0, 90, 0);
    x.A = clampNum(x.acompte, 0, 100, 0);
    x.H = clampNum(x.couvert, 0, 100, 0);
    x.J = Math.floor(clampNum(x.delai, 0, 3650, 0));
    x.code = CODES[x.devise];
    return x;
  }

  function scenario(x, m) {
    var T = x.T, t = T * (1 + m);
    var mc = x.clause === "tunnel" ? clamp(m, -x.S / 100, x.S / 100) : m;
    var R, cd;
    if (x.mode !== "euros") {
      var e = (x.mode === "contrevaleur" && x.clause === "fixe") ? 0 : (1 - x.A / 100) * (1 - x.H / 100);
      R = (x.M / T) * (1 - e) + (x.M * e) / (T * (1 + mc));
      cd = x.Cd / t;
    } else {
      var cdh = x.Cd * x.H / 100, cdu = x.Cd - cdh;
      R = x.M + (x.clause === "tunnel" ? (cdu / t - cdu / (T * (1 + mc))) : 0);
      cd = cdh / T + cdu / t;
    }
    return { m: m, t: t, R: round2(R), cd: round2(cd), marge: round2(R - x.Ce - cd) };
  }

  function computeDevise(raw) {
    var x = normalize(raw);
    var incomplet = !(x.M > 0) || !(x.T > 0);
    var code = x.code;
    var r = { x: x, incomplet: incomplet };
    var R0 = 0, CD0 = 0, marge0 = 0, bas = null, haut = null, worst = 0, impact = 0;
    if (!incomplet) {
      R0 = round2(x.mode !== "euros" ? x.M / x.T : x.M);
      CD0 = round2(x.Cd / x.T);
      marge0 = round2(R0 - x.Ce - CD0);
      bas = scenario(x, x.V / 100);
      haut = scenario(x, -x.V / 100);
      worst = Math.min(bas.marge, haut.marge, marge0);
      impact = round2(worst - marge0);
    }
    var defav = (!incomplet && bas && haut) ? (bas.marge <= haut.marge ? bas : haut) : null;
    r.R0 = R0; r.CD0 = CD0; r.marge0 = marge0; r.bas = bas; r.haut = haut; r.worst = worst; r.impact = impact;
    r.pct0 = R0 > 0 ? round2(marge0 / R0 * 100) : 0;

    // cours de rupture, sans clause ni couverture
    var be = { type: "aucun", t: 0, move: 0 };
    if (!incomplet) {
      if (x.mode !== "euros") {
        if (x.M - x.Cd <= 0) be = { type: "toujours", t: 0, move: 0 };
        else if (marge0 <= 0) be = { type: "deja", t: 0, move: 0 };
        else if (x.Ce > 0) { var ts = (x.M - x.Cd) / x.Ce; be = { type: "hausse", t: ts, move: round2((ts / x.T - 1) * 100), perte: round2((1 - x.T / ts) * 100) }; }
        else be = { type: "aucun", t: 0, move: 0 };
      } else {
        if (x.M - x.Ce <= 0) be = { type: "toujours", t: 0, move: 0 };
        else if (marge0 <= 0) be = { type: "deja", t: 0, move: 0 };
        else if (x.Cd > 0) { var tb = x.Cd / (x.M - x.Ce); be = { type: "baisse", t: tb, move: round2((1 - tb / x.T) * 100), gain: round2((x.T / tb - 1) * 100) }; }
        else be = { type: "aucun", t: 0, move: 0 };
      }
    }
    r.be = be;
    var beLabel;
    if (incomplet) beLabel = "À calculer";
    else if (be.type === "toujours") beLabel = "Aucun : la marge est nulle ou négative quel que soit le cours";
    else if (be.type === "deja") beLabel = "Aucun : la marge est déjà nulle ou négative au cours du devis";
    else if (be.type === "aucun") beLabel = x.mode !== "euros" ? "Aucun : vous n'avez pas de coûts en euros à couvrir" : "Aucun : vos coûts ne dépendent pas du cours";
    else if (be.type === "hausse") beLabel = "1 € = " + fmtTaux(be.t) + " " + code + ", soit un cours en hausse de " + fmtPct(be.move) + " (la devise perd " + fmtPct(be.perte) + " de sa valeur en euros)";
    else beLabel = "1 € = " + fmtTaux(be.t) + " " + code + ", soit un cours en baisse de " + fmtPct(be.move) + " (la devise gagne " + fmtPct(be.gain) + " de sa valeur en euros)";
    r.beLabel = beLabel;

    // monnaie de paiement
    var pmt;
    if (x.mode !== "devise") pmt = "euros";
    else if (x.client === "etranger" || x.usage === "oui") pmt = "permis";
    else if (x.client === "flux") pmt = "justifier";
    else if (x.usage === "inconnu") pmt = "justifier";
    else pmt = "interdit";
    r.pmt = pmt; r.pmtLabel = PMT_LABELS[pmt];

    var controles = [];
    function add(id, statut, texte) {
      var p = POINTS.filter(function (q) { return q.id === id; })[0];
      controles.push({ id: id, point: p.label, statut: statut, texte: texte });
    }
    var conversion = x.mode === "contrevaleur" || x.clause === "tunnel" || x.clause === "fixe";
    var protegeClause = (x.mode === "contrevaleur" && x.clause === "fixe") || x.clause === "tunnel";
    var expose = !incomplet && impact < 0;

    // 1. paiement
    if (pmt === "euros") add("paiement", "ok", x.mode === "contrevaleur" ? "Le prix est exprimé en devise mais payé en euros : le paiement en France se fait en euros, comme le demande l'article 1343-3 du code civil." : "Prix et paiement en euros : l'article 1343-3 du code civil est respecté.");
    else if (pmt === "permis" && x.client === "etranger") add("paiement", "ok", "Client et livraison hors de France : l'obligation procède d'une opération à caractère international, le paiement en devise est permis (article 1343-3, alinéa 2).");
    else if (pmt === "permis") add("paiement", "ok", "Entre professionnels, le paiement en devise est permis lorsque l'usage de cette monnaie est communément admis pour l'opération (article 1343-3, dernière phrase). Gardez une trace de cet usage.");
    else if (x.client === "flux") add("paiement", "warn", "Client établi en France : le paiement en devise repose sur le caractère international de l'opération. Gardez la preuve du flux (livraison à l'étranger, achats en devise), ou proposez un paiement en euros.");
    else if (pmt === "justifier") add("paiement", "warn", "Opération interne : le paiement en devise n'est permis entre professionnels que si l'usage de cette monnaie est communément admis pour l'opération. Vérifiez cet usage, sinon facturez en euros.");
    else add("paiement", "bad", "Opération interne, sans usage admis de la devise : le paiement en France doit se faire en euros (article 1343-3). Passez au paiement en euros, avec si besoin une clause de change.");

    // 2. indexation
    if (x.client !== "france") add("indexation", "info", "L'outil ne traite la question de l'indexation que pour un contrat purement interne.");
    else if (!(x.mode === "contrevaleur" || x.clause === "tunnel")) add("indexation", "info", "Pas de prix en euros qui varie avec un cours : rien à valider au titre de l'indexation.");
    else if (x.Cd > 0) add("indexation", "ok", "Contrat interne avec un prix en euros qui suit un cours : lecture prudente, c'est une indexation. Une partie de vos coûts est en devise, la relation directe avec votre activité exigée par l'article L. 112-2 du code monétaire et financier est défendable. Gardez les factures d'achat.");
    else add("indexation", "warn", "Contrat interne avec un prix en euros qui suit un cours, sans coûts en devise : la relation directe avec l'objet du contrat ou votre activité (article L. 112-2 du code monétaire et financier) sera difficile à montrer. Faites valider la clause.");

    // 3. taux
    if (conversion) {
      if (x.tauxSource === "bce") add("taux", "ok", "Le cours de référence et sa date sont écrits : chacun peut refaire le calcul. La BCE publie ses taux vers 16 h, heure d'Europe centrale, chaque jour ouvré, à titre d'information.");
      else if (x.tauxSource === "banque") add("taux", "warn", "Le cours de votre banque n'est pas vérifiable par le client et varie dans la journée. Écrivez une source publique et une date, par exemple le taux de référence de la BCE du jour ouvré précédent.");
      else add("taux", "bad", "La clause fait jouer un cours sans dire lequel ni à quelle date : le calcul sera contesté. Écrivez la source et la date du cours.");
    } else {
      if (x.tauxSource === "bce") add("taux", "ok", "Le cours retenu pour chiffrer est écrit avec sa source et sa date : utile pour expliquer le prix.");
      else add("taux", "info", "Aucune conversion n'est prévue au contrat : le cours ne sert qu'à votre calcul de marge. Notez-le quand même dans le dossier.");
    }

    // 4. clause
    if (x.mode === "contrevaleur" && x.clause === "fixe") add("clause", "ok", "Contre-valeur en euros à cours fixe : le client paie un montant en euros connu, le risque de change ne pèse plus sur vous pour la part vendue.");
    else if (x.clause === "fixe") add("clause", "warn", x.mode === "devise" ? "Un cours fixe n'a pas d'effet si le client paie en devise : vous encaissez toujours le même montant en devise. Prévoyez un partage, ou un paiement en euros." : "Un cours fixe n'a pas d'effet sur un prix déjà en euros : ce sont vos achats en devise qui varient. Prévoyez un partage sur ces achats.");
    else if (x.clause === "tunnel") add("clause", "ok", "Partage écrit : vous gardez la variation jusqu'à " + fmtPct(x.S) + ", le prix suit au-delà, dans les deux sens.");
    else if (x.clause === "validite") add("clause", expose ? "warn" : "info", "Une validité courte protège jusqu'à la commande seulement. Après la commande, la variation du cours jusqu'au paiement reste pour vous.");
    else add("clause", expose ? "warn" : "info", expose ? "Rien n'est écrit sur le change : toute la variation jusqu'au paiement est pour vous." : "Rien n'est écrit sur le change, mais le scénario testé ne fait pas varier votre marge.");

    // 5. couverture
    var eligible = x.devise === "usd" || x.devise === "gbp" || x.devise === "chf" || x.devise === "cad";
    if (x.couverture === "aucune") add("couverture", expose && !protegeClause ? "warn" : "info", expose && !protegeClause ? "Aucune couverture et aucune clause qui limite la variation : la marge dépend du cours le jour du paiement." : "Pas de couverture : la clause ou le scénario limite déjà l'effet du cours.");
    else if (x.H <= 0) add("couverture", "warn", "Couverture choisie, mais la part couverte est à 0 % : indiquez le montant réellement couvert.");
    else if (x.couverture === "assurance") {
      if (x.devise === "xof") add("couverture", "info", "Le franc CFA a une parité fixe avec l'euro : une assurance change n'apporte rien ici.");
      else if (x.mode === "euros" || x.client === "france") add("couverture", "warn", "L'assurance change de Bpifrance Assurance Export vise les entreprises qui exportent et remettent une offre en devise. Pour des achats en devise, voyez un achat à terme avec votre banque.");
      else if (!eligible) add("couverture", "warn", "Vérifiez que la devise figure sur la liste de Bpifrance Assurance Export : certaines devises sont acceptées seulement sous conditions.");
      else add("couverture", "ok", "Assurance change : la perte de change est couverte à 100 % par rapport au cours à terme garanti, et un gain de change est reversé. Conditions publiées par Bpifrance : part française minimale de 20 %, négoce exclu, prime minimale de 150 €.");
    } else add("couverture", "ok", "Change à terme : le cours est fixé avec votre banque pour la date prévue du paiement. Il diffère du cours du jour de quelques points de terme ; ajustez la date si le paiement glisse.");

    // 6. marge
    if (incomplet) add("marge", "info", "Indiquez le montant du devis et le cours pour calculer la marge.");
    else if (marge0 <= 0) add("marge", "bad", "La marge est déjà nulle ou négative au cours du devis : " + fmtEur(marge0) + ".");
    else if (worst < 0) add("marge", "bad", "Dans le scénario défavorable, la marge devient négative : " + fmtEur(worst) + " contre " + fmtEur(marge0) + " au cours du devis.");
    else if (worst < marge0 / 2) add("marge", "warn", "Dans le scénario défavorable, vous perdez plus de la moitié de la marge : " + fmtEur(worst) + " contre " + fmtEur(marge0) + ".");
    else add("marge", "ok", "Dans le scénario testé, la marge reste à " + fmtEur(worst) + " contre " + fmtEur(marge0) + " au cours du devis.");

    // 7. délai
    if (x.J > 90 && expose && x.couverture === "aucune" && !protegeClause) add("delai", "warn", "Plus de 90 jours entre le devis et le dernier paiement (" + pluriel(x.J, "jour") + "), sans clause ni couverture : plus le délai est long, plus le cours peut bouger.");
    else add("delai", "info", x.J > 0 ? "Exposition sur " + pluriel(x.J, "jour") + " entre le devis et le dernier paiement." : "Durée d'exposition non indiquée.");

    // 8. acompte
    if (x.mode === "euros") add("acompte", "info", "Prix en euros : l'acompte sécurise la trésorerie mais ne change rien au change sur vos achats.");
    else if (x.A <= 0) add("acompte", expose ? "warn" : "info", "Pas d'acompte : tout le prix est converti au cours du paiement final.");
    else add("acompte", "ok", "Acompte de " + fmtPct(x.A) + " : cette part est encaissée, donc convertie, dès la commande.");

    // 9. TVA
    if (x.tva === "france") add("tva", "info", "La facture peut être en devise, mais la TVA se détermine en euros, au dernier taux publié par la BCE au jour de l'exigibilité (CGI, article 266, 1 bis, et article 289, IV). Indiquez le taux sur la facture.");
    else if (x.tva === "exoneree") add("tva", "info", "Pas de TVA française facturée dans votre hypothèse : vérifiez les conditions de l'exonération ou de l'autoliquidation avec votre expert-comptable.");
    else add("tva", "warn", "Le régime de TVA n'est pas tranché : il décide de ce que la facture doit montrer en euros. Vérifiez-le avant d'envoyer le devis.");

    // 10. procédure
    add("procedure", "info", "Si le client ne paie pas, la contre-valeur en euros se fixe en principe au jour du paiement, sauf retard imputable à une partie (Cass. 1re civ., 18 décembre 1990, n° 88-20.232). S'il entre en procédure collective, la créance est convertie au cours de la date du jugement d'ouverture (code de commerce, article L. 622-25).");

    var nbOk = 0, nbWarn = 0, nbBad = 0, nbInfo = 0;
    controles.forEach(function (p) { if (p.statut === "ok") nbOk++; else if (p.statut === "warn") nbWarn++; else if (p.statut === "bad") nbBad++; else nbInfo++; });
    var etat = nbBad > 0 ? "bad" : nbWarn > 0 ? "warn" : "ok";
    var verdict;
    if (incomplet) verdict = "Indiquez le montant du devis et le cours pour calculer la marge.";
    else if (nbBad > 0) verdict = "À reprendre avant d'envoyer le devis : " + pluriel(nbBad, "point bloquant", "points bloquants") + (nbWarn > 0 ? ", " + pluriel(nbWarn, "point") + " à revoir." : ".");
    else if (nbWarn > 0) verdict = "Défendable, avec " + pluriel(nbWarn, "point") + " à revoir.";
    else verdict = "Le change est encadré : monnaie de paiement permise, cours écrit, risque partagé ou couvert.";

    // libellés
    r.R0Label = incomplet ? "À calculer" : fmtEur(R0);
    r.marge0Label = incomplet ? "À calculer" : fmtEur(marge0) + " (" + fmtPct(r.pct0) + " du prix)";
    r.defav = defav;
    r.worstLabel = incomplet ? "À calculer" : fmtEur(worst) + (defav && x.V > 0 ? " (cours à 1 € = " + fmtTaux(defav.t) + " " + code + ")" : " (aucune variation testée)");
    r.impactLabel = incomplet ? "À calculer" : fmtEur(impact);
    var tvaTexte = x.tva === "france"
      ? "TVA : la facture peut être libellée en " + code + ", mais le montant de TVA doit apparaître en euros, converti au dernier taux publié par la BCE au jour de l'exigibilité (CGI, 266, 1 bis ; 289, IV ; BOFiP BOI-TVA-DECLA-30-20-20-10, § 380 à 400). Ces articles sont abrogés au 1er janvier 2027 par l'ordonnance n° 2025-1247, mais ces deux dispositions restent en vigueur jusqu'à leur reprise par les textes réglementaires du code des impositions sur les biens et services."
      : "TVA : l'outil ne vérifie pas le régime de l'opération. Si une TVA française est due, son montant se détermine en euros au dernier taux publié par la BCE au jour de l'exigibilité.";
    r.tvaTexte = tvaTexte;
    r.xofTexte = x.devise === "xof" ? "Franc CFA : parité fixe de 655,957 francs CFA pour 1 euro depuis le 1er janvier 1999 (BCEAO). L'outil retient ce cours et aucune variation." : "";

    // clause
    var src = x.tauxSource === "bce" ? "taux de référence publié par la Banque centrale européenne le [date du devis]" : x.tauxSource === "banque" ? "cours de [votre banque] le [date du devis]" : "[source et date du cours à préciser]";
    function srcAt(quand) {
      return x.tauxSource === "bce" ? "le taux de référence publié par la Banque centrale européenne le jour ouvré qui précède " + quand : x.tauxSource === "banque" ? "le cours de [votre banque] le jour " + quand.replace(/^la /, "de la ").replace(/^le /, "du ") : "[le cours retenu pour " + quand + " : source et date à préciser]";
    }
    var cm = pmt === "interdit" ? "euros" : x.mode;
    var cc = pmt === "interdit" ? (x.Cd > 0 ? "tunnel" : "aucune") : x.clause;
    var cl = [];
    if (pmt === "interdit") cl.push("[Devis à repasser en euros : opération interne, paiement en euros.]");
    if (cm === "devise") {
      cl.push("Monnaie. Le prix est stipulé et payable en " + code + ".");
      if (cc === "tunnel") cl.push("Il est calculé sur un cours de référence de 1 euro = " + fmtTaux(x.T) + " " + code + " (" + src + "). Si " + srcAt("la facture de solde") + " s'écarte de plus de " + fmtPct(x.S) + " de ce cours, le solde est ajusté de la part de la variation qui dépasse " + fmtPct(x.S) + ", à la hausse comme à la baisse.");
    } else if (cm === "contrevaleur") {
      cl.push("Monnaie. Le prix est exprimé en " + code + " et payable en euros.");
      if (cc === "fixe") cl.push("La contre-valeur en euros est calculée au cours fixe de 1 euro = " + fmtTaux(x.T) + " " + code + " (" + src + "), quel que soit le cours au jour du paiement.");
      else if (cc === "tunnel") cl.push("La contre-valeur en euros est calculée au cours de référence de 1 euro = " + fmtTaux(x.T) + " " + code + " (" + src + "). Si " + srcAt("le paiement") + " s'écarte de plus de " + fmtPct(x.S) + " de ce cours, la contre-valeur suit la part de la variation qui dépasse " + fmtPct(x.S) + ", à la hausse comme à la baisse.");
      else cl.push("La contre-valeur en euros est calculée d'après " + srcAt("le paiement") + ".");
    } else {
      cl.push("Monnaie. Le prix est stipulé et payable en euros.");
      if (cc === "tunnel" && x.Cd > 0) cl.push("Il intègre des achats en " + code + " chiffrés au cours de 1 euro = " + fmtTaux(x.T) + " " + code + " (" + src + "). Si " + srcAt("la commande de ces achats") + " s'écarte de plus de " + fmtPct(x.S) + " de ce cours, le prix est ajusté de l'effet, sur ces achats, de la part de la variation qui dépasse " + fmtPct(x.S) + ", à la hausse comme à la baisse, sur justificatif.");
      else cl.push("Le prix est ferme et ne varie pas avec le cours des devises.");
    }
    if (cc === "validite") cl.push("Le prix est valable [nombre] jours à compter de la date du devis ; au-delà, il est recalculé au cours du jour.");
    if (cm !== "euros" && x.A > 0) cl.push("Un acompte de " + fmtPct(x.A) + " du prix est payable à la commande, dans la même monnaie que le solde.");
    cl.push("Les frais bancaires de chaque partie restent à sa charge.");
    if (x.tva === "france") cl.push("La TVA est déterminée en euros au dernier taux publié par la Banque centrale européenne au jour de son exigibilité, et ce taux figure sur la facture.");
    if (cm !== "euros") cl.push("Si le paiement intervient après l'échéance, la perte de change constatée entre l'échéance et le paiement est à la charge du client, en plus des pénalités de retard.");
    r.clause = cl.join(" ");

    // actions
    var actions = [];
    if (pmt === "interdit") actions.push("Repasser le devis en euros : prix en euros, avec si besoin une clause de change sur vos achats en devise.");
    if (pmt === "justifier") actions.push("Garder la preuve du caractère international de l'opération ou de l'usage de la devise, ou proposer un paiement en euros.");
    if (conversion && x.tauxSource !== "bce") actions.push("Écrire dans le devis la source et la date du cours : taux de référence de la BCE d'un jour précis.");
    if (!incomplet && impact < 0) actions.push("Effet du change dans le scénario défavorable : " + fmtEur(impact) + " sur la marge.");
    if (!incomplet && !protegeClause && expose) actions.push("Ajouter une clause de partage : vous gardez la variation jusqu'à " + fmtPct(x.S > 0 ? x.S : 3) + ", le prix suit au-delà.");
    if (x.couverture === "aucune" && expose && x.J > 90) actions.push("Demander à votre banque un cours à terme pour la date du paiement, ou étudier l'assurance change si vous exportez.");
    if (x.mode !== "euros" && x.A <= 0 && expose) actions.push("Prévoir un acompte à la commande : il réduit la part convertie au cours du paiement final.");
    if (x.tva === "inconnu") actions.push("Faire trancher le régime de TVA avant l'envoi.");
    if (x.tva === "france") actions.push("Faire figurer sur la facture la TVA en euros et le taux BCE retenu.");
    actions.push("Noter dans le dossier la devise, le cours du devis et sa source.");
    r.actions = actions;

    // courrier
    var msg;
    if (pmt === "interdit") {
      msg = "Objet : monnaie de paiement de notre devis\n\nBonjour,\n\nVous nous avez demandé un prix en " + code + ". Pour une opération réalisée en France entre nos deux entreprises, le paiement doit se faire en euros (article 1343-3 du code civil). Nous vous proposons donc un prix en euros" + (x.Cd > 0 ? ", avec une clause qui ne répercute que les fortes variations du cours sur nos achats en " + code : "") + ".\n\nNous restons à votre disposition pour en parler.\n\nCordialement,\n[Nom, fonction]";
    } else {
      var modeTxt = x.mode === "devise" ? "un prix en " + code + ", payable en " + code : x.mode === "contrevaleur" ? "un prix exprimé en " + code + " et payable en euros" : "un prix en euros";
      var clTxt = x.clause === "tunnel" ? " Nous gardons à notre charge les variations du cours jusqu'à " + fmtPct(x.S) + " ; au-delà, le prix suit, à la hausse comme à la baisse." : (x.mode === "contrevaleur" && x.clause === "fixe") ? " La contre-valeur en euros est calculée au cours fixe de 1 euro = " + fmtTaux(x.T) + " " + code + "." : x.clause === "validite" ? " Ce prix est valable pour une durée courte, indiquée dans le devis." : "";
      msg = "Objet : devise et cours de change de notre devis\n\nBonjour,\n\nNotre devis prévoit " + modeTxt + "." + (x.mode !== "euros" ? " Il est chiffré au cours de 1 euro = " + fmtTaux(x.T) + " " + code + (x.tauxSource === "bce" ? ", taux de référence de la Banque centrale européenne" : "") + "." : "") + clTxt + (x.mode !== "euros" && x.A > 0 ? " Un acompte de " + fmtPct(x.A) + " est payable à la commande." : "") + " Les frais bancaires de chaque partie restent à sa charge.\n\nMerci de nous confirmer votre accord sur ces points avec votre commande.\n\nCordialement,\n[Nom, fonction]";
    }
    r.message = msg;

    // récapitulatif
    var rc = [];
    rc.push("Devise : " + LABEL_SETS.devise[x.devise] + " ; " + LABEL_SETS.mode[x.mode] + " ; client : " + LABEL_SETS.client[x.client] + ".");
    rc.push("Paiement en devise : " + PMT_LABELS[pmt] + ".");
    if (!incomplet) {
      rc.push("Cours du devis : 1 € = " + fmtTaux(x.T) + " " + code + " ; variation testée : " + fmtPct(x.V) + " dans les deux sens.");
      rc.push("Prix en euros au cours du devis : " + fmtEur(R0) + " ; marge : " + fmtEur(marge0) + " (" + fmtPct(r.pct0) + ").");
      rc.push("Marge dans le scénario défavorable : " + fmtEur(worst) + " ; effet du change : " + fmtEur(impact) + ".");
      rc.push("Cours de rupture, sans clause ni couverture : " + beLabel + ".");
    } else rc.push("Montant ou cours manquant : calcul non fait.");
    rc.push("Clause : " + LABEL_SETS.clause[x.clause] + (x.clause === "tunnel" ? " (seuil " + fmtPct(x.S) + ")" : "") + " ; couverture : " + LABEL_SETS.couverture[x.couverture] + (x.couverture !== "aucune" ? " (" + fmtPct(x.H) + " couverts)" : "") + " ; acompte : " + fmtPct(x.A) + ".");
    rc.push("Points : " + nbBad + " bloquant(s), " + nbWarn + " à revoir.");
    rc.push("Verdict : " + verdict);
    r.recap = rc.join("\n");

    r.controles = controles; r.nbOk = nbOk; r.nbWarn = nbWarn; r.nbBad = nbBad; r.nbInfo = nbInfo; r.etat = incomplet ? "neutral" : etat; r.verdict = verdict;
    return r;
  }

export {
  SLUG,
  DEFAULTS,
  STATUT_LABELS,
  POINTS,
  LABEL_SETS,
  CODES,
  PMT_LABELS,
  PARITE_XOF,
  computeDevise,
  scenario,
  normalize,
  fmtNum,
  fmtTaux,
  fmtEur,
  fmtPct,
  dec,
  pluriel,
  round2,
  round4,
};
