import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_GARANTIE_PAIEMENT_NOUVEAU_CLIENT,
  BLOG_TOOL_STOCK_CONSIGNATION,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import {
  DEFAULTS,
  DELAI_LABELS,
  LABEL_SETS,
  POINTS,
  REV_LABELS,
  SLUG,
  STATUT_LABELS,
  TVA_LABELS,
  computeConsignation,
  dec,
  fmtEur,
  fmtNum,
  fmtPct,
  normalize,
  pluriel,
  round2,
  tousLes,
} from "./verificateur-stock-consignation-client";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "stock-consignation-depot-chez-client-propriete-inventaire-devis-b2b";
const BLOG_PATH = "/blog/stock-consignation-depot-chez-client-propriete-inventaire-devis-b2b";
const TOOL_PATH = "/outils/verificateur-stock-consignation-client";
const PRIOR_TOOL = "/outils/verificateur-garantie-paiement-nouveau-client";
const DAY = "2026-12-01";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur stock en consignation chez un client";
const TOOL_TEXT =
  "Un stock à vous chez un client qui ne paie que ce qu'il prélève : revendication en cas de procédure, TVA, exposition, dix points, clause et courrier.";
const HUB_106 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_105 = "Cent cinq outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; point: string; statut: string; texte: string };
type Resultat = {
  x: {
    S: number;
    M: number;
    F: number;
    D: number;
    E: number;
    I: number;
    modele: string;
    ecrit: string;
    separation: string;
    nature: string;
    inventaire: string;
    risques: string;
    procedure: string;
    revente: string;
    assurance: string;
  };
  incomplet: boolean;
  rev: string;
  revLabel: string;
  tvaLabel: string;
  tvaTexte: string;
  delaiLabel: string;
  nonFacture: number;
  factureNonPaye: number;
  creances: number;
  manquant: number;
  present: number;
  expoMax: number;
  expoSi: number;
  expoProbable: number;
  creancesLabel: string;
  manquantLabel: string;
  expoMaxLabel: string;
  expoSiLabel: string;
  expoProbableLabel: string;
  preuveCharge: string;
  controles: Controle[];
  nbOk: number;
  nbWarn: number;
  nbBad: number;
  nbInfo: number;
  etat: string;
  verdict: string;
  actions: string[];
  clause: string;
  message: string;
  recap: string;
};

const run = (overrides: Record<string, string> = {}) =>
  computeConsignation({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const S = (result: Resultat) => result.controles.map((item) => item.statut).join(",");
const C = (result: Resultat, id: string) => result.controles.find((item) => item.id === id);

assert.equal(SLUG, "verificateur-stock-consignation-client");
assert.equal(BLOG_TOOL_STOCK_CONSIGNATION, TOOL_PATH);
assert.equal(BLOG_TOOL_GARANTIE_PAIEMENT_NOUVEAU_CLIENT, PRIOR_TOOL);
assert.equal(BLOG_POSTS[39]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisListe);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 45);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.path, BLOG_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_SLUG]?.length, 10);
assert.ok(BLOG_TOOLS.some((item) => item.href === TOOL_PATH));
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.title, TOOL_TITLE);
assert.deepEqual(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags, ["catalogue", "relances"]);
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.text, TOOL_TEXT);
assert.ok(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_TOOLS.findIndex((item) => item.href === TOOL_PATH) > BLOG_TOOLS.findIndex((item) => item.href === PRIOR_TOOL));

