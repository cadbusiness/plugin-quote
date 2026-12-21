/* eslint-disable */
// @ts-nocheck

  var SLUG = "simulateur-notation-offre-marche-public";
  var DATE_ENV = "2026-08-21";
  var STATUT_LABELS = { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" };
  var POINTS = [
    { id: "ponderation", label: "Pondération" },
    { id: "environnement", label: "Critère environnemental" },
    { id: "methode", label: "Méthode de notation du prix" },
    { id: "notes", label: "Notes saisies" },
    { id: "rang", label: "Votre rang" },
    { id: "sensibilite", label: "Sensibilité à la méthode" },
    { id: "offreBasse", label: "Offre basse" },
    { id: "cout", label: "Coût de la réponse" }
  ];
  var LABEL_SETS = {
    procedure: { adaptee: "Procédure adaptée (MAPA)", formalisee: "Procédure formalisée" },
    methode: { classique: "Méthode classique : prix le plus bas / prix de l'offre", lineaire: "Notation linéaire entre le prix le plus bas et le plus élevé", moyenne: "Moyenne des offres", moyenne2: "Moyenne des offres, au carré" },
    methodePubliee: { oui: "Oui, écrite dans le règlement de la consultation", non: "Non, je fais une hypothèse" }
  };
  var METHODES = ["classique", "lineaire", "moyenne", "moyenne2"];
  var METHODE_COURT = { classique: "classique", lineaire: "linéaire", moyenne: "moyenne", moyenne2: "moyenne au carré" };
  var DATE_IDS = ["dateConsultation"];
  var NUM_BOUNDS = {
    poidsPrix: [0, 100, 50], poidsTech: [0, 100, 40], poidsEnv: [0, 100, 10],
    prixNous: [0, 100000000, 52400], techNous: [0, 100, 32], envNous: [0, 100, 7],
    prix1: [0, 100000000, 46800], tech1: [0, 100, 26], env1: [0, 100, 5],
    prix2: [0, 100000000, 58900], tech2: [0, 100, 35], env2: [0, 100, 8],
    prix3: [0, 100000000, 39500], tech3: [0, 100, 20], env3: [0, 100, 4],
    prix4: [0, 100000000, 0], tech4: [0, 100, 0], env4: [0, 100, 0],
    seuilAlerte: [0, 90, 20], dureeAns: [0, 20, 3], heuresReponse: [0, 1000, 25], tauxHoraire: [0, 1000, 48], tauxReussite: [0, 100, 25]
  };
  var NUM_IDS = Object.keys(NUM_BOUNDS);
  var DEFAULTS = { dateConsultation: "2027-01-11", procedure: "adaptee" };
  DEFAULTS.poidsPrix = "50"; DEFAULTS.poidsTech = "40"; DEFAULTS.poidsEnv = "10";
  DEFAULTS.methode = "classique"; DEFAULTS.methodePubliee = "oui";
  NUM_IDS.forEach(function (k) { if (!(k in DEFAULTS)) DEFAULTS[k] = String(NUM_BOUNDS[k][2]); });

  function round2(n) { return Math.round(n * 100 + (n >= 0 ? 1e-9 : -1e-9)) / 100; }
  function dec(n, d) {
    var s = (Math.round(Math.abs(n) * Math.pow(10, d) + 1e-9) / Math.pow(10, d)).toFixed(d);
    var parts = s.split(".");
    var ent = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    var neg = n < 0 && Number(s) !== 0;
    return (neg ? "-" : "") + ent + (parts[1] ? "," + parts[1] : "");
  }
  function fmtNum(n) { return dec(n, 2); }
  function fmtPts(n) { return dec(n, 2); }
  function fmtEur(n) { return dec(n, 2) + " €"; }
  function fmtEur0(n) { return dec(n, 0) + " €"; }
  function fmtPct(n) { return dec(n, 2) + " %"; }
  function fmtQte(n) { var s = String(round2(n)); return s.replace(".", ","); }
  function pluriel(n, mot) { return fmtQte(n) + " " + mot + (Math.abs(n) >= 2 ? "s" : ""); }
  function rangTexte(r) { return r === 1 ? "1er" : r + "e"; }
  function clampNum(v, k) {
    var b = NUM_BOUNDS[k];
    var n = typeof v === "number" ? v : parseFloat(String(v === undefined || v === null ? "" : v).replace(",", ".").replace(/\s/g, ""));
    if (!isFinite(n)) n = 0;
    if (n < b[0]) n = b[0];
    if (n > b[1]) n = b[1];
    return n;
  }
  function parseDay(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ""));
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    var t = new Date(Date.UTC(y, mo - 1, d));
    if (t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
    return m[0];
  }
  function fmtDate(iso) { var p = iso.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  function normalize(raw) {
    var x = {};
    NUM_IDS.forEach(function (k) { x[k] = clampNum(raw[k], k); });
    Object.keys(LABEL_SETS).forEach(function (k) { x[k] = LABEL_SETS[k][raw[k]] ? raw[k] : DEFAULTS[k]; });
    x.dateConsultation = parseDay(raw.dateConsultation);
    return x;
  }
  function notesPrix(prix, methode, w) {
    var n = prix.length;
    if (!n) return [];
    var mn = Math.min.apply(null, prix), mx = Math.max.apply(null, prix);
    var s = 0; prix.forEach(function (p) { s += p; });
    var a = s / n;
    return prix.map(function (p) {
      if (methode === "classique") return w * mn / p;
      if (methode === "lineaire") return mx === mn ? w : w * (1 - (p - mn) / (mx - mn));
      if (methode === "moyenne") return w * a / (a + p);
      return w * a * a / (a * a + p * p);
    });
  }
  function offresDe(x) {
    var o = [{ id: "nous", nom: "Votre offre", prix: x.prixNous, tech: x.techNous, env: x.envNous }];
    for (var i = 1; i <= 4; i++) if (x["prix" + i] > 0) o.push({ id: "c" + i, nom: "Concurrent " + i, prix: x["prix" + i], tech: x["tech" + i], env: x["env" + i] });
    return o;
  }
  function classer(offres, methode, w) {
    var np = notesPrix(offres.map(function (o) { return o.prix; }), methode, w);
    var rows = offres.map(function (o, i) { return { id: o.id, nom: o.nom, prix: o.prix, tech: o.tech, env: o.env, notePrix: np[i], total: np[i] + o.tech + o.env }; });
    rows.forEach(function (r) {
      var rg = 1;
      rows.forEach(function (s) { if (s !== r && s.total > r.total + 1e-9) rg++; });
      r.rang = rg;
    });
    return rows;
  }
  function marge(offres, methode, w, p) {
    var o = offres.map(function (q) { return q.id === "nous" ? { id: q.id, nom: q.nom, prix: p, tech: q.tech, env: q.env } : q; });
    var rows = classer(o, methode, w);
    var nous = rows[0], best = -Infinity;
    for (var i = 1; i < rows.length; i++) if (rows[i].total > best) best = rows[i].total;
    return nous.total - best;
  }
  function prixSeuil(offres, methode, w) {
    if (offres.length < 2 || offres[0].prix <= 0) return { etat: "na", prix: null };
    var hi = 1e9, lo = 0.01;
    if (marge(offres, methode, w, hi) >= -1e-9) return { etat: "toujours", prix: null };
    if (marge(offres, methode, w, lo) < -1e-9) return { etat: "jamais", prix: null };
    for (var k = 0; k < 200; k++) {
      var mid = (lo + hi) / 2;
      if (marge(offres, methode, w, mid) >= -1e-9) lo = mid; else hi = mid;
      if (hi - lo < 1e-7) break;
    }
    var px = Math.floor(lo);
    var guard = 0;
    while (guard++ < 5 && marge(offres, methode, w, px + 1) >= -1e-9) px++;
    while (guard++ < 10 && px > 0 && marge(offres, methode, w, px) < -1e-9) px--;
    return { etat: "seuil", prix: px };
  }
  function notePrixNous(offres, methode, w, p) {
    var o = offres.map(function (q) { return q.id === "nous" ? { id: q.id, prix: p, tech: q.tech, env: q.env } : q; });
    return notesPrix(o.map(function (q) { return q.prix; }), methode, w)[0];
  }
  function valeurPoint(offres, methode, w) {
    var p = offres[0].prix;
    if (offres.length < 2 || p <= 1 || w <= 0) return null;
    var d = (notePrixNous(offres, methode, w, p - 1) - notePrixNous(offres, methode, w, p + 1)) / 2;
    return d > 1e-12 ? 1 / d : null;
  }
  function alertes(offres, seuil) {
    var out = [];
    if (seuil <= 0 || offres.length < 2) return out;
    offres.forEach(function (o, i) {
      var s = 0, n = 0;
      offres.forEach(function (q, j) { if (j !== i) { s += q.prix; n++; } });
      var m = s / n;
      var ecart = (1 - o.prix / m) * 100;
      if (ecart >= seuil - 1e-9) out.push({ id: o.id, nom: o.nom, ecart: ecart, moyenne: m });
    });
    return out;
  }

  function computeNotation(raw) {
    var x = normalize(raw);
    var w = x.poidsPrix;
    var offresAll = offresDe(x);
    var valide = x.prixNous > 0;
    var offres = valide ? offresAll : [];
    var rows = valide ? classer(offres, x.methode, w) : [];
    var nous = valide ? rows[0] : null;
    var nConc = valide ? rows.length - 1 : offresAll.length - 1;
    var meilleurConc = null;
    rows.forEach(function (r) { if (r.id !== "nous" && (meilleurConc === null || r.total > meilleurConc.total + 1e-9)) meilleurConc = r; });
    var ecart = nous && meilleurConc ? nous.total - meilleurConc.total : null;
    var rangs = {};
    METHODES.forEach(function (m) { rangs[m] = valide ? classer(offres, m, w)[0].rang : null; });
    var seuil = valide ? prixSeuil(offres, x.methode, w) : { etat: "na", prix: null };
    var point = valide ? valeurPoint(offres, x.methode, w) : null;
    var al = valide ? alertes(offres, x.seuilAlerte) : [];
    var alNous = al.filter(function (a) { return a.id === "nous"; })[0] || null;
    var alConc = al.filter(function (a) { return a.id !== "nous"; });
    var somme = x.poidsPrix + x.poidsTech + x.poidsEnv;
    var coutReponse = round2(x.heuresReponse * x.tauxHoraire);
    var coutGagne = x.tauxReussite > 0 ? round2(coutReponse / (x.tauxReussite / 100)) : null;
    var valeurMarche = round2(x.prixNous * x.dureeAns);
    var partCout = coutGagne !== null && valeurMarche > 0 ? coutGagne / valeurMarche * 100 : null;
    var apresEnv = x.dateConsultation !== null && x.dateConsultation >= DATE_ENV;

    var controles = [];
    var add = function (id, statut, texte) { var p = POINTS.filter(function (q) { return q.id === id; })[0]; controles.push({ id: id, label: p.label, statut: statut, texte: texte }); };

    if (w <= 0) add("ponderation", "bad", "Le prix ou le coût doit faire partie des critères (article R2152-7). Indiquez son poids.");
    else if (Math.abs(somme - 100) > 1e-9) add("ponderation", "warn", "La pondération totalise " + fmtQte(somme) + " points au lieu de 100. Vérifiez le règlement de la consultation.");
    else add("ponderation", "ok", "Prix " + fmtQte(x.poidsPrix) + ", technique " + fmtQte(x.poidsTech) + ", environnement " + fmtQte(x.poidsEnv) + " : 100 points." + (x.procedure === "formalisee" ? " En procédure formalisée, la pondération est obligatoire sauf impossibilité objective (R2152-12)." : " En procédure adaptée, les critères et leurs modalités doivent figurer dans les documents de la consultation (R2152-11)."));

    if (x.dateConsultation === null) add("environnement", "warn", "Indiquez la date de lancement : la règle a changé le 21 août 2026.");
    else if (!apresEnv) add("environnement", "info", "Consultation lancée avant le 21 août 2026 : l'ancienne règle s'applique, le critère environnemental n'était pas obligatoire.");
    else if (x.poidsEnv > 0) add("environnement", "ok", "Consultation lancée depuis le 21 août 2026 avec un critère environnemental de " + pluriel(x.poidsEnv, "point") + " : préparez des preuves.");
    else add("environnement", "bad", "Consultation lancée depuis le 21 août 2026 sans critère environnemental : relisez le règlement (il peut être dans un sous-critère) et posez la question à l'acheteur.");

    if (x.methodePubliee === "oui") add("methode", "ok", "Méthode publiée : la simulation suit la règle annoncée. Si elle donne presque la même note à toutes les offres, elle peut neutraliser la pondération (CE, 3 novembre 2014, n° 373362).");
    else add("methode", "warn", "Méthode non publiée : l'acheteur n'est pas tenu de la publier. Regardez votre rang avec les quatre méthodes et demandez-la par le profil d'acheteur.");

    var notesKo = [];
    if (!valide) notesKo.push("votre prix est à indiquer");
    offresAll.forEach(function (o) {
      if (o.tech > x.poidsTech + 1e-9) notesKo.push(o.nom + " : note technique au-dessus de " + fmtQte(x.poidsTech));
      if (o.env > x.poidsEnv + 1e-9) notesKo.push(o.nom + " : note environnement au-dessus de " + fmtQte(x.poidsEnv));
    });
    if (notesKo.length) add("notes", "bad", "À corriger : " + notesKo.join(" ; ") + ".");
    else add("notes", "ok", "Les notes restent dans le barème de chaque critère.");

    if (!valide) add("rang", "info", "Indiquez votre prix pour obtenir un rang.");
    else if (nConc === 0) add("rang", "info", "Ajoutez au moins une offre concurrente pour simuler un classement.");
    else if (nous.rang === 1) add("rang", "ok", "1er sur " + rows.length + ", avec " + pluriel(round2(ecart), "point") + " d'avance sur " + meilleurConc.nom + ".");
    else add("rang", "warn", rangTexte(nous.rang) + " sur " + rows.length + ", à " + pluriel(round2(-ecart), "point") + " de " + meilleurConc.nom + ".");

    var rangsVals = METHODES.map(function (m) { return rangs[m]; });
    var stable = valide && nConc > 0 && rangsVals.every(function (r) { return r === rangsVals[0]; });
    var rangsTexte = METHODES.map(function (m) { return METHODE_COURT[m] + " " + (rangs[m] === null ? "?" : rangTexte(rangs[m])); }).join(", ");
    if (!valide || nConc === 0) add("sensibilite", "info", "Pas de comparaison possible sans votre prix et au moins une offre concurrente.");
    else if (stable) add("sensibilite", "ok", "Même rang avec les quatre méthodes : " + rangsTexte + ".");
    else add("sensibilite", "warn", "Votre rang change selon la méthode : " + rangsTexte + ". La méthode du règlement décide.");

    if (alNous) add("offreBasse", "warn", "Votre offre est " + fmtPct(alNous.ecart) + " sous la moyenne des autres offres : préparez la justification de votre prix (R2152-3).");
    else if (alConc.length) add("offreBasse", "info", alConc.map(function (a) { return a.nom + " est " + fmtPct(a.ecart) + " sous la moyenne des autres"; }).join(" ; ") + ". L'acheteur peut demander des justifications ; un écart de prix ne suffit pas à rejeter une offre (CE, 29 mai 2013, n° 366606).");
    else add("offreBasse", "ok", x.seuilAlerte > 0 ? "Aucune offre sous votre seuil d'alerte de " + fmtQte(x.seuilAlerte) + " %." : "Alerte désactivée.");

    if (coutGagne === null) add("cout", "warn", "Taux de réussite à 0 % : la réponse coûte " + fmtEur(coutReponse) + " sans espoir de retour. Indiquez un taux réaliste.");
    else if (partCout === null) add("cout", "info", "Réponse : " + fmtEur(coutReponse) + ", soit " + fmtEur(coutGagne) + " par marché gagné. Indiquez la durée pour comparer avec la valeur du marché.");
    else if (partCout > 10 + 1e-9) add("cout", "warn", "Réponses : " + fmtEur(coutGagne) + " par marché gagné, " + fmtPct(partCout) + " de la valeur du marché. C'est beaucoup : choisissez mieux les consultations.");
    else add("cout", "ok", "Réponses : " + fmtEur(coutGagne) + " par marché gagné, " + fmtPct(partCout) + " de la valeur du marché sur la durée.");

    var nBad = controles.filter(function (c) { return c.statut === "bad"; }).length;
    var nWarn = controles.filter(function (c) { return c.statut === "warn"; }).length;
    var niveau = nBad ? "Bloquant" : nWarn ? "À surveiller" : "Solide";
    var verdictClass = nBad ? "bad" : nWarn ? "warn" : "ok";
    var reste = nBad ? "" : nWarn ? " : " + pluriel(nWarn, "point") + " à revoir." : ".";
    var verdict;
    if (nBad) verdict = "Simulation à corriger : " + pluriel(nBad, "point") + " bloquant" + (nBad >= 2 ? "s" : "") + ".";
    else if (!valide || nConc === 0) { verdict = "Ajoutez votre prix et au moins une offre concurrente pour simuler un classement."; verdictClass = "neutral"; }
    else verdict = "Votre offre est au " + rangTexte(nous.rang) + " rang sur " + rows.length + " avec ces hypothèses" + reste;

    var actions = [];
    actions.push("Reprendre les sous-critères du règlement de la consultation comme plan du mémoire technique, dans le même ordre.");
    if (valide && nConc > 0 && !stable) actions.push(x.methodePubliee === "oui" ? "Simuler avec la méthode publiée seulement : avec une autre méthode, le classement change." : "Demander la méthode de notation du prix par le profil d'acheteur avant la date limite des questions.");
    if (valide && nConc > 0 && nous.rang > 1) actions.push("Il manque " + pluriel(round2(-ecart), "point") + " pour passer devant " + meilleurConc.nom + (point !== null ? " ; un point de prix vaut environ " + fmtEur0(point) + " HT, regardez d'abord ce que le mémoire peut gagner." : "."));
    if (valide && seuil.etat === "seuil" && nous.rang === 1) actions.push("Ne pas dépasser " + fmtEur0(seuil.prix) + " HT : au-delà, une offre concurrente passe devant avec ces hypothèses.");
    if (apresEnv && x.poidsEnv <= 0) actions.push("Poser la question du critère environnemental à l'acheteur.");
    if (x.poidsEnv > 0) actions.push("Préparer des preuves pour le critère environnemental : labels, fiches produits, formation des équipes, déplacements. Ne promettre que ce qui sera tenu pendant toute la durée.");
    if (alNous) actions.push("Préparer la décomposition du prix (heures, taux, fournitures, encadrement, marge) pour répondre en un jour à une demande de justification.");
    if (alConc.length) actions.push("Si vous perdez face à une offre très basse, demander les motifs du rejet et les caractéristiques de l'offre retenue.");
    if (partCout !== null && partCout > 10 + 1e-9) actions.push("Le coût des réponses dépasse 10 % de la valeur du marché : répondre à moins de consultations, mieux ciblées.");
    actions.push("Noter dans le dossier du client les notes obtenues, le rang et le nom de l'attributaire à l'issue de la consultation.");

    var plan = "Plan du mémoire technique (à caler sur les sous-critères du règlement)\n" +
      "1. Valeur technique (" + pluriel(x.poidsTech, "point") + ") : moyens affectés au marché, organisation, contrôle qualité, continuité de service, démarrage. Une partie par sous-critère, dans l'ordre du règlement.\n" +
      "2. Environnement (" + pluriel(x.poidsEnv, "point") + ") : produits et matériaux, consommation, déchets, déplacements, formation. Des faits chiffrés et des preuves jointes si le règlement le permet.\n" +
      "3. Cohérence avec le prix (" + pluriel(x.poidsPrix, "point") + " sur le prix) : les heures et les moyens annoncés doivent correspondre au bordereau de prix.\n" +
      "4. Relecture : une personne qui n'a pas écrit le mémoire relit le mémoire et le prix ensemble.";

    var formalisee = x.procedure === "formalisee";
    var message = "Objet : demande des motifs du rejet de notre offre\n\nMadame, Monsieur,\n\nNous avons bien reçu votre courrier nous informant que notre offre n'a pas été retenue pour la consultation [référence]. Nous vous en remercions.\n\n" +
      (formalisee ?
        "En complément des motifs indiqués dans votre notification (article R2181-3 du code de la commande publique), pourriez-vous nous communiquer, en application de l'article R2181-4, les caractéristiques et les avantages de l'offre retenue ?" :
        "En application de l'article R2181-2 du code de la commande publique, pourriez-vous nous communiquer les motifs du rejet de notre offre et, si elle n'était ni irrégulière, ni inacceptable, ni inappropriée, les caractéristiques et avantages de l'offre retenue ainsi que le nom de l'attributaire ?") +
      "\n\nLes notes obtenues par critère et par sous-critère nous seraient très utiles pour améliorer nos prochaines réponses.\n\nNous vous remercions par avance.\n\nBien cordialement,\n[Nom]\n[Société]";

    var lignes = rows.map(function (r) { return r.nom + " : " + fmtEur(r.prix) + " HT, prix " + fmtPts(r.notePrix) + ", technique " + fmtQte(r.tech) + ", environnement " + fmtQte(r.env) + ", total " + fmtPts(r.total) + ", " + rangTexte(r.rang); });
    var recap = "Simulation de notation (hypothèses saisies)\n" +
      "Consultation : " + (x.dateConsultation === null ? "date à indiquer" : "lancée le " + fmtDate(x.dateConsultation)) + ", " + LABEL_SETS.procedure[x.procedure] + "\n" +
      "Pondération : prix " + fmtQte(x.poidsPrix) + ", technique " + fmtQte(x.poidsTech) + ", environnement " + fmtQte(x.poidsEnv) + " ; méthode " + METHODE_COURT[x.methode] + (x.methodePubliee === "oui" ? " (publiée)" : " (hypothèse)") + "\n" +
      (lignes.length ? lignes.join("\n") + "\n" : "") +
      "Rangs selon la méthode : " + rangsTexte + "\n" +
      "Prix seuil : " + (seuil.etat === "seuil" ? fmtEur0(seuil.prix) + " HT" : seuil.etat === "toujours" ? "premier quel que soit le prix" : seuil.etat === "jamais" ? "le prix seul ne suffit pas" : "non calculé") + " · valeur d'un point : " + (point === null ? "non calculable" : fmtEur0(point) + " HT") + "\n" +
      "Coût de la réponse " + fmtEur(coutReponse) + (coutGagne === null ? "" : ", " + fmtEur(coutGagne) + " par marché gagné") + "\n" +
      "Niveau : " + niveau;

    return {
      x: x, valide: valide, rows: rows, nous: nous, meilleurConc: meilleurConc, ecart: ecart, rangs: rangs, stable: stable,
      seuil: seuil, point: point, alertes: al, alNous: alNous, alConc: alConc, somme: somme,
      coutReponse: coutReponse, coutGagne: coutGagne, valeurMarche: valeurMarche, partCout: partCout, apresEnv: apresEnv,
      controles: controles, nBad: nBad, nWarn: nWarn, niveau: niveau, verdict: verdict, verdictClass: verdictClass,
      actions: actions, plan: plan, message: message, recap: recap
    };
  }


export {
  SLUG,
  DATE_ENV,
  STATUT_LABELS,
  POINTS,
  LABEL_SETS,
  METHODES,
  METHODE_COURT,
  NUM_IDS,
  NUM_BOUNDS,
  DATE_IDS,
  DEFAULTS,
  computeNotation,
  normalize,
  notesPrix,
  classer,
  marge,
  prixSeuil,
  valeurPoint,
  alertes,
  offresDe,
  parseDay,
  fmtDate,
  fmtNum,
  fmtPts,
  fmtEur,
  fmtEur0,
  fmtPct,
  fmtQte,
  dec,
  pluriel,
  rangTexte,
  round2,
  clampNum,
};
