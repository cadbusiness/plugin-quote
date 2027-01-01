import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_RDUE_BOIS_2027,
  BLOG_TOOL_TAXE_PUBLICITE_2027,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  PRESET_DEROULANT,
  PRESET_GARAGE,
  PRESET_NUMERIQUE,
  PRESET_VARIANTE,
  RATES,
  SLUG,
  cloneProject,
  computeProject,
  countMonths,
  emptyProject,
  formatCents,
  formatDateFr,
  isProjectOk,
  makeGroup,
  makeTexts,
  parseNum,
  preset,
  validDate,
  type ProjectInput,
} from "./calculateur-taxe-publicite-exterieure-2027";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const ISO_DATE = /\d{4}-\d{2}-\d{2}/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_A1 = "devis-enseigne-taxe-publicite-exterieure-2027-b2b";
const BLOG_A2 = "devis-expert-comptable-fin-regime-simplifie-tva-2027";
const BLOG_A1_PATH = "/blog/devis-enseigne-taxe-publicite-exterieure-2027-b2b";
const BLOG_A2_PATH = "/blog/devis-expert-comptable-fin-regime-simplifie-tva-2027";
const TOOL_PATH = "/outils/calculateur-taxe-publicite-exterieure-2027";
const PRIOR_TOOL = "/outils/verificateur-rdue-devis-produits-bois-2027";
const DAY = "2026-12-31";
const DAY_PATHS = [BLOG_A1_PATH, BLOG_A2_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur de taxe sur la publicité extérieure 2027";
const TOOL_TEXT =
  "Estimez la taxe sur la publicité extérieure de 2027 pour des enseignes, des préenseignes et des publicités, avec les tarifs normaux ou majorés.";
const HUB_145 = "Cent quarante-six outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_144 = "Cent quarante-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

assert.equal(SLUG, "calculateur-taxe-publicite-exterieure-2027");
assert.equal(BLOG_TOOL_TAXE_PUBLICITE_2027, TOOL_PATH);
assert.equal(BLOG_TOOL_RDUE_BOIS_2027, PRIOR_TOOL);
assert.equal(BLOG_POSTS[1]?.slug, BLOG_A1);
assert.equal(BLOG_POSTS[2]?.slug, BLOG_A2);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_A1)?.tags, ["catalogue", "funnel"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_A2)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_A1)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_A2)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_A1)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_A2)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_A1)?.readingMinutes, 21);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_A2)?.readingMinutes, 20);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_A1)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_A2)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_A1)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_A2)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_A1)?.path, BLOG_A1_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_A2)?.path, BLOG_A2_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_A1)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_A2)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_A1]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_A2]?.length, 10);
assert.ok(BLOG_TOOLS.some((item) => item.href === TOOL_PATH));
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.title, TOOL_TITLE);
assert.deepEqual(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.text, TOOL_TEXT);
assert.ok(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_TOOLS.findIndex((item) => item.href === TOOL_PATH) > BLOG_TOOLS.findIndex((item) => item.href === PRIOR_TOOL));
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.href, TOOL_PATH);
assert.ok(BLOG_TOOLS.findIndex((item) => item.href === TOOL_PATH) < BLOG_TOOLS.length - 1);

