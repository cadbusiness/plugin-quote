/* eslint-disable */
// @ts-nocheck


  var SLUG = "verificateur-preuve-facture-non-contestee-silence-client";
  var LABEL_SETS = {
    client: { commercant: "Commerçant (société, entreprise individuelle commerciale)", non_commercant: "Non commerçant (association, copropriété, particulier, profession libérale)" },
    devis: { signe: "Devis ou bon de commande signé par une personne identifiée", email: "Accord par e-mail d'une adresse identifiée", oral: "Accord oral ou par téléphone", aucun: "Aucun accord retrouvé" },
    supplement: { ecrit: "Supplément demandé par écrit signé", email: "Supplément demandé par e-mail identifié", oral: "Supplément demandé à l'oral ou sur le chantier", aucun: "Aucune trace de demande" },
    livraison: { bl_signe: "Bon de livraison ou procès-verbal signé par le client", bl_non_signe: "Bon de livraison émis, non signé", transporteur: "Seule la preuve de dépôt ou de transport existe", aucune: "Aucune trace de livraison ou d'exécution" },
    envoi: { accuse: "Facture envoyée avec accusé de réception ou dépôt daté sur la plateforme du client", email: "Facture envoyée par e-mail simple", courrier: "Facture envoyée par courrier simple", inconnu: "Envoi non tracé" },
    cgv: { signees: "Conditions signées ou acceptées par le client, avec délai de contestation", non_signees: "Clause seulement au dos des factures ou sur le site", aucune: "Aucune clause sur la contestation" },
    admission: { rien: "Rien : le client n'a ni payé ni écrit", paiement: "Paiement d'une partie de la facture sans réserve", ecrit: "Écrit du client qui reconnaît la prestation ou le prix" },
    relances: { aucune: "Aucune relance", simple: "Relance simple (téléphone, e-mail sans suite)", ecrite: "Relance écrite datée, reçue par le client" },
    contestation: { aucune: "Pas de contestation à ce jour", supplement: "Le client conteste la partie hors devis", tout: "Le client conteste toute la facture" }
  };
  var STATUT_LABELS = { ok: "Rien à signaler", warn: "À renforcer", bad: "Problème", info: "Information" };
  var NIVEAU_LABELS = { solide: "Bien prouvé", moyen: "À l'appréciation du juge", fragile: "À prouver autrement", aucun: "Aucune somme" };
  var NUM_BOUNDS = { montantDevis: [0, 10000000, "49800"], montantSupp: [0, 10000000, "3840"], delaiPaiement: [0, 120, "30"], tauxPen: [0, 30, "12"], nbCommandes: [0, 1000, "0"], delaiClause: [0, 365, "0"] };
  var NUM_IDS = ["montantDevis", "montantSupp", "delaiPaiement", "tauxPen", "nbCommandes", "delaiClause"];
  var INT_IDS = { delaiPaiement: 1, nbCommandes: 1, delaiClause: 1 };
  var SEL_IDS = ["client", "devis", "supplement", "livraison", "envoi", "cgv", "admission", "relances", "contestation"];
  var DATE_IDS = ["dateFacture", "dateRef"];
  var DEFAULTS = { client: "commercant", devis: "signe", supplement: "oral", livraison: "bl_signe", envoi: "email", cgv: "non_signees", admission: "rien", relances: "simple", contestation: "supplement", dateFacture: "2026-10-19", dateRef: "2026-12-14" };
  NUM_IDS.forEach(function (k) { DEFAULTS[k] = NUM_BOUNDS[k][2]; });
  var JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  var MOIS_NOMS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  function dim(y, m) { return [31, (y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; }
  function toDay(s) {
    if (typeof s !== "string") return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (y < 2000 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > dim(y, mo)) return null;
    return Math.round(Date.UTC(y, mo - 1, d) / 86400000);
  }
  function fromDay(n) { var dt = new Date(n * 86400000); return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate(), w: dt.getUTCDay() }; }
  function fmtDate(n) { var p = fromDay(n); return JOURS[p.w] + " " + (p.d === 1 ? "1er" : p.d) + " " + MOIS_NOMS[p.m - 1] + " " + p.y; }
  function grp(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function fmtC(c) { var a = Math.abs(c); var e = Math.floor(a / 100); var k = a % 100; return grp(String(e)) + "," + (k < 10 ? "0" : "") + k + " €"; }
  function fmtNb(x) { return grp(String(Math.round(x))); }
  function toCents(x) { return Math.round(x * 100 + 1e-9); }
  function divRound(a, b) { return Math.floor((2 * a + b) / (2 * b)); }
  function clampNum(v, k) {
    var b = NUM_BOUNDS[k];
    if (v === "" || v === null || v === undefined) return null;
    var x = typeof v === "number" ? v : Number(String(v).replace(",", "."));
    if (!isFinite(x) || x < b[0] || x > b[1]) return null;
    if (INT_IDS[k] && Math.floor(x) !== x) return null;
    return x;
  }
  var PTS = { signe: 3, ecrit: 3, email: 2, oral: 1, aucun: 0 };
  var LIV = { bl_signe: 3, bl_non_signe: 1, transporteur: 1, aucune: 0 };
  // Niveau de la partie couverte par le devis
  function niveauDevis(v) {
    var d = PTS[v.devis], l = LIV[v.livraison], adm = v.admission !== "rien", rel = v.nbCommandes >= 3;
    if (v.client === "non_commercant") {
      if (d >= 2 && l >= 3) return "solide";
      if (d >= 2 && l >= 1) return "moyen";
      return v.admission === "ecrit" && l >= 1 ? "moyen" : "fragile";
    }
    if (d >= 2) { if (l >= 3) return "solide"; return (l >= 1 || adm) ? "moyen" : "fragile"; }
    if (d === 1) return (l >= 3 || adm) ? "moyen" : "fragile";
    return (adm && l >= 1) || (rel && l >= 3) ? "moyen" : "fragile";
  }
  // Niveau de la partie hors devis : un paiement partiel ne vaut pas accord sur le supplément
  function niveauSupp(v) {
    var s = PTS[v.supplement], l = LIV[v.livraison], ecrit = v.admission === "ecrit", rel = v.nbCommandes >= 3;
    if (v.client === "non_commercant") {
      if (s >= 2 && l >= 3) return "solide";
      if (s >= 2 && l >= 1) return "moyen";
      return ecrit && l >= 1 ? "moyen" : "fragile";
    }
    if (s === 3) return l >= 1 ? "solide" : "moyen";
    if (s === 2) return l >= 3 ? "solide" : "moyen";
    if (s === 1) return (ecrit || (rel && l >= 3)) ? "moyen" : "fragile";
    return ecrit ? "moyen" : "fragile";
  }
  function normalize(raw) {
    var o = {}, errs = [];
    SEL_IDS.forEach(function (k) { var x = raw[k]; o[k] = (x !== undefined && Object.prototype.hasOwnProperty.call(LABEL_SETS[k], x)) ? x : DEFAULTS[k]; });
    NUM_IDS.forEach(function (k) { var x = clampNum(raw[k], k); if (x === null) errs.push(k); o[k] = x; });
    DATE_IDS.forEach(function (k) { var d = toDay(raw[k]); if (d === null) errs.push(k); o[k] = d; });
    if (errs.length === 0) {
      if (toCents(o.montantDevis) + toCents(o.montantSupp) < 1) errs.push("montantDevis");
      if (o.dateRef < o.dateFacture) errs.push("dateRef");
    }
    return { v: o, errs: errs };
  }
  function computeProof(raw) {
    var N = normalize(raw || {}), v = N.v, r = { ok: false, errs: N.errs, v: v };
    if (N.errs.length) { r.verdict = { niveau: "bad", texte: "Vérifiez les champs : " + N.errs.join(", ") + "." }; return r; }
    r.ok = true;
    var A = toCents(v.montantDevis), B = toCents(v.montantSupp), T = A + B, tp = toCents(v.tauxPen);
    r.totalC = T;
    r.nivA = A > 0 ? niveauDevis(v) : "aucun";
    r.nivB = B > 0 ? niveauSupp(v) : "aucun";
    r.sum = { solide: 0, moyen: 0, fragile: 0 };
    if (A > 0) r.sum[r.nivA] += A;
    if (B > 0) r.sum[r.nivB] += B;
    r.contesteC = v.contestation === "tout" ? T : (v.contestation === "supplement" ? B : 0);
    r.incontesteC = T - r.contesteC;
    r.joursFacture = v.dateRef - v.dateFacture;
    r.echeance = v.dateFacture + v.delaiPaiement;
    r.joursRetard = Math.max(0, v.dateRef - r.echeance);
    r.penIncontesteC = divRound(r.incontesteC * tp * r.joursRetard, 3650000);
    r.penTotalC = divRound(T * tp * r.joursRetard, 3650000);
    r.clauseValable = v.cgv === "signees" && v.delaiClause > 0;
    r.limite = r.clauseValable ? v.dateFacture + v.delaiClause : null;
    r.tardive = r.clauseValable && v.contestation !== "aucune" && v.dateRef > r.limite;
    var C = [];
    C.push({ label: "Statut du client", statut: v.client === "commercant" ? "ok" : "warn", texte: v.client === "commercant" ? "Entre commerçants, les actes de commerce se prouvent par tous moyens (article L110-3 du code de commerce). Le client doit bien être commerçant pour cet acte." : "Pour un client non commerçant, un acte juridique au-dessus du seuil fixé par décret se prouve par écrit (article 1359 du code civil), avec des exceptions (articles 1360 et 1361). Un accord oral ne vous suffit pas au-dessus de ce seuil." });
    C.push({ label: "Accord sur la partie couverte par le devis", statut: A === 0 ? "info" : (v.devis === "signe" || v.devis === "email" ? "ok" : (v.devis === "oral" ? "warn" : "bad")), texte: A === 0 ? "Aucune somme sous devis dans cette facture." : (v.devis === "signe" ? "Le devis ou le bon de commande signé est votre meilleure pièce : gardez-le avec l'identité et la fonction du signataire (articles 1359 et 1367)." : (v.devis === "email" ? "Un écrit électronique a la même force probante que le papier si l'on identifie la personne dont il émane et si l'on conserve le message intact (article 1366). Conservez le fichier d'origine, pas une capture." : (v.devis === "oral" ? "Un accord oral reste à prouver (article 1353 : celui qui réclame doit prouver). Cherchez un e-mail, un bon de commande ou un acompte qui le confirme." : "Sans trace de l'accord, la facture seule ne le prouve pas : nul ne peut se constituer de titre à soi-même (article 1363)."))) });
    C.push({ label: "Accord sur la partie hors devis", statut: B === 0 ? "info" : (v.supplement === "ecrit" || v.supplement === "email" ? "ok" : "bad"), texte: B === 0 ? "Aucune somme hors devis dans cette facture." : (v.supplement === "ecrit" ? "Le supplément est demandé par écrit signé : c'est ce que le juge regardera d'abord." : (v.supplement === "email" ? "Le supplément est demandé par e-mail identifié : gardez le message d'origine et reliez-le à la ligne de la facture." : "Un supplément demandé à l'oral ou sans trace est le cas le plus fragile : le silence du client après la facture ne le prouve pas à lui seul (article 1120 ; Cass. 1re civ., 16 avril 1996, n° 94-16.528, travaux non prévus au devis).")) });
    C.push({ label: "Preuve de livraison ou d'exécution", statut: v.livraison === "bl_signe" ? "ok" : (v.livraison === "aucune" ? "bad" : "warn"), texte: v.livraison === "bl_signe" ? "Un bon de livraison ou un procès-verbal signé prouve que la chose ou la prestation est arrivée chez le client." : (v.livraison === "aucune" ? "Dans l'affaire jugée le 16 mars 2022 (Cass. com., n° 20-22.269), la cour d'appel avait exigé du créancier qu'il justifie de l'enlèvement des marchandises commandées, et la Cour de cassation ne l'a pas censurée. Sans trace de livraison, la facture ne suffit pas." : "Un bon non signé ou un dépôt chez un transporteur prouve moins qu'une signature du client : retrouvez un écrit du client qui mentionne la livraison.") });
    C.push({ label: "Envoi de la facture", statut: v.envoi === "accuse" ? "ok" : (v.envoi === "inconnu" ? "bad" : "warn"), texte: v.envoi === "accuse" ? "Vous pouvez dater la réception : le silence est alors compté à partir d'une date certaine." : (v.envoi === "inconnu" ? "Sans trace d'envoi, vous ne pouvez même pas dire depuis quand le client se tait." : "Un envoi simple se prouve moins bien. Gardez l'e-mail avec son en-tête, ou envoyez les prochaines factures avec accusé de réception.") });
    C.push({ label: "Clause de contestation des factures", statut: v.cgv === "signees" && v.delaiClause > 0 ? "ok" : "warn", texte: v.cgv === "signees" ? (v.delaiClause > 0 ? "Le client a accepté un délai de " + v.delaiClause + " jours pour contester : la limite tombe le " + fmtDate(r.limite) + ". Une clause de ce type est à faire relire : on n'a pas lu de décision sur sa validité." : "Les conditions acceptées ne fixent aucun délai : le chiffre manque pour que la clause serve.") : (v.cgv === "non_signees" ? "Des conditions qui ne figurent qu'au dos des factures ou sur le site n'ont d'effet que si le client les a connues et acceptées (article 1119). Le 16 mars 2022, des conditions imprimées au dos de factures ont été jugées non acceptées (Cass. com., n° 20-22.269)." : "Rien n'oblige le client à contester dans un délai : le silence ne vaut pas acceptation (article 1120), sauf relations d'affaires ou circonstances particulières.") });
    var ctexte, cstat;
    if (v.contestation === "aucune") { cstat = "info"; ctexte = "Pas de contestation : le client se tait depuis " + fmtNb(r.joursFacture) + " jours. Ce silence ne prouve rien à lui seul, mais il ne vous nuit pas : préparez le dossier avant qu'il parle."; }
    else if (r.clauseValable) { cstat = r.tardive ? "ok" : "warn"; ctexte = r.tardive ? "La contestation arrive " + fmtNb(r.joursFacture) + " jours après la facture, après la limite de " + fmtDate(r.limite) + " prévue par la clause acceptée. Citez la clause, mais gardez aussi vos preuves de fond." : "La contestation arrive dans le délai prévu par la clause (limite le " + fmtDate(r.limite) + ") : la clause ne vous aide pas, il faut prouver sur le fond."; }
    else { cstat = "info"; ctexte = "La contestation arrive " + fmtNb(r.joursFacture) + " jours après la facture. Sans clause acceptée, son retard ne vaut pas acceptation à lui seul : le juge regarde l'ensemble des circonstances."; }
    C.push({ label: "Moment de la contestation", statut: cstat, texte: ctexte });
    C.push({ label: "Comportement du client", statut: v.admission === "rien" ? "warn" : "ok", texte: v.admission === "rien" ? "Le client n'a ni payé ni écrit : il ne reste que son silence, qui ne vaut pas acceptation (Cass. 1re civ., 16 avril 1996 ; Cass. com., 8 octobre 1996, n° 95-10.477)." : (v.admission === "paiement" ? "Un paiement partiel sans réserve compte pour la partie payée, mais il ne prouve pas l'accord sur un supplément qu'il ne vise pas." : "Un écrit du client qui reconnaît la prestation ou le prix est une pièce forte, parce qu'il vient de lui (article 1362 : commencement de preuve par écrit).") });
    C.push({ label: "Relances", statut: v.relances === "ecrite" ? "ok" : "warn", texte: v.relances === "ecrite" ? "Une relance écrite datée montre que le client a été mis en demeure de réagir. Gardez la preuve de sa réception." : "Une relance par téléphone ou sans trace ne se prouve pas. Envoyez une relance écrite qui rappelle le devis, la livraison et le supplément." });
    C.push({ label: "Relations d'affaires suivies", statut: v.nbCommandes >= 3 ? "info" : "warn", texte: v.nbCommandes >= 3 ? v.nbCommandes + " commandes antérieures payées sans contestation : les relations d'affaires peuvent donner un sens au silence (article 1120 ; Cass. com., 7 avril 1987, n° 84-17.663), mais le juge apprécie, et vous ne devez pas compter dessus pour la preuve de la livraison." : "Peu ou pas de commandes antérieures : le silence du client n'a pas d'historique qui l'éclaire." });
    r.controles = C;
    var nb = C.filter(function (c) { return c.statut === "warn" || c.statut === "bad"; }).length;
    var niveau = C.some(function (c) { return c.statut === "bad"; }) ? "bad" : (nb > 0 ? "warn" : "ok");
    r.nbPoints = nb;
    r.verdict = { niveau: niveau, texte: (nb === 0 ? "Rien de bloquant." : nb + " point(s) à renforcer dans ce dossier.") + " Bien prouvé : " + fmtC(r.sum.solide) + ". À l'appréciation du juge : " + fmtC(r.sum.moyen) + ". À prouver autrement : " + fmtC(r.sum.fragile) + ". Montant contesté : " + fmtC(r.contesteC) + "." };
    var lib = function (n) { return NIVEAU_LABELS[n].toLowerCase(); };
    r.lignes = [
      { label: "Partie couverte par le devis", c: A, niveau: r.nivA, texte: A === 0 ? "Aucune somme." : "Niveau « " + lib(r.nivA) + " » d'après l'accord (" + LABEL_SETS.devis[v.devis].toLowerCase() + ") et la livraison (" + LABEL_SETS.livraison[v.livraison].toLowerCase() + ")." },
      { label: "Partie hors devis", c: B, niveau: r.nivB, texte: B === 0 ? "Aucune somme." : "Niveau « " + lib(r.nivB) + " » d'après la demande (" + LABEL_SETS.supplement[v.supplement].toLowerCase() + ")." }
    ];
    var lim = r.clauseValable ? "La clause de contestation acceptée par le client prévoit " + v.delaiClause + " jours, soit jusqu'au " + fmtDate(r.limite) + ". " : "";
    r.reponse = ("Objet : votre contestation de la facture [numéro] du " + fmtDate(v.dateFacture) + ". Bonjour, nous avons bien reçu votre message du " + fmtDate(v.dateRef) + ", " + fmtNb(r.joursFacture) + " jours après l'envoi de la facture. " + lim +
      "Nous vous rappelons les pièces dont nous disposons : " + (A > 0 ? "le devis (" + LABEL_SETS.devis[v.devis].toLowerCase() + "), " : "") + (B > 0 ? "la demande de supplément (" + LABEL_SETS.supplement[v.supplement].toLowerCase() + "), " : "") + "la livraison (" + LABEL_SETS.livraison[v.livraison].toLowerCase() + "). " +
      "La partie non contestée, " + fmtC(r.incontesteC) + " TTC, était exigible le " + fmtDate(r.echeance) + " et reste à régler" + (r.joursRetard > 0 ? " ; les pénalités de retard courent depuis cette date" : "") + ". Pour la partie contestée, " + fmtC(r.contesteC) + " TTC, merci de nous indiquer par écrit la ligne et le motif de votre désaccord afin que nous puissions vous répondre pièces à l'appui. Bien cordialement.").replace(/\s+/g, " ").trim();
    r.clause = ("Contestation des factures. Le client dispose de " + (v.delaiClause > 0 ? v.delaiClause : "[nombre]") + " jours calendaires à compter de la réception de la facture pour la contester par écrit, en indiquant la ligne concernée et le motif. À défaut de contestation dans ce délai, la facture est réputée acceptée, sans que cela couvre une prestation qui n'a pas été fournie. Toute prestation ou fourniture non prévue au devis fait l'objet d'un accord écrit préalable, par e-mail ou sur le bon d'intervention signé par le client. Modèle à faire relire par votre conseil.").replace(/\s+/g, " ").trim();
    r.recap = "Facture du " + fmtDate(v.dateFacture) + " : " + fmtC(T) + " TTC (" + fmtC(A) + " sous devis, " + fmtC(B) + " hors devis), échéance le " + fmtDate(r.echeance) + ". Situation au " + fmtDate(v.dateRef) + " : " + fmtNb(r.joursFacture) + " jours depuis la facture, " + fmtNb(r.joursRetard) + " jours de retard. " + LABEL_SETS.contestation[v.contestation] + ". Bien prouvé " + fmtC(r.sum.solide) + ", à l'appréciation du juge " + fmtC(r.sum.moyen) + ", à prouver autrement " + fmtC(r.sum.fragile) + ". Pénalités au taux de " + String(v.tauxPen).replace(".", ",") + " % : " + fmtC(r.penIncontesteC) + " sur la partie non contestée, " + fmtC(r.penTotalC) + " sur le total. Points à renforcer : " + (C.filter(function (c) { return c.statut === "warn" || c.statut === "bad"; }).map(function (c) { return c.label; }).join(", ") || "aucun") + ".";
    return r;
  }


export {
  SLUG,
  LABEL_SETS,
  STATUT_LABELS,
  NIVEAU_LABELS,
  NUM_BOUNDS,
  NUM_IDS,
  INT_IDS,
  SEL_IDS,
  DATE_IDS,
  DEFAULTS,
  JOURS,
  MOIS_NOMS,
  dim,
  toDay,
  fromDay,
  fmtDate,
  grp,
  fmtC,
  fmtNb,
  toCents,
  divRound,
  clampNum,
  niveauDevis,
  niveauSupp,
  normalize,
  computeProof,
};
