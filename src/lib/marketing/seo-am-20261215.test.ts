import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_COUT_ESSAI_PRET_MATERIEL,
  BLOG_TOOL_PRIX_PLANCHER_ENCHERE_INVERSEE,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  DATE_IDS,
  DEFAULTS,
  LABEL_SETS,
  NUM_BOUNDS,
  NUM_IDS,
  SEL_IDS,
  SLUG,
  STATUT_LABELS,
  VALIDITE_JOURS,
  computePlancher,
  fmtDate,
  fmtEur,
  fmtPct,
  normalize,
  plusUnAn,
  toDay,
} from "./calculateur-prix-plancher-enchere-inversee-alignement";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_ENCHERE = "enchere-inversee-electronique-article-l442-8-prix-plancher-fournisseur-devis-b2b";
const BLOG_CLAUSE = "clause-client-le-plus-favorise-alignement-remise-retroactive-article-l442-3-devis-b2b";
const BLOG_ENCHERE_PATH = "/blog/enchere-inversee-electronique-article-l442-8-prix-plancher-fournisseur-devis-b2b";
const BLOG_CLAUSE_PATH = "/blog/clause-client-le-plus-favorise-alignement-remise-retroactive-article-l442-3-devis-b2b";
const TOOL_PATH = "/outils/calculateur-prix-plancher-enchere-inversee-alignement";
const PRIOR_TOOL = "/outils/calculateur-cout-essai-pret-materiel-demonstration";
const DAY = "2026-12-15";
const DAY_PATHS = [BLOG_ENCHERE_PATH, BLOG_CLAUSE_PATH, TOOL_PATH];
const TOOL_TITLE =
  "Calculateur de prix plancher avant une enchère inversée ou une demande d'alignement : coût complet, nombre de pas, marge au prix demandé, remise sur le passé et points à vérifier";
const TOOL_TEXT =
  "Coût variable, frais fixes, marge minimale, prix de départ, pas et prix demandé : prix plancher, nombre de pas, marge, remise sur le passé et hausse de la matière.";
const HUB_123 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_122 = "Cent vingt-deux outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { label: string; statut: string; texte: string };
type Resultat = {
  ok: boolean;
  errs?: string[];
  coutComplet?: number;
  fixeUnitaire?: number;
  plancher?: number;
  entrer?: boolean;
  nbPas?: number;
  dernierPrix?: number;
  pctDernier: number | null;
  caDepart?: number;
  margeDepart?: number;
  pctDepart?: number;
  caPlancher?: number;
  margePlancher?: number;
  pctPlancher?: number;
  seuilCa?: number;
  margeDemande?: number;
  pctDemande: number | null;
  retroCout?: number;
  retroPartMarge: number | null;
  coutComplet2?: number;
  pctApresHausse?: number;
  plancher2?: number;
  coutReponse?: number;
  enregistrement?: string;
  validite?: string;
  jourEnchere?: string;
  controles: Controle[];
  verdict: { niveau: string; texte: string };
  clause?: string;
  message?: string;
  recap?: string;
  v?: { contexte: string };
};

const run = (overrides: Record<string, string> = {}) => computePlancher({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
function C(result: Resultat, label: string) {
  const item = result.controles.find((row) => row.label === label);
  assert.ok(item, label);
  return item;
}

assert.equal(SLUG, "calculateur-prix-plancher-enchere-inversee-alignement");
assert.equal(BLOG_TOOL_PRIX_PLANCHER_ENCHERE_INVERSEE, TOOL_PATH);
assert.equal(BLOG_TOOL_COUT_ESSAI_PRET_MATERIEL, PRIOR_TOOL);
assert.equal(BLOG_POSTS[16]?.slug, BLOG_ENCHERE);
assert.equal(BLOG_POSTS[17]?.slug, BLOG_CLAUSE);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_ENCHERE)?.tags, ["funnel", "relances"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_CLAUSE)?.tags, ["funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ENCHERE)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CLAUSE)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ENCHERE)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CLAUSE)?.cover, BLOG_DEMO_SHOTS.devisListe);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ENCHERE)?.readingMinutes, 36);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CLAUSE)?.readingMinutes, 32);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ENCHERE)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CLAUSE)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ENCHERE)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CLAUSE)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ENCHERE)?.path, BLOG_ENCHERE_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CLAUSE)?.path, BLOG_CLAUSE_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_ENCHERE)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_CLAUSE)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_ENCHERE]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_CLAUSE]?.length, 10);
assert.ok(BLOG_TOOLS.some((item) => item.href === TOOL_PATH));
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.title, TOOL_TITLE);
assert.deepEqual(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags, ["funnel", "relances"]);
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.text, TOOL_TEXT);
assert.ok(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_TOOLS.findIndex((item) => item.href === TOOL_PATH) > BLOG_TOOLS.findIndex((item) => item.href === PRIOR_TOOL));

