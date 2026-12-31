import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_FACULTE_REMPLACEMENT,
  BLOG_TOOL_SEUILS_TRAVAUX_2027,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  DEFAULTS_GLOBAL,
  DEFAULTS_LOTS,
  PRESET_EX1,
  PRESET_EX1B,
  PRESET_EX2,
  PRESET_FOURN,
  PRESET_LOT1,
  PRESET_LOT2,
  SLUG,
  buildView,
  computeGlobal,
  computeLots,
  formatEuro,
  formatEuroFromCents,
  formatPct,
  isGlobalOk,
  isLotsOk,
  isToolOk,
  seuilFor,
  type GlobalInput,
  type LotsInput,
} from "./calculateur-seuils-travaux-publics-2027";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SEUIL = "seuil-travaux-marche-public-2027-140000-euros-devis-b2b";
const BLOG_VALEUR = "valeur-estimee-operation-travaux-marche-public-options-petits-lots-devis-b2b";
const BLOG_SEUIL_PATH = "/blog/seuil-travaux-marche-public-2027-140000-euros-devis-b2b";
const BLOG_VALEUR_PATH = "/blog/valeur-estimee-operation-travaux-marche-public-options-petits-lots-devis-b2b";
const TOOL_PATH = "/outils/calculateur-seuils-travaux-publics-2027";
const PRIOR_TOOL = "/outils/verificateur-faculte-remplacement-article-1222";
const DAY = "2026-12-29";
const DAY_PATHS = [BLOG_SEUIL_PATH, BLOG_VALEUR_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur des seuils de travaux publics 2026 et 2027";
const TOOL_TEXT =
  "Calculez la valeur estimée d'une opération de travaux publics et comparez-la au seuil de dispense : 100 000 € HT en 2026, 140 000 € HT à partir du 1er janvier 2027. Vérifie aussi les petits lots et le plafond de 20 %.";
const HUB_141 = "Cent quarante-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_140 = "Cent quarante outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

assert.equal(SLUG, "calculateur-seuils-travaux-publics-2027");
assert.equal(BLOG_TOOL_SEUILS_TRAVAUX_2027, TOOL_PATH);
assert.equal(BLOG_TOOL_FACULTE_REMPLACEMENT, PRIOR_TOOL);
assert.equal(BLOG_POSTS[4]?.slug, BLOG_SEUIL);
assert.equal(BLOG_POSTS[5]?.slug, BLOG_VALEUR);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SEUIL)?.tags, ["catalogue", "funnel"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_VALEUR)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SEUIL)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_VALEUR)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SEUIL)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_VALEUR)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SEUIL)?.readingMinutes, 19);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_VALEUR)?.readingMinutes, 17);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SEUIL)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_VALEUR)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SEUIL)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_VALEUR)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SEUIL)?.path, BLOG_SEUIL_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_VALEUR)?.path, BLOG_VALEUR_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_SEUIL)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_VALEUR)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_SEUIL]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_VALEUR]?.length, 10);
assert.ok(BLOG_TOOLS.some((item) => item.href === TOOL_PATH));
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.title, TOOL_TITLE);
assert.deepEqual(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.text, TOOL_TEXT);
assert.ok(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_TOOLS.findIndex((item) => item.href === TOOL_PATH) > BLOG_TOOLS.findIndex((item) => item.href === PRIOR_TOOL));
assert.equal(BLOG_TOOLS.at(-4)?.href, TOOL_PATH);