const paths = MARKETING_ROUTES.map((route) => route.path);
for (const path of DAY_PATHS) assert.ok(paths.includes(path), path);
for (const path of DAY_PATHS) {
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.lastModified, DAY);
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.changeFrequency, "monthly");
}
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_A1_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_A2_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_A1_PATH) > paths.indexOf(PRIOR_TOOL));
assert.ok(paths.indexOf(BLOG_A2_PATH) > paths.indexOf(BLOG_A1_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_A2_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const titleA1 = BLOG_POSTS.find((post) => post.slug === BLOG_A1)?.title ?? "";
const titleA2 = BLOG_POSTS.find((post) => post.slug === BLOG_A2)?.title ?? "";
assert.ok(llms.includes(`${titleA1} : https://www.quotebuilder.co${BLOG_A1_PATH}`));
assert.ok(llms.includes(`${titleA2} : https://www.quotebuilder.co${BLOG_A2_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_A1_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_TOOL}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_A2_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_A1_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_A2_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-taxe-publicite-exterieure-2027"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-taxe-publicite-exterieure-2027"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-rdue-devis-produits-bois-2027"'));
  assert.match(outilsHub.slice(start, start + 800), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 146);
assert.equal(BLOG_POSTS.length, 173);
assert.equal(outilsHubIntro(), HUB_145);
assert.equal(outilsHubIntro(146), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(144), HUB_144);

function faqQuestionCount(body: string) {
  const marker = "\n## Questions fréquentes\n";
  const start = body.indexOf(marker);
  assert.ok(start >= 0, "FAQ heading missing");
  const after = body.slice(start + marker.length);
  const next = after.search(/\n## [^#]/);
  const section = next === -1 ? after : after.slice(0, next);
  return section.split("\n").filter((line) => line.startsWith("### ")).length;
}

function faqFromMarkdown(body: string) {
  const marker = "\n## Questions fréquentes\n";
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
  const hrefs = [
    ...(body.match(/https:\/\/www\.quotebuilder\.co[^)\s]*/g) ?? []),
    ...(body.match(/\]\((\/[^)]+)\)/g) ?? []).map((item) => item.slice(2, -1)),
  ];
  for (const href of hrefs) {
    const path = href.replace("https://www.quotebuilder.co", "").split("?")[0] ?? "";
    if (path.startsWith("/c/") || path.startsWith("/signup") || path.startsWith("/b/") || path.startsWith("/images/")) continue;
    if (path.startsWith("https://")) continue;
    assert.ok(paths.includes(path) || path.startsWith("/fonctionnalites/") || path.startsWith("/secteurs/"), `${label} link not in routes.ts: ${path}`);
  }
}

function assertNoDashes(text: string, label: string) {
  assert.equal(FORBIDDEN.test(text), false, `${label} has a long dash or typographic minus`);
}

function assertNoExclusiveStatuses(text: string, label: string) {
  assert.doesNotMatch(text, new RegExp("seulement " + "7 statuts", "i"), label);
  assert.doesNotMatch(text, new RegExp("7 statuts " + "fixes", "i"), label);
}

function loadArticle(slug: string) {
  const raw = readFileSync(join(blogDir, `${slug}.md`), "utf8");
  const body = stripFrontmatter(raw);
  const title = raw.match(/^title: "([\s\S]*?)"$/m)?.[1];
  const description = raw.match(/^description: "([\s\S]*?)"$/m)?.[1];
  assert.equal(BLOG_POSTS.find((post) => post.slug === slug)?.title, title);
  assert.equal(BLOG_POSTS.find((post) => post.slug === slug)?.description, description);
  assert.equal(faqQuestionCount(body), 10);
  assert.deepEqual(faqFromMarkdown(body), BLOG_FAQ[slug]);
  assertNoDashes(raw, `${slug} md`);
  assertInternalLinks(body, slug);
  assert.equal((body.match(/!\[[^\]]*\]\(\/images\/blog\/visite-guidee-parcours-devis-b2b\/[^)]+\)/g) ?? []).length, 6);
  assert.doesNotMatch(body, /Qualifié/);
  assert.doesNotMatch(body, /anonymis/i);
  assert.doesNotMatch(body, /Document indicatif, non contractuel/);
  assertNoExclusiveStatuses(body, slug);
  const html = articleHtml(body);
  assert.ok((body.match(/^[-*] /gm) ?? []).length >= 1, `${slug} bullet lists`);
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, `${slug} bullet lists html`);
  assert.equal(existsSync(join(blogDir, `${slug}.md`)), true);
  return { raw, body };
}

const article1 = loadArticle(BLOG_A1);
const article2 = loadArticle(BLOG_A2);
assert.equal(article1.body.split(/\s+/).filter(Boolean).length, 4342);
assert.equal(article2.body.split(/\s+/).filter(Boolean).length, 4115);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("devis-enseigne-taxe-publicite-exterieure-2027")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("devis-expert-comptable-fin-regime-simplifie-tva-2027")).length, 1);

const needlesA1 = [
  "1er janvier 2027",
  "L. 454-66",
  "19,10 €",
  "576,08 €",
  "691,30 €",
  "10 février 2027",
  "cerfa n° 15702",
  TOOL_PATH,
  BLOG_A2_PATH,
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Compléter la demande",
  "ces zones dédiées",
  "Ce document récapitule votre demande. Il n'est pas contractuel.",
  "6 670,00 €",
  "Le calculateur suit le code",
];
for (const needle of needlesA1) assert.ok(article1.body.replace(/[\u00a0\u202f]/g, " ").includes(needle), `${BLOG_A1} missing ${needle}`);

const needlesA2 = [
  "1er janvier 2027",
  "article 38",
  "1 million",
  "1,1 million",
  "4 000 €",
  "impots.gouv.fr",
  TOOL_PATH,
  BLOG_A1_PATH,
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Compléter la demande",
  "ces zones dédiées",
  "Ce document récapitule votre demande. Il n'est pas contractuel.",
  "1 080,00 €",
];
for (const needle of needlesA2) assert.ok(article2.body.replace(/[\u00a0\u202f]/g, " ").includes(needle), `${BLOG_A2} missing ${needle}`);

const imprimerie = readFileSync(join(blogDir, "funnel-devis-imprimerie-signaletique.md"), "utf8");
const expert = readFileSync(join(blogDir, "funnel-devis-expert-comptable-lettre-de-mission.md"), "utf8");
assert.ok(imprimerie.includes(BLOG_A1_PATH));
assert.ok(expert.includes(BLOG_A2_PATH));
assertNoDashes(imprimerie, "secteur imprimerie");
assertNoDashes(expert, "secteur expert-comptable");

const labels: string[] = QUOTE_STATUSES.map((status) => status.label);
assert.deepEqual(labels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);

function one(group: Partial<ProjectInput["groups"][0]> = {}, project: Partial<ProjectInput> = {}): ProjectInput {
  return {
    ...emptyProject(),
    groups: [makeGroup({ type: "ad", area: "10", ...group }), makeGroup(), makeGroup()],
    ...project,
  };
}

function ok(input: ProjectInput) {
  const result = computeProject(input);
  assert.equal(isProjectOk(result), true, isProjectOk(result) ? "" : result.error);
  return result as Extract<typeof result, { error: null }>;
}

function textsOf(input: ProjectInput) {
  const result = computeProject(input);
  return { result, texts: makeTexts(result) };
}

function assertCoherent(input: ProjectInput, label: string) {
  const { result, texts } = textsOf(input);
  for (const text of texts) {
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
    assert.equal(ISO_DATE.test(text), false, label + " iso " + text);
    assert.equal(text.toLowerCase().includes("annexe"), false, label);
    assertNoExclusiveStatuses(text, label);
  }
  if (!isProjectOk(result)) {
    assert.ok(result.error.length > 0, label);
    assert.equal(texts[0], "Corrigez les données pour obtenir un texte.");
    return;
  }
  assert.ok(result.summary.includes(formatCents(result.total)), label + " summary");
  assert.ok(texts[0].includes(formatCents(result.total)), label + " texte 1");
  assert.ok(texts[1].includes(formatCents(result.total)), label + " texte 2");
  assert.equal(result.diff, result.total - result.previous, label);
  const lineSum = result.lines.reduce((sum, line) => sum + line.due, 0);
  assert.equal(lineSum, result.total, label);
  for (const line of result.lines) {
    assert.ok(texts[0].includes(formatDateFr(line.start)), label + " date " + line.start);
    if (line.end) assert.ok(texts[0].includes(formatDateFr(line.end)), label + " depose");
  }
  if (result.quote) {
    assert.equal(result.quote.ttc, result.quote.ht + result.quote.vat, label);
    assert.ok(texts[1].includes(formatCents(result.quote.ht)), label);
  }
  if (input.taxed === "no") {
    assert.equal(result.total, 0, label);
    assert.ok(result.summary.includes("n'a pas instauré"), label);
  }
}

assert.equal(formatDateFr("2026-12-31"), "31 décembre 2026");
assert.equal(formatDateFr("2027-01-01"), "1er janvier 2027");
assert.equal(formatDateFr("2027-02-10"), "10 février 2027");
assert.equal(validDate("2027-02-29"), false);
assert.equal(validDate("2028-02-29"), true);
assert.equal(formatCents(-75), "-0,75 €");
assert.equal(formatCents(0), "0,00 €");
assert.equal(parseNum(" 1 250,50 ", "Test"), 1250.5);
assert.deepEqual(RATES["2027"].normal.sign[0], [19.1, 25, 38]);
assert.deepEqual(RATES["2027"].majored.digital[1], [148.8, 222.8]);

const garage = ok(PRESET_GARAGE);
assert.deepEqual([garage.signs, garage.annual, garage.total, garage.previous, garage.diff], [13, 69130, 57608, 57149, 459]);
assert.deepEqual([garage.quote?.ht, garage.quote?.vat, garage.quote?.ttc], [667000, 133400, 800400]);
assert.ok(garage.texts[0].includes("10 février 2027"));
const variante = ok(PRESET_VARIANTE);
assert.deepEqual([variante.signs, variante.annual, variante.quote?.ht, variante.quote?.vat, variante.quote?.ttc], [12, 34000, 637000, 127400, 764400]);
const numerique = ok(PRESET_NUMERIQUE);
assert.deepEqual([numerique.annual, numerique.total, numerique.quote?.ttc], [68340, 28475, 1502400]);
assert.equal(ok(PRESET_DEROULANT).total, 68400);

assert.equal(ok(one({ type: "sign", area: "7" })).total, 0);
assert.equal(ok(one({ type: "sign", area: "7" }, { signSmall: "full" })).total, 17500);
assert.equal(ok(one({ type: "sign", area: "7.01" })).total, Math.round(7.01 * 25 * 100));
assert.equal(ok(one({ type: "sign", area: "12" })).total, 30000);
assert.equal(ok(one({ type: "sign", area: "12" }, { sign12: "half" })).total, 15000);
assert.equal(ok(one({ type: "sign", area: "12" }, { sign12: "zero" })).total, 0);
assert.equal(ok(one({ type: "sign", area: "12.01" })).total, Math.round(12.01 * 50.1 * 100));
assert.equal(ok(one({ type: "ad", area: "50" })).total, 125000);
assert.equal(ok(one({ type: "ad", area: "50.01" })).total, Math.round(50.01 * 50.1 * 100));
assert.equal(ok(one({ type: "addigital", area: "6", posters: "3" }, { population: "250000" })).total, 68340);
assert.ok(ok(one({ type: "addigital", area: "6", posters: "3" }, { population: "250000" })).warnings.join(" ").includes("ne multiplie pas"));
assert.equal(ok(one({ type: "ad", reduction: "half" })).total, ok(one({ type: "ad" })).total / 2);
assert.equal(ok(one({ type: "ad", reduction: "zero" })).total, 0);
assert.equal(ok(one({ type: "ad" }, { taxed: "no" })).total, 0);
assert.equal(countMonths("2027-02-10", "", "Test").length, 10);
assert.equal(countMonths("2027-07-15", "", "Test").length, 5);
assert.equal(countMonths("2026-12-20", "", "Test").length, 12);
assert.equal(countMonths("2026-12-01", "2027-03-01", "Test").length, 2);

for (const bad of ["", "abc", "-1", "1,2,3"]) {
  assert.throws(() => parseNum(bad, "Test"));
}
assert.ok(computeProject(one({ area: "" })).error);
assert.ok(computeProject(one({ area: "abc" })).error);
assert.ok(computeProject(one({ faces: "0" })).error);
assert.ok(computeProject(one({ start: "" })).error);
assert.ok(computeProject(one({}, { population: "" })).error);
assert.ok(computeProject(one({}, { taxed: "unknown" })).error);
assert.ok(computeProject(emptyProject()).error);
assert.equal(ok(one({}, { price: "" })).quote, null);

for (const input of [
  PRESET_GARAGE,
  PRESET_VARIANTE,
  PRESET_NUMERIQUE,
  PRESET_DEROULANT,
  one({ type: "sign", area: "7" }),
  one({ type: "sign", area: "12" }, { sign12: "zero" }),
  one({ type: "sign", area: "12" }, { sign12: "half" }),
  one({ type: "ad", area: "50" }),
  one({ type: "addigital", area: "6" }, { population: "250000" }),
  one({ start: "2027-02-10" }),
  one({ reduction: "zero" }),
  one({ reduction: "half" }),
  one({}, { taxed: "no" }),
  cloneProject(preset("garage")),
]) {
  assertCoherent(input, JSON.stringify(input.population) + input.groups[0].type);
}

assertCoherent(one({ area: "" }), "empty area");
assertCoherent({ ...PRESET_GARAGE, taxed: "unknown" }, "unknown tax");

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-taxe-publicite-exterieure-2027/page.tsx"), "utf8");
const componentSrc = readFileSync(join(process.cwd(), "src/components/marketing/calculateur-taxe-publicite-exterieure-2027.tsx"), "utf8");
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-taxe-publicite-exterieure-2027.ts"), "utf8");
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.equal(pageSrc.includes("new Date("), false);
assert.ok(componentSrc.includes("<CopyButton "));
assert.ok(pageSrc.includes("Plan (PDF ou image)"));
assert.ok(pageSrc.includes("Compléter la demande"));
assert.ok(pageSrc.includes("Ces zones dédiées") || pageSrc.includes("ces zones dédiées"));
assert.ok(pageSrc.includes("Ce document récapitule votre demande. Il n'est pas contractuel."));
assert.ok(pageSrc.includes("L. 454-66"));
assertNoExclusiveStatuses(pageSrc, "page");
assertNoExclusiveStatuses(componentSrc, "component");
assertNoExclusiveStatuses(libSrc, "lib");
for (const href of [
  BLOG_A1_PATH,
  BLOG_A2_PATH,
  "/secteurs/funnel-devis-imprimerie-signaletique",
  "/secteurs/funnel-devis-expert-comptable-lettre-de-mission",
  "/blog/limites-de-fourniture-prestations-incluses-exclues-devis-b2b",
  "/blog/visite-technique-avant-devis-b2b",
  "/blog/options-variantes-alternatives-devis-b2b",
  "/blog/validite-expiration-devis-b2b",
  "/fonctionnalites/funnel",
  "/fonctionnalites/catalogue",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href), href);
  }
}
for (const rel of [
  "src/lib/marketing/calculateur-taxe-publicite-exterieure-2027.ts",
  "src/components/marketing/calculateur-taxe-publicite-exterieure-2027.tsx",
  "src/app/(marketing)/outils/calculateur-taxe-publicite-exterieure-2027/page.tsx",
  "src/lib/marketing/seo-am-20261231.test.ts",
  `src/content/blog/${BLOG_A1}.md`,
  `src/content/blog/${BLOG_A2}.md`,
]) {
  const text = readFileSync(join(process.cwd(), rel), "utf8");
  assertNoDashes(text, rel);
  assertNoExclusiveStatuses(text, rel);
}
assertNoDashes(libSrc, "lib");
assertNoDashes(TOOL_TITLE, "title");
assertNoDashes(TOOL_TEXT, "text");
assertNoDashes(HUB_145, "hub");

console.log("seo am 2026-12-31 tests ok");
