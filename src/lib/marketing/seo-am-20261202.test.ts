import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_LCR_LETTRE_CHANGE,
  BLOG_TOOL_STOCK_CONSIGNATION,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import {
  DATE_IDS,
  DEFAULTS,
  LABEL_SETS,
  NUM_IDS,
  POINTS,
  SLUG,
  STATUT_LABELS,
  addYears,
  computeLcr,
  dec,
  echeanceMax,
  endOfMonth,
  fmtDate,
  fmtEur,
  fmtNum,
  fmtPct,
  isoDate,
  normalize,
  parseDate,
  plafondLegal,
  pluriel,
  round2,
} from "./verificateur-lcr-lettre-de-change";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "lcr-lettre-de-change-billet-a-ordre-paiement-devis-b2b";
const BLOG_PATH = "/blog/lcr-lettre-de-change-billet-a-ordre-paiement-devis-b2b";
const SECTOR_SLUG = "funnel-devis-chaudronnerie-tuyauterie-industrielle";
const SECTOR_PATH = "/secteurs/funnel-devis-chaudronnerie-tuyauterie-industrielle";
const TOOL_PATH = "/outils/verificateur-lcr-lettre-de-change";
const PRIOR_TOOL = "/outils/verificateur-stock-consignation-client";
const PRIOR_SECTOR = "/secteurs/funnel-devis-agencement-magasin-boutique";
const DAY = "2026-12-02";
const DAY_PATHS = [BLOG_PATH, SECTOR_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur LCR et lettre de change";
const TOOL_TEXT =
  "Un client qui paie par LCR ou lettre de change : échéance maximale, acceptation, aval, escompte, impayé, dix points, la clause et le courrier.";
const HUB_107 = "Cent quarante-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_106 = "Cent six outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; point: string; statut: string; texte: string };
type Resultat = {
  x: {
    forme: string;
    mentions: string;
    acceptation: string;
    aval: string;
    accord: string;
    delaiType: string;
    escompte: string;
    etat: string;
    motif: string;
    J: number;
    D: number;
    M: number;
    F: number;
    R: number;
    E: number;
    C: number;
  };
  controles: Controle[];
  nbOk: number;
  nbWarn: number;
  nbBad: number;
  nbInfo: number;
  etat: string;
  verdict: string;
  echeanceMax: number;
  echeanceMaxLabel: string;
  plafondLegal: number;
  ecartJours: number;
  joursFactureEcheance: number;
  natureLabel: string;
  engagementLabel: string;
  titreValide: boolean;
  engageCambiaire: boolean;
  avalUtile: boolean;
  actionDirecte: boolean;
  joursEscompte: number;
  interets: number;
  agios: number;
  netCredite: number;
  netLabel: string;
  agiosLabel: string;
  retard: number;
  penalites: number;
  totalReclame: number;
  limiteTitreLabel: string;
  clause: string;
  message: string;
  actions: string[];
  recap: string;
};