const paths = MARKETING_ROUTES.map((route) => route.path);
for (const path of DAY_PATHS) assert.ok(paths.includes(path), path);
for (const path of DAY_PATHS) {
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.lastModified, DAY);
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.changeFrequency, "monthly");
}
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf(PRIOR_TOOL));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const blogTitle = BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "";
assert.ok(llms.includes(`${blogTitle} : https://www.quotebuilder.co${BLOG_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_TOOL}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-stock-consignation-client"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur stock en consignation chez un client"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-stock-consignation-client"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-garantie-paiement-nouveau-client"'));
  assert.match(outilsHub.slice(start, start + 500), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_106);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(105), HUB_105);

function faqQuestionCount(body: string) {
  const marker = "\n## FAQ\n";
  const start = body.indexOf(marker);
  assert.ok(start >= 0, "FAQ heading missing");
  const after = body.slice(start + marker.length);
  const next = after.search(/\n## [^#]/);
  const section = next === -1 ? after : after.slice(0, next);
  return section.split("\n").filter((line) => line.startsWith("### ")).length;
}

function faqFromMarkdown(body: string) {
  const marker = "\n## FAQ\n";
  const start = body.indexOf(marker);
  assert.ok(start >= 0, "FAQ heading missing");
  const after = body.slice(start + marker.length);
  const next = after.search(/\n## [^#]/);
  const section = next === -1 ? after : after.slice(0, next);
  return section
    .split("\n### ")
    .slice(1)
    .map((part) => {
      const nl = part.indexOf("\n");
      return {
        q: part.slice(0, nl).trim(),
        a: part.slice(nl + 1).trim().replace(/\s+/g, " "),
      };
    });
}

function assertInternalLinks(body: string, label: string) {
  const hrefs = body.match(/https:\/\/www\.quotebuilder\.co[^)\s]*/g) ?? [];
  for (const href of hrefs) {
    const path = href.replace("https://www.quotebuilder.co", "").split("?")[0] ?? "";
    if (path.startsWith("/c/") || path.startsWith("/signup") || path.startsWith("/b/")) continue;
    assert.ok(paths.includes(path), `${label} link not in routes.ts: ${path}`);
  }
  assert.doesNotMatch(body, /\/blog\/espace-prospect-devis-en-ligne/);
}

function assertNoDashes(text: string, label: string) {
  assert.equal(FORBIDDEN.test(text), false, `${label} has a long dash or typographic minus`);
}

{
  const blogRaw = readFileSync(join(blogDir, `${BLOG_SLUG}.md`), "utf8");
  const blogBody = stripFrontmatter(blogRaw);
  const title = blogRaw.match(/^title: "([\s\S]*?)"$/m)?.[1];
  const description = blogRaw.match(/^description: "([\s\S]*?)"$/m)?.[1];
  assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title, title);
  assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.description, description);
  assert.equal(faqQuestionCount(blogBody), 10);
  assert.deepEqual(faqFromMarkdown(blogBody), BLOG_FAQ[BLOG_SLUG]);
  assertNoDashes(blogRaw, "blog md");
  assertInternalLinks(blogBody, "blog");
  const norm = blogBody.replace(/[\u00a0\u202f]/g, " ");
  for (const needle of [
    "1915",
    "1927",
    "1933",
    "1585",
    "2367",
    "L. 624-9",
    "L. 624-16",
    "R. 624-13",
    "L. 110-3",
    "BOI-TVA-BASE-20-10",
    "09-16.967",
    "24-17.226",
    "98-17.585",
    "15-12.350",
    "23-13.554",
    "36 000",
    "22 500",
    "58 500",
    "23 400",
    "11 280",
    "47 100",
    "hypothèses d'exemple",
    "non contractuel",
    "Gagné",
    "Plan (PDF ou image)",
    "Compléter la demande",
    "Ignorer les produits en rupture",
    "/outils/verificateur-stock-consignation-client",
    "/fonctionnalites/espace-prospect",
  ]) {
    assert.ok(norm.includes(needle), `blog missing ${needle}`);
  }
  assert.doesNotMatch(blogBody, /\/blog\/espace-prospect-devis-en-ligne/);
  const html = articleHtml(blogBody);
  assert.ok((html.match(/<table/g) ?? []).length >= 3, "markdown tables");
  assert.ok((blogBody.match(/^\d+\. /gm) ?? []).length >= 4, "numbered lists");
  assert.ok((html.match(/<blockquote/g) ?? []).length >= 1, "citations");
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, "bullet lists");
}

const builder = readFileSync(join(process.cwd(), "src/lib/funnels/builder.ts"), "utf8");
for (const label of ["Texte", "Liste", "Mesure", "Choix multiple", "Fichier"]) assert.ok(builder.includes(label), label);
assert.equal(builder.includes('type: "date"'), false);
assert.equal(builder.includes('"date"'), false);
const seed = readFileSync(join(process.cwd(), "src/lib/crm/seed.ts"), "utf8");
assert.ok(seed.includes("Gagné"));
assert.ok(seed.includes("Perdu"));
assert.ok(seed.includes("En attente"));
assert.match(readFileSync(join(process.cwd(), "src/lib/pdf/quote-pdf.tsx"), "utf8"), /Document indicatif, non contractuel/);
assert.ok(readFileSync(join(process.cwd(), "src/components/configurator/configurator-app.tsx"), "utf8").includes("Plan (PDF ou image)"));
assert.ok(readFileSync(join(process.cwd(), "src/app/(public)/suivi/[token]/prospect-space.tsx"), "utf8").includes("Compléter la demande"));
assert.ok(readFileSync(join(process.cwd(), "src/lib/integrations/types.ts"), "utf8").includes("Ignorer les produits en rupture"));
assert.ok(readFileSync(join(process.cwd(), "src/lib/quotes/score.ts"), "utf8").includes("answers.need"));

const added = [
  "src/lib/marketing/verificateur-stock-consignation-client.ts",
  "src/components/marketing/verificateur-stock-consignation-client-calculator.tsx",
  "src/app/(marketing)/outils/verificateur-stock-consignation-client/page.tsx",
  "src/lib/marketing/seo-pm-20261201.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-stock-consignation-client/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-stock-consignation-client-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Vous laissez un stock chez un client professionnel et ne facturez que ce qu'il prélève."));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("stocks envoyés dans un autre État membre"));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(BLOG_PATH));
assert.ok(pageSrc.includes("/blog/clause-reserve-propriete-devis-b2b"));
assert.ok(pageSrc.includes("/blog/client-procedure-collective-declaration-creance-devis-b2b"));
assert.ok(pageSrc.includes("/outils/calculateur-declaration-creance-procedure-collective"));
assert.ok(pageSrc.includes("/signup?plan=free"));
assert.ok(pageSrc.includes("/c/demo/rayonnage"));
assert.ok(pageSrc.includes("/tarifs"));
assert.equal(pageSrc.includes('type="date"'), false);
assert.equal(componentSrc.includes('type="date"'), false);
assert.ok(componentSrc.includes("lus sur Légifrance le 1er décembre 2026"));
assert.ok(componentSrc.includes("09-16.967"));
assert.ok(componentSrc.includes("24-17.226"));
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const label of [
  "Le contrat",
  "Le stock chez le client",
  "Les montants et les délais",
  "Montage écrit",
  "Le dépôt est le montage le plus courant quand le client ne paie que ce qu'il prend.",
  "Forme de l'écrit accepté",
  "Contrat, devis accepté ou conditions générales acceptées.",
  "Pertes et vols constatés",
  "Garde du stock",
  "Revente en l'état par le client",
  "Assurance du stock",
  "Séparation du stock chez le client",
  "Nature des pièces",
  "Inventaire",
  "Procédure collective du client",
  "Le délai court à compter de la publication du jugement au BODACC.",
  "Valeur du stock déposé au dernier inventaire (€ HT)",
  "Au prix convenu pour les prélèvements.",
  "Prélèvements moyens par mois (€ HT)",
  "Jours au plus entre un prélèvement et sa facture",
  "30 pour une facture mensuelle, 7 pour une facture hebdomadaire, 0 si chaque sortie est facturée.",
  "Délai de paiement après facture (jours)",
  "Écart au dernier inventaire (% du stock manquant)",
  "Pièces absentes par rapport au stock théorique.",
  "Jours entre deux inventaires (0 si aucun rythme)",
  "Le résultat",
  "Revendication du stock en cas de procédure",
  "Délai de revendication",
  "TVA exigible",
  "Créances sans garantie (prélevé non facturé et facturé non payé)",
  "Manquants à facturer",
  "Exposition maximale",
  "Exposition si la revendication aboutit",
  "Exposition probable",
  "Points bloquants / à revoir",
  "Qui doit prouver quoi.",
  "Le contrôle point par point",
  "La clause à écrire dans vos devis",
  "Ce qu'il faut faire",
  "Le courrier",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.equal(Object.keys(DEFAULTS).length, 16);
assert.equal(POINTS.length, 10);
assert.deepEqual(
  POINTS.map((point) => point.id),
  ["montage", "ecrit", "separation", "nature", "inventaire", "risques", "garde", "assurance", "revente", "procedure"],
);
assert.equal(Object.keys(LABEL_SETS).length, 10);
assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.deepEqual(Object.keys(REV_LABELS), ["probable", "incertaine", "fragile", "eteinte"]);
assert.deepEqual(Object.keys(TVA_LABELS), ["depot", "reserve", "flou"]);
assert.deepEqual(Object.keys(DELAI_LABELS), ["aucune", "demande", "encours", "expiree"]);
assert.equal(fmtNum(58500), "58 500");
assert.equal(fmtNum(1234.5), "1 234,50");
assert.equal(fmtNum(2.5), "2,50");
assert.equal(fmtEur(900), "900 € HT");
assert.equal(fmtPct(2.5), "2,50 %");
assert.equal(dec("1 234,5"), 1234.5);
assert.equal(dec("36000"), 36000);
assert.ok(Number.isNaN(dec("abc")));
assert.ok(Number.isNaN(dec("")));
assert.ok(Number.isNaN(dec(null)));
const plural = pluriel as (n: number, singular: string, pluralForm?: string) => string;
assert.equal(plural(1, "jour"), "1 jour");
assert.equal(plural(90, "jour"), "90 jours");
assert.equal(tousLes(1), "chaque jour");
assert.equal(tousLes(30), "tous les 30 jours");
const badNorm = normalize({ modele: "zzz", stock: "-5", ecart: "250", factJours: "12.9" }) as Resultat["x"];
assert.equal(badNorm.modele, "depot");
assert.equal(badNorm.S, 0);
assert.equal(badNorm.E, 100);
assert.equal(badNorm.F, 12);

const d = run();
assert.equal(d.rev, "incertaine");
assert.equal(d.revLabel, "Incertaine");
assert.equal(d.tvaLabel, "Au prélèvement");
assert.equal(d.delaiLabel, "Trois mois après la publication, si une procédure s'ouvre");
assert.equal(d.nonFacture, 9000);
assert.equal(d.factureNonPaye, 13500);
assert.equal(d.creances, 22500);
assert.equal(d.manquant, 900);
assert.equal(d.present, 35100);
assert.equal(d.expoMax, 58500);
assert.equal(d.expoSi, 23400);
assert.equal(d.expoProbable, 58500);
assert.equal(d.expoMaxLabel, "58 500 € HT");
assert.equal(d.expoSiLabel, "23 400 € HT");
assert.equal(d.creancesLabel, "22 500 € HT");
assert.equal(d.manquantLabel, "900 € HT");
assert.equal(S(d), "ok,ok,warn,info,warn,warn,info,warn,ok,info");
assert.equal(d.nbBad, 0);
assert.equal(d.nbWarn, 4);
assert.equal(d.nbOk, 3);
assert.equal(d.nbInfo, 3);
assert.equal(d.verdict, "Défendable, avec 4 points à revoir.");
assert.equal(d.etat, "warn");
assert.ok(d.clause.startsWith("Stock en dépôt. Le stock remis par le fournisseur"));
assert.ok(d.clause.includes("déclarés et facturés au moins tous les 30 jours, payables à 45 jours date de facture"));
assert.ok(d.clause.includes("Un inventaire contradictoire a lieu au moins tous les 90 jours"));
assert.ok(d.message.startsWith("Objet : stock en dépôt dans vos locaux, inventaire et conditions"));
assert.ok(d.message.includes("36 000 € HT") && d.message.includes("(900 € HT)"));
assert.ok(d.recap.includes("Exposition maximale : 58 500 € HT ; si la revendication aboutit : 23 400 € HT ; exposition probable : 58 500 € HT"));
assert.ok(d.recap.includes("Points : 0 bloquant(s), 4 à revoir"));
assert.ok(d.actions.includes("Facturer les manquants constatés : 900 € HT."));
assert.ok(d.actions.some((item) => item.startsWith("Créances sans garantie : 22 500 € HT.")));

const after = run({ factJours: "7", paiementJours: "30", inventaire: "contradictoire", invJours: "30", ecart: "0.5" });
assert.equal(after.nonFacture, 2100);
assert.equal(after.factureNonPaye, 9000);
assert.equal(after.creances, 11100);
assert.equal(after.manquant, 180);
assert.equal(after.expoSi, 11280);
assert.equal(after.expoMax, 47100);
assert.equal(after.rev, "probable");
assert.equal(after.expoProbable, 11280);

assert.equal(run({ procedure: "expiree" }).rev, "eteinte");
assert.equal(run({ procedure: "expiree", inventaire: "contradictoire" }).expoProbable, 58500);
assert.equal(run({ modele: "flou" }).rev, "fragile");
assert.equal(C(run({ modele: "flou" }), "montage")?.statut, "bad");
assert.equal(run({ ecrit: "aucun", inventaire: "contradictoire" }).rev, "fragile");
assert.equal(run({ modele: "reserve", ecrit: "bon", inventaire: "contradictoire" }).rev, "fragile");
assert.equal(C(run({ modele: "reserve", ecrit: "bon" }), "ecrit")?.statut, "bad");
assert.equal(C(run({ ecrit: "bon" }), "ecrit")?.statut, "warn");
assert.equal(run({ inventaire: "aucun", separation: "melange" }).rev, "fragile");
assert.equal(run({ inventaire: "contradictoire", separation: "melange" }).rev, "incertaine");
assert.equal(run({ inventaire: "contradictoire", nature: "incorporables" }).rev, "incertaine");
assert.equal(run({ inventaire: "contradictoire", procedure: "encours" }).rev, "incertaine");
assert.equal(run({ inventaire: "contradictoire", revente: "autorisee" }).rev, "incertaine");
assert.equal(run({ inventaire: "contradictoire", procedure: "demande" }).rev, "probable");
assert.equal(C(run({ separation: "melange", nature: "individualises" }), "separation")?.statut, "bad");
assert.equal(C(run({ separation: "melange", nature: "fongibles" }), "separation")?.statut, "warn");
assert.equal(C(run({ risques: "silence", modele: "reserve" }), "risques")?.statut, "bad");
assert.equal(C(run({ risques: "silence", modele: "depot" }), "risques")?.statut, "warn");
assert.equal(C(run({ inventaire: "contradictoire", invJours: "120" }), "inventaire")?.statut, "warn");
assert.equal(C(run({ inventaire: "contradictoire", invJours: "0" }), "inventaire")?.statut, "warn");
assert.equal(C(run({ inventaire: "contradictoire", invJours: "92" }), "inventaire")?.statut, "ok");
assert.equal(C(run({ assurance: "aucune" }), "assurance")?.statut, "bad");
assert.equal(C(run({ garde: "remuneree" }), "garde")?.statut, "ok");
const reserve = run({ modele: "reserve" });
assert.equal(reserve.tvaLabel, "Dès la remise matérielle du stock");
assert.ok(reserve.clause.startsWith("Réserve de propriété."));
assert.ok(reserve.tvaTexte.includes("§ 130"));
assert.ok(run({ procedure: "encours" }).message.startsWith("Objet : demande en revendication du stock en dépôt"));
assert.ok(run({ procedure: "demande" }).message.startsWith("Objet : demande en revendication du stock en dépôt"));
assert.ok(run({ procedure: "encours" }).message.includes("35 100 € HT"));
assert.ok(run({ procedure: "encours" }).actions[0]?.startsWith("Envoyer aujourd'hui la demande en revendication"));
assert.ok(run({ factJours: "0" }).clause.includes("à chaque prélèvement, payables"));
assert.ok(run({ paiementJours: "0" }).clause.includes("payables comptant"));
assert.ok(run({ invJours: "1", inventaire: "contradictoire" }).clause.includes("au moins chaque jour"));
assert.ok(run({ invJours: "0" }).recap.includes("sans rythme fixé"));
assert.equal(run({ stock: "0" }).verdict, "Indiquez la valeur du stock déposé pour calculer l'exposition.");
assert.equal(run({ stock: "abc" }).expoMax, 22500);
const best = run({
  modele: "depot",
  ecrit: "contrat",
  separation: "zone",
  nature: "individualises",
  inventaire: "contradictoire",
  risques: "client",
  garde: "remuneree",
  assurance: "client",
  revente: "interdite",
  procedure: "demande",
});
assert.equal(best.nbWarn + best.nbBad, 0);
assert.equal(best.verdict, "Le stock est bien protégé : montage écrit, preuve solide, risques et assurance réglés.");
assert.equal(best.rev, "probable");

const keys = Object.keys(LABEL_SETS);
const amounts: Record<string, string>[] = [
  {},
  { stock: "0" },
  { stock: "1", prelevements: "0", factJours: "0", paiementJours: "0", ecart: "0", invJours: "0" },
  { stock: "1000000000", prelevements: "1000000000", factJours: "366", paiementJours: "366", ecart: "100", invJours: "3650" },
  { stock: "12345.67", prelevements: "987.65", factJours: "7", paiementJours: "60", ecart: "0.1", invJours: "1" },
  { stock: "abc", prelevements: "", factJours: "-3", paiementJours: "x", ecart: "-1", invJours: "" },
  { stock: "36 000", prelevements: "9 000,50", factJours: "31", paiementJours: "45", ecart: "2,5", invJours: "92" },
  { stock: "500", prelevements: "4000", factJours: "15", paiementJours: "30", ecart: "50", invJours: "93" },
];
const total = keys.reduce((acc, key) => acc * Object.keys(LABEL_SETS[key as keyof typeof LABEL_SETS]).length, 1);
let combos = 0;
const invalid = /undefined|NaN|Infinity|null|\[object/;
const badDays = /tous les 0 jour|tous les 1 jours|\b0 jours\b/;
for (let n = 0; n < total; n++) {
  let rest = n;
  const combo: Record<string, string> = {};
  for (const key of keys) {
    const values = Object.keys(LABEL_SETS[key as keyof typeof LABEL_SETS]);
    combo[key] = values[rest % values.length] ?? "";
    rest = Math.floor(rest / values.length);
  }
  for (const amount of amounts) {
    combos++;
    const res = run({ ...combo, ...amount });
    const x = res.x;
    for (const value of [res.nonFacture, res.factureNonPaye, res.creances, res.manquant, res.present, res.expoMax, res.expoSi, res.expoProbable]) {
      assert.equal(Number.isFinite(value) && value >= 0, true);
    }
    assert.ok(Math.abs(res.creances - round2(res.nonFacture + res.factureNonPaye)) < 1e-6);
    assert.ok(res.expoSi <= res.expoMax + 1e-6);
    assert.ok(res.expoProbable === res.expoSi || res.expoProbable === res.expoMax);
    assert.ok((res.rev === "probable") === (res.expoProbable === res.expoSi) || res.expoSi === res.expoMax);
    assert.ok(res.present <= x.S + 1e-6);
    if (x.procedure === "expiree") assert.equal(res.rev, "eteinte");
    if (x.modele === "flou" && x.procedure !== "expiree") assert.equal(res.rev, "fragile");
    if (res.rev === "probable") {
      assert.equal(x.inventaire, "contradictoire");
      assert.notEqual(x.separation, "melange");
      assert.notEqual(x.ecrit, "bon");
      assert.notEqual(x.ecrit, "aucun");
      assert.notEqual(x.modele, "flou");
      assert.notEqual(x.nature, "incorporables");
      assert.notEqual(x.revente, "autorisee");
      assert.ok(x.procedure === "aucune" || x.procedure === "demande");
    }
    assert.equal(res.controles.length, 10);
    assert.deepEqual(res.controles.map((item) => item.id), POINTS.map((point) => point.id));
    for (const controle of res.controles) {
      assert.ok(STATUT_LABELS[controle.statut as keyof typeof STATUT_LABELS]);
      assert.ok(controle.texte.length > 20);
    }
    assert.equal(res.nbOk + res.nbWarn + res.nbBad + res.nbInfo, 10);
    if (x.procedure === "encours" || x.procedure === "expiree") assert.equal(C(res, "procedure")?.statut, "bad");
    if (x.assurance === "aucune") assert.equal(C(res, "assurance")?.statut, "bad");
    if (res.nbBad > 0 && !res.incomplet) assert.ok(res.verdict.startsWith("À reprendre"));
    assert.equal(res.etat, res.nbBad > 0 ? "bad" : res.nbWarn > 0 ? "warn" : "ok");
    assert.ok(res.actions.length >= 1);
    assert.ok(res.clause.length > 200 && res.message.length > 150 && res.recap.length > 200);
    const all = [
      res.revLabel,
      res.tvaLabel,
      res.tvaTexte,
      res.delaiLabel,
      res.creancesLabel,
      res.manquantLabel,
      res.expoMaxLabel,
      res.expoSiLabel,
      res.expoProbableLabel,
      res.preuveCharge,
      res.verdict,
      res.clause,
      res.message,
      res.recap,
      ...res.actions,
      ...res.controles.map((item) => item.texte),
    ].join("\n");
    assert.equal(FORBIDDEN.test(all), false);
    assert.equal(invalid.test(all), false);
    assert.equal(badDays.test(all), false);
  }
}
assert.equal(combos, total * amounts.length);
assert.ok(combos >= 20000);