const paths = MARKETING_ROUTES.map((route) => route.path);
for (const path of DAY_PATHS) assert.ok(paths.includes(path), path);
for (const path of DAY_PATHS) {
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.lastModified, DAY);
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.changeFrequency, "monthly");
}
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_ENCHERE_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_CLAUSE_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_ENCHERE_PATH) > paths.indexOf("/outils/calculateur-cout-essai-pret-materiel-demonstration"));
assert.ok(paths.indexOf(BLOG_CLAUSE_PATH) > paths.indexOf(BLOG_ENCHERE_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_CLAUSE_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const enchereTitle = BLOG_POSTS.find((post) => post.slug === BLOG_ENCHERE)?.title ?? "";
const clauseTitle = BLOG_POSTS.find((post) => post.slug === BLOG_CLAUSE)?.title ?? "";
assert.ok(llms.includes(`${enchereTitle} : https://www.quotebuilder.co${BLOG_ENCHERE_PATH}`));
assert.ok(llms.includes(`${clauseTitle} : https://www.quotebuilder.co${BLOG_CLAUSE_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_ENCHERE_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/calculateur-cout-essai-pret-materiel-demonstration"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_CLAUSE_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_ENCHERE_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_CLAUSE_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-prix-plancher-enchere-inversee-alignement"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur de prix plancher avant une enchère inversée ou une demande d'alignement"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-prix-plancher-enchere-inversee-alignement"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-cout-essai-pret-materiel-demonstration"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_123);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(122), HUB_122);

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

function assertBlog(slug: string, needles: string[]) {
  const blogRaw = readFileSync(join(blogDir, `${slug}.md`), "utf8");
  const blogBody = stripFrontmatter(blogRaw);
  const title = blogRaw.match(/^title: "([\s\S]*?)"$/m)?.[1];
  const description = blogRaw.match(/^description: "([\s\S]*?)"$/m)?.[1];
  assert.equal(BLOG_POSTS.find((post) => post.slug === slug)?.title, title);
  assert.equal(BLOG_POSTS.find((post) => post.slug === slug)?.description, description);
  assert.equal(faqQuestionCount(blogBody), 10);
  assert.deepEqual(faqFromMarkdown(blogBody), BLOG_FAQ[slug]);
  assertNoDashes(blogRaw, `${slug} md`);
  assertInternalLinks(blogBody, slug);
  const norm = blogBody.replace(/[\u00a0\u202f]/g, " ");
  for (const needle of needles) {
    assert.ok(norm.includes(needle), `${slug} missing ${needle}`);
  }
  assert.doesNotMatch(blogBody, /\/blog\/espace-prospect-devis-en-ligne/);
  const html = articleHtml(blogBody);
  assert.ok((blogBody.match(/^[-*] /gm) ?? []).length >= 1, `${slug} bullet lists`);
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, `${slug} bullet lists html`);
}

assertBlog(BLOG_ENCHERE, [
  "L442-8",
  "21-18.299",
  "17/12122",
  "13,70",
  "15",
  "hypothèses d'exemple",
  "/outils/calculateur-prix-plancher-enchere-inversee-alignement",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);
assertBlog(BLOG_CLAUSE, [
  "L442-3",
  "17-31.536",
  "17-16.823",
  "412 000",
  "38 000",
  "42,33",
  "hypothèses d'exemple",
  "/outils/calculateur-prix-plancher-enchere-inversee-alignement",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_ENCHERE}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_CLAUSE}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("enchere-inversee-electronique")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("clause-client-le-plus-favorise")).length, 1);

const labels: string[] = QUOTE_STATUSES.map((status) => status.label);
assert.deepEqual(labels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);
assert.equal(QUOTE_STATUSES.find((status) => status.label === "Gagné")?.is_closed, true);
assert.ok(readFileSync(join(process.cwd(), "src/lib/pdf/quote-pdf.tsx"), "utf8").includes("Document indicatif, non contractuel."));
const builder = readFileSync(join(process.cwd(), "src/lib/funnels/builder.ts"), "utf8");
assert.equal(builder.includes('type: "date"'), false);

function filesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...filesUnder(full));
    else out.push(full);
  }
  return out;
}
for (const file of filesUnder(join(process.cwd(), "supabase/migrations"))) {
  const text = readFileSync(file, "utf8").toLowerCase();
  for (const needle of ["enchere_inversee", "prix_plancher", "clause_alignement", "remise_retroactive"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-prix-plancher-enchere-inversee-alignement.ts",
  "src/components/marketing/calculateur-prix-plancher-enchere-inversee-alignement-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-prix-plancher-enchere-inversee-alignement/page.tsx",
  "src/lib/marketing/seo-am-20261215.test.ts",
  `src/content/blog/${BLOG_ENCHERE}.md`,
  `src/content/blog/${BLOG_CLAUSE}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_123, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_ENCHERE)?.title ?? "", "enchere title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_CLAUSE)?.title ?? "", "clause title");
for (const slug of [BLOG_ENCHERE, BLOG_CLAUSE]) {
  for (const item of BLOG_FAQ[slug] ?? []) {
    assertNoDashes(item.q, item.q);
    assertNoDashes(item.a, item.q);
  }
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-prix-plancher-enchere-inversee-alignement/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-prix-plancher-enchere-inversee-alignement-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Une enchère inversée dure trente minutes"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("La marge minimale et les frais fixes sont à remplacer par vos propres chiffres."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 13);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 7);
assert.equal((componentSrc.match(/<DateField/g) ?? []).length, 1);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 11);
for (const href of [
  BLOG_ENCHERE_PATH,
  BLOG_CLAUSE_PATH,
  "/blog/prix-vente-coefficient-debourse-sec-devis-b2b",
  "/blog/rupture-brutale-relations-commerciales-devis-b2b",
  "/outils/calculateur-seuil-remise-marge",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Textes lus le 15 décembre 2026"));
for (const label of [
  "Le cadre",
  "Situation",
  "Date de l'enchère ou de votre offre",
  "Éléments déterminants reçus",
  "Conditions et modalités d'achat reçues",
  "Critères de sélection détaillés reçus",
  "Règles de l'enchère reçues",
  "Produit agricole ou alimentaire concerné",
  "Clause d'alignement automatique dans les conditions d'achat",
  "Vos coûts et vos prix (hypothèses d'exemple)",
  "Quantité sur la durée du contrat",
  "Coût variable par unité (€ HT)",
  "Frais fixes propres au contrat (€ HT : outillage, mise en production, qualité)",
  "Marge minimale acceptée (% du prix)",
  "Prix de départ ou prix actuel (€ HT par unité)",
  "Pas d'enchère (€ par unité)",
  "Prix demandé par le client ou meilleur prix affiché (€ HT)",
  "Chiffre d'affaires déjà facturé sur la période passée (€ HT)",
  "Remise demandée sur la période passée (%)",
  "Part matière dans le coût variable (€ par unité)",
  "Hausse de la matière à tester (%)",
  "Heures passées à préparer la réponse",
  "Coût horaire (€)",
  "Le résultat",
  "Coût complet",
  "Seuil de perte",
  "Prix plancher",
  "Pas entre le départ et le plancher",
  "Marge au plancher",
  "Marge au prix de départ",
  "Marge au prix demandé",
  "Coût de la remise sur le passé",
  "Effet de la hausse de la matière",
  "Coût de la réponse",
  "Enregistrement de l'enchère conservé jusqu'au",
  "Le contrôle point par point",
  "La clause à reprendre dans votre offre",
  "Le message au client",
  "Récapitulatif pour la note interne",
]) {
  assert.ok(componentSrc.includes(label), label);
}
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-prix-plancher-enchere-inversee-alignement.ts"), "utf8");
for (const label of [
  "Enchère inversée électronique (article L442-8)",
  "Demande d'alignement sur un concurrent",
  "Renégociation du prix au renouvellement",
]) {
  assert.ok(libSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Rien à signaler", warn: "À revoir", bad: "Problème", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 21);
assert.equal(Object.keys(LABEL_SETS).length, 7);
assert.equal(NUM_IDS.length, 13);
assert.equal(SEL_IDS.length, 7);
assert.deepEqual(DATE_IDS, ["dateEnchere"]);
assert.deepEqual(NUM_BOUNDS.quantite, [1, 100000000, "18000"]);
assert.deepEqual(NUM_BOUNDS.coutVariable, [0, 10000000, "11.40"]);
assert.deepEqual(NUM_BOUNDS.margeMin, [0, 95, "8"]);
assert.equal(VALIDITE_JOURS, 30);
assert.equal(fmtEur(13.7), "13,70 €");
assert.equal(fmtEur(5184), "5 184,00 €");
assert.equal(fmtEur(-0.001), "0,00 €");
assert.equal(fmtPct(8.03), "8,03 %");
assert.equal(fmtPct(26.18), "26,18 %");
assert.equal(toDay("2027-02-30"), null);
assert.equal(toDay("2027-02-29"), null);
assert.equal(toDay(""), null);
assert.equal(fmtDate(toDay("2027-01-28") ?? 0), "jeudi 28 janvier 2027");
assert.equal(fmtDate(plusUnAn(toDay("2027-01-28") ?? 0)), "vendredi 28 janvier 2028");
assert.equal(fmtDate(plusUnAn(toDay("2028-02-29") ?? 0)), "mercredi 28 février 2029");

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.coutComplet, 12.6);
assert.equal(d.fixeUnitaire, 1.2);
assert.equal(d.plancher, 13.7);
assert.equal(d.nbPas, 15);
assert.equal(d.dernierPrix, 13.7);
assert.equal(d.pctDernier, 8.03);
assert.equal(d.caDepart, 273600);
assert.equal(d.margeDepart, 46800);
assert.equal(d.pctDepart, 17.11);
assert.equal(d.caPlancher, 246600);
assert.equal(d.margePlancher, 19800);
assert.equal(d.seuilCa, 226800);
assert.equal(d.margeDemande, 18000);
assert.equal(d.pctDemande, 7.35);
assert.equal(d.retroCout, 5184);
assert.equal(d.retroPartMarge, 26.18);
assert.equal(d.coutReponse, 868);
assert.equal(d.enregistrement, "vendredi 28 janvier 2028");
assert.equal(d.validite, "samedi 27 février 2027");
assert.equal(d.jourEnchere, "jeudi 28 janvier 2027");
assert.equal(d.verdict.niveau, "warn");
assert.ok((d.verdict.texte ?? "").startsWith("3 point(s) à revoir"));
assert.ok((d.verdict.texte ?? "").includes("13,70 €"));
assert.ok((d.verdict.texte ?? "").includes("15 pas"));
assert.deepEqual(
  d.controles.map((item) => item.label + ":" + item.statut),
  [
    "Éléments déterminants:ok",
    "Conditions et modalités d'achat:warn",
    "Critères de sélection détaillés:ok",
    "Règles de l'enchère:ok",
    "Produit agricole ou alimentaire:ok",
    "Plancher et prix de départ:ok",
    "Prix demandé par le client:warn",
    "Remise sur le passé:warn",
    "Alignement automatique:ok",
    "Hausse de la matière:info",
  ],
);
assert.ok((d.clause ?? "").includes("6,10 €") && (d.clause ?? "").includes("21 600,00 €") && (d.clause ?? "").includes("18 000 unités"));
assert.ok((d.message ?? "").includes("conditions et modalités d'achat") && (d.message ?? "").includes("13,60 €"));
assert.ok(C(d, "Prix demandé par le client").texte.includes("nul n'est tenu de reprendre le marché au dernier prix"));
for (const text of [d.verdict.texte, d.clause ?? "", d.message ?? "", d.recap ?? "", ...d.controles.map((item) => item.texte)]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

const acier = run({ hausseMatiere: "12" });
assert.ok(Math.abs((acier.coutComplet2 ?? 0) - 13.332) < 1e-9);
assert.equal(acier.pctApresHausse, 2.69);
assert.equal(acier.plancher2, 14.5);
assert.equal(C(acier, "Hausse de la matière").statut, "warn");
assert.ok(C(acier, "Hausse de la matière").texte.includes("13,33 €") && C(acier, "Hausse de la matière").texte.includes("14,50 €"));

assert.equal(C(run({ prixDemande: "13.70" }), "Prix demandé par le client").statut, "ok");
assert.equal(C(run({ prixDemande: "12.59" }), "Prix demandé par le client").statut, "bad");
assert.equal(C(run({ prixDemande: "12.60" }), "Prix demandé par le client").statut, "warn");

const etiquettes = run({
  contexte: "alignement",
  quantite: "9500",
  coutVariable: "35.55",
  fraisFixes: "0",
  margeMin: "15",
  prixDepart: "45",
  prixDemande: "41",
  caPasse: "412000",
  remiseRetro: "3",
  automatique: "oui",
});
assert.equal(etiquettes.plancher, 41.83);
assert.equal(etiquettes.margeDemande, 51775);
assert.equal(etiquettes.pctDemande, 13.29);
assert.equal(etiquettes.retroCout, 12360);
assert.equal(etiquettes.margeDepart, 89775);
assert.equal(etiquettes.pctDepart, 21);
assert.equal(etiquettes.controles[0]?.statut, "info");
assert.equal(C(etiquettes, "Alignement automatique").statut, "warn");
assert.ok(C(etiquettes, "Alignement automatique").texte.includes("17-31.536"));

const contre = run({
  contexte: "alignement",
  quantite: "9500",
  coutVariable: "35.55",
  fraisFixes: "0",
  margeMin: "15",
  prixDepart: "45",
  prixDemande: "43.80",
  caPasse: "412000",
  remiseRetro: "0",
});
assert.equal(contre.margeDemande, 78375);
assert.equal(contre.pctDemande, 18.84);
assert.equal(C(contre, "Prix demandé par le client").statut, "ok");
assert.equal((contre.clause ?? "").includes("dernière enchère"), false);
assert.ok((contre.clause ?? "").includes("contreparties"));

const tropHaut = run({ prixDepart: "13.69" });
assert.equal(tropHaut.entrer, false);
assert.equal(tropHaut.nbPas, 0);
assert.equal(C(tropHaut, "Plancher et prix de départ").statut, "bad");
assert.equal(tropHaut.verdict.niveau, "bad");
assert.equal(run({ prixDepart: "13.70" }).nbPas, 0);
assert.equal(run({ prixDepart: "13.79" }).nbPas, 0);
assert.equal(run({ prixDepart: "13.80" }).nbPas, 1);

assert.equal(run({ coutVariable: "11.404", fraisFixes: "21600" }).plancher, 13.7);
assert.equal(run({ coutVariable: "11.405", fraisFixes: "21600" }).plancher, 13.71);
assert.equal(run({ coutVariable: "12.604", fraisFixes: "0", margeMin: "8" }).plancher, 13.7);
assert.equal(run({ margeMin: "0" }).plancher, 12.6);

assert.equal(C(run({ agricole: "oui" }), "Produit agricole ou alimentaire").statut, "bad");
assert.equal(C(run({ agricole: "oui", contexte: "renegociation" }), "Produit agricole ou alimentaire").statut, "warn");

const propre = run({ conditions: "oui", prixDemande: "14", remiseRetro: "0" });
assert.equal(propre.verdict.niveau, "ok");
assert.ok((propre.verdict.texte ?? "").startsWith("Rien de bloquant"));
assert.equal(run({ dateEnchere: "2028-02-29" }).enregistrement, "mercredi 28 février 2029");

for (const [k, v] of [
  ["quantite", "abc"],
  ["quantite", "2.5"],
  ["quantite", "0"],
  ["margeMin", "96"],
  ["margeMin", "-1"],
  ["prixDepart", "0"],
  ["pas", "0"],
  ["pas", ""],
  ["remiseRetro", "101"],
  ["dateEnchere", "2027-02-30"],
  ["dateEnchere", "28/01/2027"],
] as const) {
  const invalid = run({ [k]: v });
  assert.equal(invalid.ok, false, `${k}=${v}`);
  assert.ok(invalid.errs?.includes(k), `${k}=${v}`);
  assert.equal(BAD.test(invalid.verdict.texte), false);
}
assert.equal(run({ contexte: "inconnu" }).v?.contexte, "enchere");
assert.equal(run({ coutVariable: "11,40" }).plancher, 13.7);

const emptyNorm = normalize({}) as unknown as { v: { contexte: string; quantite: number | null } };
assert.equal(emptyNorm.v.contexte, "enchere");
assert.equal(emptyNorm.v.quantite, null);