const run = (overrides: Record<string, string> = {}) =>
  computeLcr({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const S = (result: Resultat) => result.controles.map((item) => item.statut).join(",");
const C = (result: Resultat, id: string) => result.controles.find((item) => item.id === id);

assert.equal(SLUG, "verificateur-lcr-lettre-de-change");
assert.equal(BLOG_TOOL_LCR_LETTRE_CHANGE, TOOL_PATH);
assert.equal(BLOG_TOOL_STOCK_CONSIGNATION, PRIOR_TOOL);
assert.equal(BLOG_POSTS[53]?.slug, BLOG_SLUG);
assert.equal(BLOG_POSTS.some((post) => post.slug === SECTOR_SLUG), false);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === SECTOR_PATH)?.priority, 0.7);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf(PRIOR_TOOL));
assert.ok(paths.indexOf(SECTOR_PATH) > paths.indexOf(BLOG_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(SECTOR_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const blogTitle = BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "";
assert.ok(llms.includes(`${blogTitle} : https://www.quotebuilder.co${BLOG_PATH}`));
assert.ok(llms.includes(`Funnel de devis chaudronnerie et tuyauterie industrielle : https://www.quotebuilder.co${SECTOR_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_TOOL}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${SECTOR_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_SECTOR}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-lcr-lettre-de-change"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur LCR et lettre de change"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-lcr-lettre-de-change"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-stock-consignation-client"'));
  assert.match(outilsHub.slice(start, start + 500), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

const secteursHub = readFileSync(join(process.cwd(), "src/app/(marketing)/secteurs/page.tsx"), "utf8");
assert.ok(secteursHub.includes(SECTOR_PATH));
assert.ok(secteursHub.includes("Chaudronnerie et tuyauterie industrielle"));
assert.ok(secteursHub.indexOf(SECTOR_PATH) > secteursHub.indexOf(PRIOR_SECTOR));

assert.equal(BLOG_TOOLS.length, 144);
assert.equal(BLOG_POSTS.length, 170);
assert.equal(outilsHubIntro(), HUB_107);
assert.equal(outilsHubIntro(144), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(106), HUB_106);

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
    "L441-10",
    "L511-1",
    "L511-1-1",
    "L511-15",
    "L511-21",
    "L511-39",
    "L511-78",
    "L512-1",
    "14-13.775",
    "22-21.573",
    "36 500",
    "30 660",
    "234,73",
    "30 425,27",
    "31 022,56",
    "hypothèses d'exemple",
    "Gagné",
    "Compléter la demande",
    "/outils/verificateur-lcr-lettre-de-change",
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

{
  const sectorRaw = readFileSync(join(blogDir, `${SECTOR_SLUG}.md`), "utf8");
  const sectorBody = stripFrontmatter(sectorRaw);
  const pageSrc = readFileSync(join(process.cwd(), `src/app/(marketing)/secteurs/${SECTOR_SLUG}/page.tsx`), "utf8");
  assert.equal(faqQuestionCount(sectorBody), 10);
  const fromMd = faqFromMarkdown(sectorBody);
  const questions = [...pageSrc.matchAll(/\bq: "([^"]*)"/g)].map((match) => match[1]);
  const answers = [...pageSrc.matchAll(/\ba: "([^"]*)"/g)].map((match) => match[1]);
  assert.equal(questions.length, 10);
  assert.deepEqual(fromMd, questions.map((q, index) => ({ q, a: answers[index] })));
  assertNoDashes(sectorRaw, "sector md");
  assertNoDashes(pageSrc, "sector page");
  assertInternalLinks(sectorBody, "sector");
  assert.ok(pageSrc.includes('about: "Chaudronnerie et tuyauterie industrielle"'));
  assert.ok(pageSrc.includes("Secteur · Chaudronnerie et tuyauterie industrielle"));
  assert.ok(pageSrc.includes('title="Essayer gratuitement"'));
  assert.ok(pageSrc.includes("QuoteBuilder n'a pas de template chaudronnerie : partez de Pièces & sous-traitance."));
  for (const href of [
    "/blog/lcr-lettre-de-change-billet-a-ordre-paiement-devis-b2b",
    "/outils/verificateur-lcr-lettre-de-change",
    "/secteurs/funnel-devis-decoupe-laser-tolerie-pliage",
    "/fonctionnalites/espace-prospect",
  ]) {
    assert.ok(pageSrc.includes(href), href);
  }
  const norm = sectorBody.replace(/[\u00a0\u202f]/g, " ");
  for (const needle of [
    "Pièces & sous-traitance",
    "Funnel pièces",
    "Plan (PDF ou image)",
    "Compléter la demande",
    "Cold",
    "30 points",
    "2014/68/UE",
    "0,5 bar",
    "36 500",
    "30 660",
    "/fonctionnalites/espace-prospect",
    "/blog/lcr-lettre-de-change-billet-a-ordre-paiement-devis-b2b",
    "/outils/verificateur-lcr-lettre-de-change",
  ]) {
    assert.ok(norm.includes(needle), `sector missing ${needle}`);
  }
}

const templates = readFileSync(join(process.cwd(), "src/lib/funnels/templates.ts"), "utf8");
{
  const start = templates.indexOf('\n    "industry_parts",');
  const next = templates.indexOf("\n  thin(", start + 10);
  const block = templates.slice(start, next);
  assert.ok(start >= 0 && next > start);
  assert.ok(block.includes('"Pièces & sous-traitance"'));
  assert.ok(block.includes('"Funnel pièces"'));
  assert.ok(block.includes('value: "proto"'));
  assert.ok(block.includes('value: "series"'));
  assert.ok(block.includes('value: "repair"'));
  assert.ok(block.includes('value: "other"'));
  assert.ok(block.includes("makeSteps("));
}
const archetypes = readFileSync(join(process.cwd(), "src/lib/funnels/archetypes.ts"), "utf8");
{
  const start = archetypes.indexOf("export function makeSteps");
  const next = archetypes.indexOf("export function ", start + 10);
  const make = archetypes.slice(start, next);
  assert.ok(make.includes('key: "project_type"'));
  assert.ok(make.includes('key: "material"'));
  assert.ok(make.includes('key: "quantity"'));
  assert.ok(make.includes('key: "timeline"'));
}
const score = readFileSync(join(process.cwd(), "src/lib/quotes/score.ts"), "utf8");
assert.match(score, /\["entrepot", "cuisine_pro", "commerce"\]/);
assert.equal(score.includes("answers.material"), false);
assert.equal(score.includes("answers.quantity"), false);
assert.equal(score.includes("answers.timeline"), false);
assert.equal(score.includes('"proto"'), false);
assert.equal(score.includes('"series"'), false);
assert.equal(score.includes('"repair"'), false);
const builder = readFileSync(join(process.cwd(), "src/lib/funnels/builder.ts"), "utf8");
assert.ok(builder.includes("function newKey"));
assert.ok(builder.includes("key: newKey(type)"));
assert.equal(builder.includes('type: "date"'), false);
assert.equal(builder.includes('"date"'), false);
assert.ok(builder.includes("min: 0, max: 10000, step: 1"));
const suggestions = readFileSync(join(process.cwd(), "src/lib/wizard/suggestions.ts"), "utf8");
assert.ok(suggestions.includes("limit = 3"));
const seed = readFileSync(join(process.cwd(), "src/lib/crm/seed.ts"), "utf8");
assert.ok(seed.includes("Gagné"));
assert.ok(seed.includes("Perdu"));
assert.ok(seed.includes("En attente"));
assert.ok(readFileSync(join(process.cwd(), "src/components/configurator/configurator-app.tsx"), "utf8").includes("Plan (PDF ou image)"));
const prospectSpace = readFileSync(join(process.cwd(), "src/app/(public)/suivi/[token]/prospect-space.tsx"), "utf8");
assert.ok(prospectSpace.includes("Compléter la demande"));
assert.ok(prospectSpace.includes("Valider le dossier"));
assert.ok(prospectSpace.includes("Demander des modifications"));

const added = [
  "src/lib/marketing/verificateur-lcr-lettre-de-change.ts",
  "src/components/marketing/verificateur-lcr-lettre-de-change-calculator.tsx",
  "src/app/(marketing)/outils/verificateur-lcr-lettre-de-change/page.tsx",
  `src/app/(marketing)/secteurs/${SECTOR_SLUG}/page.tsx`,
  "src/lib/marketing/seo-am-20261202.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
  `src/content/blog/${SECTOR_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-lcr-lettre-de-change/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-lcr-lettre-de-change-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Vous allez faire régler un devis par un effet de commerce"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
for (const href of [
  BLOG_PATH,
  "/blog/conditions-paiement-penalites-retard-devis-b2b",
  "/blog/acomptes-echeances-devis-b2b",
  "/blog/cession-creance-affacturage-dailly-devis-b2b",
  "/blog/prescription-facture-impayee-devis-b2b",
  "/outils/calculateur-acompte-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs")) {
    assert.ok(paths.includes(href), href);
  }
}
assert.ok(componentSrc.includes("lus sur Légifrance le 2 décembre 2026"));
assert.ok(componentSrc.includes("14-13.775"));
assert.ok(componentSrc.includes("22-21.573"));
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
assert.equal(componentSrc.includes("new Date()"), false);
assert.ok(componentSrc.includes('dateCalcul: "2026-12-02"') || componentSrc.includes("DEFAULTS"));
for (const label of [
  "L'effet",
  "Forme de l'effet",
  "Mentions du titre",
  "Acceptation par le client",
  "Aval",
  "Ce qui est convenu avec le client",
  "Délai de paiement convenu",
  "Délai en jours (seulement pour « Autre délai »)",
  "Les dates",
  "Date de la facture",
  "Date de réception ou de fin de prestation",
  "Échéance écrite sur l'effet",
  "Date de calcul",
  "Les montants",
  "Montant restant dû selon la facture (€ TTC)",
  "Montant de l'effet (€)",
  "Encaissement",
  "Taux d'escompte annuel (%)",
  "Commission fixe de la banque (€)",
  "Taux des pénalités de retard de vos conditions (% par an)",
  "Après l'échéance",
  "État",
  "Motif du rejet (avis de la banque)",
  "Le résultat",
  "Échéance maximale de la formule",
  "Écart avec l'échéance écrite",
  "Nature juridique",
  "Engagement du client",
  "Agios d'escompte estimés",
  "Montant crédité",
  "Pénalités et indemnité (si impayé)",
  "Action sur le titre jusqu'au",
  "Points bloquants / à revoir",
  "Le contrôle point par point",
  "La clause à écrire dans vos devis",
  "Ce qu'il faut faire",
  "Le courrier au client",
  "Récapitulatif",
  "maxOut",
  "ecartOut",
  "natureOut",
  "engagementOut",
  "agiosOut",
  "netOut",
  "penalitesOut",
  "limiteOut",
  "compteurs",
  "verdict",
  "controles",
  "clauseOut",
  "actions",
  "message",
  "recapOut",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.equal(DEFAULTS.dateCalcul, "2026-12-02");
assert.equal(Object.keys(DEFAULTS).length, 19);
assert.equal(POINTS.length, 10);
assert.deepEqual(
  POINTS.map((point: { id: string }) => point.id),
  ["accord", "delai", "dates", "montant", "titre", "acceptation", "aval", "escompte", "etat", "recours"],
);
assert.equal(Object.keys(LABEL_SETS).length, 9);
assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.deepEqual(
  Object.keys(DEFAULTS).filter((key) => !LABEL_SETS[key as keyof typeof LABEL_SETS]).sort(),
  [...DATE_IDS, ...NUM_IDS].sort(),
);
assert.equal(fmtNum(1234.5), "1 234,50");
assert.equal(fmtNum(30660), "30 660");
assert.equal(fmtEur(219.73), "219,73 €");
assert.equal(fmtPct(12), "12 %");
assert.equal(dec("30 660,5"), 30660.5);
assert.ok(Number.isNaN(dec("abc")));
const plural = pluriel as (n: number, singular: string, pluralForm?: string) => string;
assert.equal(plural(1, "jour"), "1 jour");
assert.equal(plural(3, "jour"), "3 jours");
assert.ok(Number.isNaN(parseDate("2026-02-30")));
assert.ok(Number.isNaN(parseDate("")));
assert.ok(Number.isNaN(parseDate("20/11/2026")));
assert.equal(isoDate(parseDate("2026-11-20")), "2026-11-20");
assert.equal(fmtDate(parseDate("2027-01-01")), "1er janvier 2027");
assert.equal(fmtDate(parseDate("2027-01-14")), "14 janvier 2027");
assert.equal(fmtDate(NaN), "date à saisir");
assert.equal(isoDate(endOfMonth(parseDate("2028-02-10"))), "2028-02-29");
assert.equal(isoDate(endOfMonth(parseDate("2027-02-10"))), "2027-02-28");
assert.equal(isoDate(addYears(parseDate("2027-01-14"), 3)), "2030-01-14");
assert.equal(isoDate(addYears(parseDate("2028-02-29"), 3)), "2031-02-28");

function refAdd(iso: string, days: number) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
function refEom(iso: string) {
  const d = new Date(iso + "T12:00:00Z");
  const n = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0, 12));
  return n.toISOString().slice(0, 10);
}
function refMax(t: string, f: string, rcv: string, j: number) {
  if (t === "net30") return refAdd(rcv, 30);
  if (t === "net60") return refAdd(f, 60);
  if (t === "fdm45a") return refEom(refAdd(f, 45));
  if (t === "fdm45b") return refAdd(refEom(f), 45);
  if (t === "periodique45") return refAdd(f, 45);
  return refAdd(f, Math.min(j, 60));
}

assert.equal(isoDate(run({ delaiType: "fdm45b" }).echeanceMax), "2027-01-14");
assert.equal(isoDate(run({ delaiType: "fdm45a" }).echeanceMax), "2027-01-31");
assert.equal(isoDate(run({ delaiType: "net60" }).echeanceMax), "2027-01-19");
assert.equal(isoDate(run({ delaiType: "periodique45" }).echeanceMax), "2027-01-04");
assert.equal(isoDate(run({ delaiType: "net30" }).echeanceMax), "2026-12-19");
assert.equal(isoDate(run({ delaiType: "libre", delaiLibre: "90" }).echeanceMax), "2027-01-19");
assert.equal(isoDate(echeanceMax(normalize({ delaiType: "fdm45a" }))), "2027-01-31");
assert.equal(isoDate(plafondLegal(normalize({ delaiType: "fdm45b" }))), "2027-01-31");

let dateCases = 0;
const start = parseDate("2025-01-01");
for (let i = 0; i < 1100; i += 1) {
  const f = isoDate(start + i);
  for (const t of Object.keys(LABEL_SETS.delaiType)) {
    for (const j of [0, 30, 59, 60, 61, 120]) {
      if (t !== "libre" && j !== 30) continue;
      const result = run({ delaiType: t, dateFacture: f, dateReception: f, delaiLibre: String(j) });
      assert.equal(isoDate(result.echeanceMax), refMax(t, f, f, j), "max " + t + " " + f);
      dateCases += 1;
    }
  }
}
assert.ok(dateCases >= 1100);

const d = run();
assert.equal(S(d), "ok,ok,ok,ok,warn,warn,info,info,info,info");
assert.equal(d.nbBad, 0);
assert.equal(d.nbWarn, 2);
assert.equal(d.verdict, "Défendable, avec 2 points à revoir.");
assert.equal(d.echeanceMaxLabel, "14 janvier 2027");
assert.equal(d.ecartJours, 0);
assert.equal(d.joursFactureEcheance, 55);
assert.equal(d.natureLabel, "Procédé de recouvrement, pas un titre");
assert.equal(d.engagementLabel, "Aucun engagement propre au titre");
assert.equal(d.limiteTitreLabel, "Sans objet");
assert.equal(d.netCredite, 30660);
assert.ok(d.clause.startsWith("Conditions de paiement. Le solde est payable par lettre de change relevé (LCR)"));
assert.ok(d.message.startsWith("Objet : devis n° [numéro], règlement du solde par lettre de change"));
assert.equal(d.actions.length, 3);

const e = run({ escompte: "oui" });
assert.equal(e.joursEscompte, 43);
assert.equal(e.interets, 219.73);
assert.equal(e.agios, 234.73);
assert.equal(e.netCredite, 30425.27);
assert.equal(round2(e.netCredite + e.agios), 30660);

const i20 = run({ etat: "impayee", motif: "m20", dateCalcul: "2027-02-15" });
assert.equal(i20.retard, 32);
assert.equal(i20.penalites, 322.56);
assert.equal(i20.totalReclame, 31022.56);
assert.equal(C(i20, "etat")?.statut, "bad");
assert.ok(C(i20, "etat")?.texte.includes("déclaration obligatoire"));
assert.ok(i20.message.startsWith("Objet : effet du 14 janvier 2027, 30 660 €, revenu impayé"));
assert.equal(C(run({ etat: "impayee", motif: "m31", dateCalcul: "2027-02-15" }), "etat")?.statut, "warn");

const pa = run({ forme: "lcr_papier", acceptation: "acceptee", aval: "tiers" });
assert.equal(S(pa), "ok,ok,ok,ok,ok,ok,ok,info,info,info");
assert.equal(pa.verdict, "Solide : aucun point bloquant ni à revoir.");
assert.equal(pa.engagementLabel, "Accepteur, engagé sur le titre");
assert.equal(pa.limiteTitreLabel, "14 janvier 2030");
assert.equal(C(run({ forme: "lcr_papier", acceptation: "non_acceptee", aval: "tiers" }), "aval")?.statut, "warn");
const bor = run({ forme: "bor" });
assert.equal(C(bor, "acceptation")?.statut, "info");
assert.equal(bor.engagementLabel, "Souscripteur, tenu comme un accepteur");
assert.equal(C(run({ forme: "lcr_papier", mentions: "manque_autre" }), "titre")?.statut, "bad");
assert.equal(run({ forme: "lcr_papier", mentions: "manque_autre", acceptation: "acceptee" }).engageCambiaire, false);
assert.ok(C(run({ forme: "lcr_papier", mentions: "manque_echeance" }), "titre")?.texte.includes("payable à vue"));
const late = run({ dateEcheance: "2027-02-05" });
assert.equal(C(late, "delai")?.statut, "bad");
assert.ok(C(late, "delai")?.texte.includes("5 jours de trop"));
assert.equal(isoDate(late.plafondLegal), "2027-01-31");
assert.equal(C(run({ delaiType: "net60", dateEcheance: "2027-01-25" }), "delai")?.statut, "bad");
assert.equal(C(run({ delaiType: "fdm45b", dateEcheance: "2027-01-16" }), "delai")?.statut, "warn");
assert.equal(C(run({ montantEffet: "31000" }), "montant")?.statut, "bad");
assert.equal(C(run({ montantEffet: "20000" }), "montant")?.statut, "warn");
assert.equal(C(run({ acceptation: "refusee" }), "acceptation")?.statut, "bad");
assert.equal(C(run({ accord: "aucun" }), "accord")?.statut, "bad");
assert.equal((normalize({ ...DEFAULTS, motif: "m20" }) as Resultat["x"]).motif, "aucun");

const keys = Object.keys(LABEL_SETS);
const lists = keys.map((key) => Object.keys(LABEL_SETS[key as keyof typeof LABEL_SETS]));
const variants: Record<string, string>[] = [
  {},
  { dateEcheance: "2027-02-20", montantEffet: "30000", dateCalcul: "2027-03-01" },
  { dateFacture: "", montantEffet: "0", tauxEscompte: "abc" },
  { dateEcheance: "2026-11-01", dateCalcul: "2026-11-10", delaiLibre: "500", commission: "-5" },
];
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
let combos = 0;
const idx = new Array(keys.length).fill(0);
for (;;) {
  const combo: Record<string, string> = {};
  keys.forEach((key, n) => {
    combo[key] = lists[n][idx[n]] ?? "";
  });
  for (const variant of variants) {
    const result = run({ ...combo, ...variant });
    combos += 1;
    assert.equal(result.controles.length, 10);
    assert.equal(result.nbOk + result.nbWarn + result.nbBad + result.nbInfo, 10);
    assert.deepEqual(
      result.controles.map((item) => item.id),
      POINTS.map((point: { id: string }) => point.id),
    );
    for (const controle of result.controles) {
      assert.ok(STATUT_LABELS[controle.statut as keyof typeof STATUT_LABELS]);
      assert.ok(controle.texte.length > 20 && !BAD.test(controle.texte) && !FORBIDDEN.test(controle.texte));
    }
    const outputs = [result.clause, result.message, result.recap, result.verdict, ...result.actions].join("\n");
    assert.equal(BAD.test(outputs), false);
    assert.equal(FORBIDDEN.test(outputs), false);
    assert.equal(Number.isFinite(result.netCredite) && Number.isFinite(result.agios) && Number.isFinite(result.penalites), true);
    assert.ok(result.agios >= 0 && result.penalites >= 0 && result.retard >= 0);
    assert.equal(round2(result.netCredite + result.agios), round2(result.x.M));
    if (result.x.escompte === "non") assert.equal(result.agios, 0);
    if (result.x.etat !== "impayee") assert.equal(result.penalites, 0);
    assert.equal(result.etat, result.nbBad > 0 ? "bad" : result.nbWarn > 0 ? "warn" : "ok");
    if (result.x.forme === "lcr_magnetique") {
      assert.equal(result.engageCambiaire, false);
      assert.equal(result.actionDirecte, false);
    }
    if (result.engageCambiaire) assert.equal(result.titreValide, true);
    if (result.actionDirecte) assert.equal(/Sans objet/.test(result.limiteTitreLabel), false);
    assert.ok(result.actions.length >= 1);
  }
  let p = keys.length - 1;
  while (p >= 0 && ++idx[p] === lists[p].length) {
    idx[p] = 0;
    p -= 1;
  }
  if (p < 0) break;
}
assert.ok(combos >= 20000);