const paths = MARKETING_ROUTES.map((route) => route.path);
for (const path of DAY_PATHS) assert.ok(paths.includes(path), path);
for (const path of DAY_PATHS) {
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.lastModified, DAY);
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.changeFrequency, "monthly");
}
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_SEUIL_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_VALEUR_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_SEUIL_PATH) > paths.indexOf(PRIOR_TOOL));
assert.ok(paths.indexOf(BLOG_VALEUR_PATH) > paths.indexOf(BLOG_SEUIL_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_VALEUR_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const seuilTitle = BLOG_POSTS.find((post) => post.slug === BLOG_SEUIL)?.title ?? "";
const valeurTitle = BLOG_POSTS.find((post) => post.slug === BLOG_VALEUR)?.title ?? "";
assert.ok(llms.includes(`${seuilTitle} : https://www.quotebuilder.co${BLOG_SEUIL_PATH}`));
assert.ok(llms.includes(`${valeurTitle} : https://www.quotebuilder.co${BLOG_VALEUR_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_SEUIL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_TOOL}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_VALEUR_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_SEUIL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_VALEUR_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-seuils-travaux-publics-2027"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur des seuils de travaux publics 2026 et 2027"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-seuils-travaux-publics-2027"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-faculte-remplacement-article-1222"'));
  assert.match(outilsHub.slice(start, start + 800), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 144);
assert.equal(BLOG_POSTS.length, 170);
assert.equal(outilsHubIntro(), HUB_141);
assert.equal(outilsHubIntro(144), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(140), HUB_140);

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
    if (path.startsWith("/c/") || path.startsWith("/signup") || path.startsWith("/b/")) continue;
    assert.ok(paths.includes(path), `${label} link not in routes.ts: ${path}`);
  }
}

function assertNoDashes(text: string, label: string) {
  assert.equal(FORBIDDEN.test(text), false, `${label} has a long dash or typographic minus`);
}

function assertBlog(slug: string, needles: string[], words: number) {
  const blogRaw = readFileSync(join(blogDir, `${slug}.md`), "utf8");
  const blogBody = stripFrontmatter(blogRaw);
  const title = blogRaw.match(/^title: "([\s\S]*?)"$/m)?.[1];
  const description = blogRaw.match(/^description: "([\s\S]*?)"$/m)?.[1];
  assert.equal(BLOG_POSTS.find((post) => post.slug === slug)?.title, title);
  assert.equal(BLOG_POSTS.find((post) => post.slug === slug)?.description, description);
  assert.equal(blogBody.split(/\s+/).filter(Boolean).length, words);
  assert.equal(faqQuestionCount(blogBody), 10);
  assert.deepEqual(faqFromMarkdown(blogBody), BLOG_FAQ[slug]);
  assertNoDashes(blogRaw, `${slug} md`);
  assertInternalLinks(blogBody, slug);
  const norm = blogBody.replace(/[\u00a0\u202f]/g, " ");
  for (const needle of needles) {
    assert.ok(norm.includes(needle), `${slug} missing ${needle}`);
  }
  assert.doesNotMatch(blogBody, /Qualifié/);
  const html = articleHtml(blogBody);
  assert.ok((blogBody.match(/^[-*] /gm) ?? []).length >= 1, `${slug} bullet lists`);
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, `${slug} bullet lists html`);
}

assertBlog(
  BLOG_SEUIL,
  [
    "140 000 € HT",
    "100 000 € HT",
    "121 200,75",
    "64 800,00",
    "article 13",
    "loi n° 2026-403",
    TOOL_PATH,
    BLOG_VALEUR_PATH,
    "/signup?plan=free",
    "/c/demo/rayonnage",
    "Plan (PDF ou image)",
    "Compléter la demande",
    "ces zones dédiées",
    "Ce document récapitule votre demande. Il n'est pas contractuel.",
  ],
  3829,
);
assertBlog(
  BLOG_VALEUR,
  [
    "147 750,90",
    "850 000,00",
    "170 000,00",
    "R2121-5",
    "20 %",
    TOOL_PATH,
    BLOG_SEUIL_PATH,
    "/signup?plan=free",
    "/c/demo/rayonnage",
    "Plan (PDF ou image)",
    "Compléter la demande",
    "ces zones dédiées",
    "Ce document récapitule votre demande. Il n'est pas contractuel.",
  ],
  3437,
);
assert.equal(existsSync(join(blogDir, `${BLOG_SEUIL}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_VALEUR}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("seuil-travaux-marche-public-2027")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("valeur-estimee-operation-travaux-marche-public")).length, 1);

const labels: string[] = QUOTE_STATUSES.map((status) => status.label);
assert.deepEqual(labels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);

const zero = { votre: "0", autres: "0", options: "0", disposition: "0", primes: "0" };
function g(extra: Partial<GlobalInput> = {}): GlobalInput {
  return { date: "2027-01-04", nature: "travaux", ...zero, ...extra };
}

const r1 = computeGlobal(g({ votre: "112450.35", options: "8750.40" }));
assert.equal(isGlobalOk(r1), true);
if (isGlobalOk(r1)) {
  assert.equal(r1.totalCents, 12120075);
  assert.equal(r1.seuilCents, 14000000);
  assert.equal(r1.ecartCents, 1879925);
  assert.equal(r1.tvaCents, 2424015);
  assert.equal(r1.ttcCents, 14544090);
  assert.equal(r1.dispense, true);
  assert.ok(r1.verdict.includes("Dispense possible"));
  assert.equal(r1.verdict.includes("Pas de dispense"), false);
}
const old = computeGlobal(g({ votre: "112450.35", options: "8750.40", date: "2026-12-30" }));
assert.equal(isGlobalOk(old) && old.dispense, false);
assert.equal(isGlobalOk(old) && old.seuilCents, 10000000);
assert.equal(isGlobalOk(old) && old.ecartCents, -2120075);
assert.ok(isGlobalOk(old) && old.verdict.includes("procédure adaptée"));
assert.ok(isGlobalOk(old) && old.verdict.includes("Pas de dispense"));

const r2 = computeGlobal(
  g({ date: "2027-01-18", votre: "84320.25", autres: "41680.50", options: "9450.00", disposition: "12300.15" }),
);
assert.equal(isGlobalOk(r2) && r2.totalCents, 14775090);
assert.equal(isGlobalOk(r2) && r2.ecartCents, -775090);
assert.equal(isGlobalOk(r2) && r2.dispense, false);
assert.equal(isGlobalOk(r2) && r2.ttcCents, 17730108);

const fourn = computeGlobal(g({ nature: "fournitures", votre: "64800.00" }));
assert.equal(isGlobalOk(fourn) && fourn.seuilCents, 6000000);
assert.equal(isGlobalOk(fourn) && fourn.dispense, false);
assert.equal(isGlobalOk(fourn) && fourn.ecartCents, -480000);
assert.ok(computeGlobal(g({ nature: "fournitures", votre: "100", disposition: "10" })).error);
{
  const primes = computeGlobal(g({ votre: "100", primes: "25.50" }));
  assert.equal(isGlobalOk(primes), true);
  if (isGlobalOk(primes)) assert.equal(primes.totalCents, 12550);
}

{
  const s2026 = seuilFor("2026-12-31", "travaux");
  const s2027 = seuilFor("2027-01-01", "travaux");
  const sApr = seuilFor("2026-04-01", "travaux");
  assert.equal(s2026.error, null);
  assert.equal(s2027.error, null);
  assert.equal(sApr.error, null);
  if (s2026.error === null) assert.equal(s2026.seuilCents, 10000000);
  if (s2027.error === null) assert.equal(s2027.seuilCents, 14000000);
  if (sApr.error === null) assert.equal(sApr.seuilCents, 10000000);
}
{
  const a = computeGlobal(g({ date: "2026-12-31", votre: "99999.99" }));
  const b = computeGlobal(g({ date: "2026-12-31", votre: "100000" }));
  const c = computeGlobal(g({ date: "2027-01-01", votre: "139999.99" }));
  const d = computeGlobal(g({ date: "2027-01-01", votre: "140000" }));
  const e = computeGlobal(g({ nature: "fournitures", votre: "60000" }));
  const f = computeGlobal(g({ votre: "5404000" }));
  assert.equal(isGlobalOk(a) && a.dispense, true);
  assert.equal(isGlobalOk(b) && b.dispense, false);
  assert.equal(isGlobalOk(c) && c.dispense, true);
  assert.equal(isGlobalOk(d) && d.dispense, false);
  assert.equal(isGlobalOk(e) && e.dispense, false);
  assert.ok(isGlobalOk(f) && f.verdict.includes("formalisée"));
}

const L: LotsInput = { date: "2027-01-11", total: "850000", lot1: "120500.50", lot2: "34500.25", lot3: "14999.25" };
const lots1 = computeLots(L);
assert.equal(isLotsOk(lots1), true);
if (isLotsOk(lots1)) {
  assert.equal(lots1.cumulCents, 17000000);
  assert.equal(lots1.plafondCents, 17000000);
  assert.equal(lots1.resteCents, 0);
  assert.equal(lots1.ok, true);
  assert.ok(lots1.verdict.includes("sont remplies"));
}
const lots2 = computeLots({ ...L, lot3: "15000.00" });
assert.equal(isLotsOk(lots2) && lots2.cumulCents, 17000075);
assert.equal(isLotsOk(lots2) && lots2.resteCents, -75);
assert.equal(isLotsOk(lots2) && lots2.ok, false);
assert.ok(isLotsOk(lots2) && lots2.verdict.includes("ne couvre pas"));
assert.ok(isLotsOk(lots2) && lots2.verdict.includes("dépasse de 0,75 € HT le plafond de 20 %"));
assert.equal(isLotsOk(lots2) && lots2.verdict.includes("valeur totale de 0,75"), false);
const lotsOld = computeLots({ ...L, date: "2026-12-30" });
assert.equal(isLotsOk(lotsOld) && lotsOld.ok, false);
assert.ok(isLotsOk(lotsOld) && lotsOld.verdict.includes("le lot 1"));
{
  const exactLot = computeLots({ ...L, lot1: "140000", lot2: "0", lot3: "0" });
  assert.equal(isLotsOk(exactLot) && exactLot.ok, false);
  const floor = computeLots({ date: "2027-01-11", total: "1000000.02", lot1: "1", lot2: "", lot3: "" });
  assert.equal(isLotsOk(floor) && floor.plafondCents, 20000000);
}

for (const bad of ["-5", "abc", "1.234", "1e3", "Infinity"]) {
  assert.ok(computeGlobal(g({ votre: bad })).error, "Montant accepte : " + bad);
}
assert.ok(computeGlobal(g({})).error);
assert.ok(computeGlobal(g({ votre: "10", date: "" })).error);
assert.ok(computeGlobal(g({ votre: "10", date: "2027-02-30" })).error);
assert.ok(computeGlobal(g({ votre: "10", date: "2026-03-31" })).error);
assert.ok(computeGlobal(g({ votre: "10", nature: "autre" })).error);
assert.ok(computeLots({ ...L, total: "0" }).error);
assert.ok(computeLots({ ...L, total: "1000" }).error);
assert.ok(computeLots({ ...L, lot1: "0", lot2: "0", lot3: "0" }).error);

assert.equal(formatEuroFromCents(1250000), "12 500,00 €");
assert.equal(formatEuroFromCents(-200000), "-2 000,00 €");
assert.equal(formatEuroFromCents(-75), "-0,75 €");
assert.equal(formatEuroFromCents(-75).includes("- "), false);
assert.equal(formatEuro(10080), "10 080,00 €");
assert.equal(formatPct(20), "20 %");
assert.equal(formatPct(5.5), "5,5 %");

function assertGlobalCoherent(input: GlobalInput, label: string) {
  const result = computeGlobal(input);
  if (!isGlobalOk(result)) {
    assert.ok(result.error.length > 0, label);
    assertNoDashes(result.error, label);
    return;
  }
  const texts = [result.verdict, formatEuroFromCents(result.totalCents), formatEuroFromCents(result.ecartCents), formatEuroFromCents(result.ttcCents)];
  for (const text of texts) {
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
    assert.equal(/(^|[\s:])-\s+\d/.test(text), false, label + " spaced minus " + text);
  }
  assert.equal(result.dispense, result.totalCents < result.seuilCents, label + " dispense");
  assert.equal(result.ecartCents, result.seuilCents - result.totalCents, label + " ecart");
  assert.equal(result.ttcCents, result.totalCents + result.tvaCents, label + " ttc");
  if (result.dispense) {
    assert.ok(result.verdict.includes("Dispense possible"), label);
    assert.equal(result.verdict.includes("Pas de dispense"), false, label);
    assert.equal(result.niveau, "ok", label);
  } else {
    assert.ok(result.verdict.includes("Pas de dispense"), label);
    assert.equal(result.verdict.includes("Dispense possible"), false, label);
    assert.equal(result.niveau, "warn", label);
  }
}

function assertLotsCoherent(input: LotsInput, label: string) {
  const result = computeLots(input);
  if (!isLotsOk(result)) {
    assert.ok(result.error.length > 0, label);
    assertNoDashes(result.error, label);
    return;
  }
  const texts = [result.verdict, formatEuroFromCents(result.cumulCents), formatEuroFromCents(result.resteCents), formatPct(20)];
  for (const text of texts) {
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
    assert.equal(/(^|[\s:])-\s+\d/.test(text), false, label + " spaced minus " + text);
  }
  assert.equal(result.ok, result.cumulOk && result.tropGrands.length === 0, label + " ok");
  assert.equal(result.resteCents, result.plafondCents - result.cumulCents, label + " reste");
  if (result.ok) {
    assert.ok(result.verdict.includes("sont remplies"), label);
    assert.equal(result.verdict.includes("ne couvre pas"), false, label);
    assert.equal(result.niveau, "ok", label);
  } else {
    assert.ok(result.verdict.includes("ne couvre pas"), label);
    assert.equal(result.verdict.includes("sont remplies"), false, label);
    assert.equal(result.niveau, "neg", label);
  }
}

function assertViewCoherent(globalInput: GlobalInput, lotsInput: LotsInput, label: string) {
  const view = buildView(globalInput, lotsInput);
  if (!isToolOk(view)) {
    assert.ok(view.error.length > 0, label);
    return;
  }
  assert.equal(view.alertes.some((item) => item.includes("Incohérence interne")), false, label);
  const texts = [...view.alertes, ...view.textes.map((item) => item.text), view.global.verdict, view.lots.verdict];
  for (const text of texts) {
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
  }
  if (view.global.dispense) {
    assert.ok(view.textes[0]?.text.includes("sous le seuil"), label);
    assert.equal(view.textes[0]?.text.includes("atteint ou dépasse"), false, label);
  } else {
    assert.ok(view.textes[0]?.text.includes("atteint ou dépasse"), label);
    assert.equal(view.textes[0]?.text.includes("reste sous le seuil"), false, label);
  }
  if (view.global.nature === "fournitures") {
    assert.ok(view.textes[0]?.text.includes("fournitures ou services"), label);
    assert.equal(view.textes[0]?.text.includes("d'autres travaux"), false, label);
    assert.ok(view.textes[1]?.text.includes("ne s'applique pas"), label);
  } else if (view.lots.ok) {
    assert.ok(view.textes[1]?.text.includes("sont remplies"), label);
    assert.equal(view.textes[1]?.text.includes("ne couvre pas"), false, label);
  } else {
    assert.ok(view.textes[1]?.text.includes("ne couvre pas"), label);
    assert.equal(view.textes[1]?.text.includes("sont remplies"), false, label);
  }
}

const presets: Array<[GlobalInput, LotsInput, string]> = [
  [PRESET_EX1, PRESET_LOT1, "ex1"],
  [PRESET_EX1B, PRESET_LOT1, "ex1b"],
  [PRESET_FOURN, PRESET_LOT1, "fourn"],
  [PRESET_EX2, PRESET_LOT1, "ex2"],
  [PRESET_EX1, PRESET_LOT2, "lot2"],
  [DEFAULTS_GLOBAL, DEFAULTS_LOTS, "defaults"],
];
for (const [globalInput, lotsInput, label] of presets) {
  assertGlobalCoherent(globalInput, label + " global");
  assertLotsCoherent(lotsInput, label + " lots");
  assertViewCoherent(globalInput, lotsInput, label + " view");
}

assertGlobalCoherent(g({ votre: "0" }), "zero");
assertGlobalCoherent(g({ date: "2026-12-31", votre: "100000" }), "seuil 100000");
assertGlobalCoherent(g({ date: "2027-01-01", votre: "140000" }), "seuil 140000");
assertLotsCoherent(L, "plafond exact");
assertLotsCoherent({ ...L, lot3: "15000.00" }, "plafond depasse");
assertViewCoherent(PRESET_FOURN, PRESET_LOT1, "fournitures vs lots travaux");
assertViewCoherent(PRESET_EX1B, { ...PRESET_LOT1, date: "2026-12-30" }, "dates 2026");
assertViewCoherent(PRESET_EX1, PRESET_LOT1, "dates 2027");

assert.equal(isGlobalOk(computeGlobal(PRESET_EX1)), true);
assert.equal(isLotsOk(computeLots(PRESET_LOT1)), true);
assert.equal(isToolOk(buildView(PRESET_EX1, PRESET_LOT1)), true);

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-seuils-travaux-publics-2027/page.tsx"), "utf8");
const componentSrc = readFileSync(join(process.cwd(), "src/components/marketing/calculateur-seuils-travaux-publics-2027.tsx"), "utf8");
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-seuils-travaux-publics-2027.ts"), "utf8");
assert.ok(pageSrc.includes(TOOL_TITLE) || pageSrc.includes("Calculateur des seuils de travaux publics avant et après le 1er janvier 2027"));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.equal(pageSrc.includes("new Date("), false);
assert.ok(componentSrc.includes("<CopyButton "));
assert.ok(pageSrc.includes("ces zones dédiées"));
assert.ok(pageSrc.includes("ne détermine pas la procédure"));
for (const href of [
  BLOG_SEUIL_PATH,
  BLOG_VALEUR_PATH,
  "/blog/devis-acheteur-public-marche-sans-publicite-b2b",
  "/blog/repondre-marche-public-procedure-adaptee-criteres-notation-prix-memoire-technique-b2b",
  "/blog/options-variantes-alternatives-devis-b2b",
  "/blog/limites-de-fourniture-prestations-incluses-exclues-devis-b2b",
  "/blog/validite-expiration-devis-b2b",
  "/blog/travaux-supplementaires-avenant-devis-b2b",
  "/blog/cotraitance-groupement-entreprises-devis-b2b",
  "/outils/simulateur-notation-offre-marche-public",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils")) {
    assert.ok(paths.includes(href), href);
  }
}
for (const rel of [
  "src/lib/marketing/calculateur-seuils-travaux-publics-2027.ts",
  "src/components/marketing/calculateur-seuils-travaux-publics-2027.tsx",
  "src/app/(marketing)/outils/calculateur-seuils-travaux-publics-2027/page.tsx",
  "src/lib/marketing/seo-am-20261229.test.ts",
  `src/content/blog/${BLOG_SEUIL}.md`,
  `src/content/blog/${BLOG_VALEUR}.md`,
]) {
  assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
}
assertNoDashes(libSrc, "lib");
assertNoDashes(TOOL_TITLE, "title");
assertNoDashes(TOOL_TEXT, "text");
assertNoDashes(HUB_141, "hub");

console.log("seo am 2026-12-29 tests ok");
