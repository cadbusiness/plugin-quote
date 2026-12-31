import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_CLOTURE_NATURELS_2027,
  BLOG_TOOL_RDUE_BOIS_2027,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  PRESET_CAFE,
  PRESET_FORET,
  PRESET_IMPORT,
  PRESET_INCOMPLET,
  PRESET_MENUISIER,
  PRESET_PALETTES,
  SLUG,
  addYears,
  analyseLine,
  analyseQuote,
  cloneQuote,
  computeCost,
  computeQuote,
  formatCents,
  formatDateFr,
  isAnalysisOk,
  isCostOk,
  isQuoteOk,
  makeLine,
  makeTexts,
  parseNum,
  preset,
  validDate,
  type QuoteInput,
} from "./verificateur-rdue-devis-produits-bois-2027";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const ISO_DATE = /\d{4}-\d{2}-\d{2}/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "devis-rdue-deforestation-produits-bois-b2b-2027";
const BLOG_PATH = "/blog/devis-rdue-deforestation-produits-bois-b2b-2027";
const TOOL_PATH = "/outils/verificateur-rdue-devis-produits-bois-2027";
const PRIOR_TOOL = "/outils/calculateur-cloture-espaces-naturels-2027";
const DAY = "2026-12-30";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur RDUE pour un devis de produits en bois en 2027";
const TOOL_TEXT =
  "Vérifiez ligne par ligne si un devis est concerné par le règlement européen contre la déforestation, et chiffrez le temps consacré à la traçabilité.";
const HUB_144 = "Cent quarante-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_143 = "Cent quarante-trois outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

assert.equal(SLUG, "verificateur-rdue-devis-produits-bois-2027");
assert.equal(BLOG_TOOL_RDUE_BOIS_2027, TOOL_PATH);
assert.equal(BLOG_TOOL_CLOTURE_NATURELS_2027, PRIOR_TOOL);
assert.equal(BLOG_POSTS[0]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 26);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.path, BLOG_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_SLUG]?.length, 10);
assert.ok(BLOG_TOOLS.some((item) => item.href === TOOL_PATH));
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.title, TOOL_TITLE);
assert.deepEqual(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.text, TOOL_TEXT);
assert.ok(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_TOOLS.findIndex((item) => item.href === TOOL_PATH) > BLOG_TOOLS.findIndex((item) => item.href === PRIOR_TOOL));
assert.equal(BLOG_TOOLS.at(-1)?.href, TOOL_PATH);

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
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_TOOL}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-rdue-devis-produits-bois-2027"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-rdue-devis-produits-bois-2027"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-cloture-espaces-naturels-2027"'));
  assert.match(outilsHub.slice(start, start + 800), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 144);
assert.equal(BLOG_POSTS.length, 170);
assert.equal(outilsHubIntro(), HUB_144);
assert.equal(outilsHubIntro(144), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(143), HUB_143);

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

const raw = readFileSync(join(blogDir, `${BLOG_SLUG}.md`), "utf8");
const body = stripFrontmatter(raw);
const title = raw.match(/^title: "([\s\S]*?)"$/m)?.[1];
const description = raw.match(/^description: "([\s\S]*?)"$/m)?.[1];
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title, title);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.description, description);
assert.equal(faqQuestionCount(body), 10);
assert.deepEqual(faqFromMarkdown(body), BLOG_FAQ[BLOG_SLUG]);
assertNoDashes(raw, `${BLOG_SLUG} md`);
assertInternalLinks(body, BLOG_SLUG);
assert.equal((body.match(/!\[[^\]]*\]\(\/images\/blog\/visite-guidee-parcours-devis-b2b\/[^)]+\)/g) ?? []).length, 6);
assert.doesNotMatch(body, /Qualifié/);
assert.doesNotMatch(body, /anonymis/i);
assert.doesNotMatch(body, /Document indicatif, non contractuel/);
const html = articleHtml(body);
assert.ok((body.match(/^[-*] /gm) ?? []).length >= 1, `${BLOG_SLUG} bullet lists`);
assert.ok((html.match(/<ul/g) ?? []).length >= 1, `${BLOG_SLUG} bullet lists html`);
assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
assert.equal(body.split(/\s+/).filter(Boolean).length, 5210);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("devis-rdue-deforestation-produits-bois")).length, 1);

const needles = [
  "30 décembre 2026",
  "30 juin 2027",
  "30 décembre 2027",
  "10 décembre 2026",
  "31 décembre 2024",
  "31 décembre 2029",
  "29 juin 2023",
  "règlement (UE) 2023/1115",
  "règlement (UE) 2025/2650",
  "règlement délégué (UE) 2026/2102",
  "règlement (UE) n° 995/2010",
  TOOL_PATH,
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Compléter la demande",
  "ces zones dédiées",
  "Ce document récapitule votre demande. Il n'est pas contractuel.",
  "18 270,00 €",
  "21 924,00 €",
  "12 240,00 €",
  "12 960,00 €",
  "tolérance",
];
for (const needle of needles) assert.ok(body.replace(/[\u00a0\u202f]/g, " ").includes(needle), `${BLOG_SLUG} missing ${needle}`);

const palettes = readFileSync(join(blogDir, "funnel-devis-palettes-caisses-bois-export.md"), "utf8");
const menuiserie = readFileSync(join(blogDir, "funnel-devis-menuiserie-sur-mesure.md"), "utf8");
assert.ok(palettes.includes(BLOG_PATH));
assert.ok(menuiserie.includes(BLOG_PATH));
assertNoDashes(palettes, "secteur palettes");
assertNoDashes(menuiserie, "secteur menuiserie");

const labels: string[] = QUOTE_STATUSES.map((status) => status.label);
assert.deepEqual(labels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);

function one(extra: Partial<QuoteInput["lines"][0]> = {}, project: Partial<QuoteInput> = {}): QuoteInput {
  return {
    date: "2027-02-15",
    size: "large",
    lines: [makeLine("wood", "operator", extra.state ?? "normal", extra.info ?? "yes"), makeLine("none"), makeLine("none")],
    cost: { qty: "1", price: "10", alt: "10", delivery: "0", hours: "0", rate: "0", vat: "20" },
    ...project,
    ...(extra.product || extra.role
      ? {
          lines: [
            makeLine(extra.product ?? "wood", extra.role ?? "operator", extra.state ?? "normal", extra.info ?? "yes"),
            makeLine("none"),
            makeLine("none"),
          ],
        }
      : {}),
  };
}

function textsOf(input: QuoteInput) {
  const analysis = analyseQuote(input);
  const cost = computeCost(input.cost);
  return { analysis, cost, texts: makeTexts(analysis, cost, input) };
}

function assertCoherent(input: QuoteInput, label: string) {
  const { analysis, cost, texts } = textsOf(input);
  for (const text of texts) {
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
    assert.equal(ISO_DATE.test(text), false, label + " iso " + text);
    assert.equal(text.toLowerCase().includes("annexe ii"), false, label);
    assert.equal(text.toLowerCase().includes("annexe iii"), false, label);
  }
  if (!isAnalysisOk(analysis)) {
    assert.ok(analysis.error.length > 0, label);
    assert.equal(texts[0], "Corrigez les données du devis pour obtenir un texte.");
    return;
  }
  assert.ok(texts[0].includes(formatDateFr(input.date)), label + " date texte 1");
  if (!isCostOk(cost)) {
    assert.equal(texts[2], "Corrigez les montants pour obtenir un texte.");
  } else {
    assert.equal(cost.main.ttc, cost.main.ht + cost.main.tax, label);
    assert.equal(cost.alt.ttc, cost.alt.ht + cost.alt.tax, label);
    assert.ok(texts[2].includes(formatCents(cost.main.ht)), label);
  }
  const missing = analysis.lines.some((line) => line.active && line.status === "Informations manquantes");
  if (missing) {
    assert.equal(analysis.level, "neg", label);
    assert.ok(analysis.summary.includes("à compléter"), label);
    assert.equal(analysis.summary.includes("aucun point bloquant"), false, label);
  }
  const before = analysis.lines.some((line) => line.active && line.status === "Avant la date d'application");
  if (before) {
    assert.ok(analysis.level === "warn" || analysis.level === "neg", label);
    assert.equal(texts[0].includes("RDUE applicable : informations signalées comme disponibles"), false, label);
  }
  for (const line of analysis.lines) {
    if (!line.active) continue;
    if (line.status.startsWith("RDUE applicable")) {
      assert.equal(line.level, "ok", label);
    }
    if (line.level === "neg") {
      assert.equal(line.status, "Informations manquantes", label);
    }
  }
}

assert.equal(formatDateFr("2026-12-30"), "30 décembre 2026");
assert.equal(formatDateFr("2027-01-01"), "1er janvier 2027");
assert.equal(formatDateFr("2027-01-12"), "12 janvier 2027");
assert.equal(formatDateFr("2027-06-30"), "30 juin 2027");
assert.equal(validDate("2027-02-29"), false);
assert.equal(validDate("2028-02-29"), true);
assert.equal(addYears("2028-02-29", 5), "2033-02-28");
assert.equal(formatCents(-1496000), "-14 960,00 €");
assert.equal(formatCents(0), "0,00 €");
assert.equal(parseNum(" 1 234,56 "), 1234.56);

const imported = computeQuote(PRESET_IMPORT);
assert.equal(isQuoteOk(imported), true);
if (isQuoteOk(imported)) {
  assert.deepEqual([imported.cost.main.ht, imported.cost.main.tax, imported.cost.main.ttc], [1827000, 365400, 2192400]);
  assert.equal(imported.cost.trace, 27000);
  assert.equal(imported.lines[0].status, "RDUE applicable : informations signalées comme disponibles");
  assert.equal(imported.lines[1].status, "Emballage exclu");
  assert.equal(imported.lines[2].status, "Hors du champ du RDUE");
  assert.ok(imported.texts[0].includes("15 février 2027"));
}
const menuisier = computeQuote(PRESET_MENUISIER);
assert.equal(isQuoteOk(menuisier) && menuisier.cost.main.ht, 1224000);
assert.equal(isQuoteOk(menuisier) && menuisier.cost.alt.ht, 1296000);
assert.equal(isQuoteOk(menuisier) && menuisier.lines[0].role, "downstream");
const palettesPreset = computeQuote(PRESET_PALETTES);
assert.equal(isQuoteOk(palettesPreset) && palettesPreset.level, "neg");
assert.equal(isQuoteOk(palettesPreset) && palettesPreset.lines[0].status, "Informations manquantes");
const cafe = computeQuote(PRESET_CAFE);
assert.equal(isQuoteOk(cafe) && cafe.lines[0].status, "Avant la date d'application");
assert.equal(isQuoteOk(cafe) && cafe.lines[1].status, "Avant la date d'application");
assert.ok(isQuoteOk(cafe) && cafe.lines[0].details.join(" ").includes("30 juin 2027"));
assert.ok(isQuoteOk(cafe) && cafe.lines[1].details.join(" ").includes("30 décembre 2027"));
const foret = computeQuote(PRESET_FORET);
assert.equal(isQuoteOk(foret) && foret.cost.main.goods, 180500);
assert.equal(isQuoteOk(foret) && foret.cost.main.ht, 194500);
assert.equal(isQuoteOk(foret) && foret.lines[0].status, "RDUE applicable : informations signalées comme disponibles");
assert.equal(isQuoteOk(foret) && foret.lines[1].status, "Ancien règlement sur le bois");
assert.equal(isQuoteOk(foret) && foret.lines[2].status, "Bambou ou rotin : hors du champ");
const incomplet = computeQuote(PRESET_INCOMPLET);
assert.equal(isQuoteOk(incomplet) && incomplet.level, "warn");
assert.equal(isQuoteOk(incomplet) && incomplet.cost.trace, 0);

function lineOf(line: ReturnType<typeof makeLine>, date: string, size: string) {
  const result = analyseLine(line, date, size);
  assert.equal("error" in result, false);
  return result as Exclude<typeof result, { error: string }>;
}

assert.equal(lineOf(makeLine("wood", "operator"), "2026-12-29", "large").status, "Avant la date d'application");
assert.equal(lineOf(makeLine("wood", "operator"), "2026-12-30", "large").level, "ok");
assert.equal(lineOf(makeLine("wood", "operator"), "2027-03-01", "small").start, "2026-12-30");
assert.ok(lineOf(makeLine("wood", "operator"), "2027-03-01", "small").details.join(" ").includes("déjà couvert par le RBUE"));
assert.equal(lineOf(makeLine("palletSale", "operator"), "2027-03-01", "small").start, "2026-12-30");
assert.equal(lineOf(makeLine("other", "operator"), "2027-06-29", "small").status, "Avant la date d'application");
assert.equal(lineOf(makeLine("other", "operator"), "2027-06-30", "small").level, "ok");
assert.equal(lineOf(makeLine("other", "operator"), "2027-03-01", "smallNew").start, "2026-12-30");
assert.equal(lineOf(makeLine("other", "operator"), "2027-03-01", "mediumOnly").start, "2026-12-30");
assert.equal(lineOf(makeLine("other", "operator"), "2027-03-01", "large").start, "2026-12-30");
assert.ok(lineOf(makeLine("other", "downstream"), "2027-03-01", "small").details.join(" ").includes("Faites confirmer"));
assert.equal(lineOf(makeLine("other", "downstream"), "2027-07-01", "small").level, "warn");
assert.equal(lineOf(makeLine("other", "downstream", "normal", "no"), "2027-07-01", "small").level, "neg");
assert.equal(lineOf(makeLine("added", "operator"), "2027-12-29", "large").status, "Avant la date d'application");
assert.equal(lineOf(makeLine("added", "operator"), "2027-12-30", "large").level, "ok");
assert.equal(lineOf(makeLine("added", "operator"), "2027-12-30", "small").start, "2027-12-30");

assert.equal(lineOf(makeLine("out"), "2027-02-15", "large").status, "Hors du champ du RDUE");
assert.equal(lineOf(makeLine("packing"), "2027-02-15", "large").status, "Emballage exclu");
assert.equal(lineOf(makeLine("wood", "trader", "used"), "2027-02-15", "large").status, "Produit d'occasion : exclusion indiquée");
assert.equal(lineOf(makeLine("wood", "trader", "sample"), "2027-02-15", "large").status, "Échantillon : exclusion indiquée");
assert.equal(lineOf(makeLine("wood", "trader", "bamboo"), "2027-02-15", "large").status, "Bambou ou rotin : hors du champ");
assert.equal(lineOf(makeLine("other", "operator", "bamboo"), "2027-02-15", "large").status, "Situation à vérifier");
assert.equal(lineOf(makeLine("unknown"), "2027-02-15", "large").level, "warn");
assert.equal(lineOf(makeLine("wood", "unknown"), "2027-02-15", "large").status, "Rôle ou taille à vérifier");
assert.equal(lineOf(makeLine("wood", "operator"), "2027-02-15", "unknown").status, "Rôle ou taille à vérifier");
assert.equal(lineOf(makeLine("wood", "operator", "old"), "2026-12-01", "large").status, "Avant le 30 décembre 2026");
assert.equal(lineOf(makeLine("wood", "operator", "old"), "2029-12-30", "large").status, "Ancien règlement sur le bois");
assert.equal(lineOf(makeLine("wood", "operator", "old"), "2029-12-31", "large").status, "Bois ancien : article 3 du RDUE");
assert.equal(lineOf(makeLine("wood", "primary"), "2027-02-15", "large").status, "Rôle incompatible avec la taille indiquée");
assert.equal(lineOf(makeLine("wood", "primary"), "2027-02-15", "small").level, "ok");
assert.ok(lineOf(makeLine("wood", "downstream"), "2027-02-15", "large").details.join(" ").includes("enregistrez-vous dans TRACES"));
assert.equal(lineOf(makeLine("wood", "trader"), "2027-02-15", "small").details.join(" ").includes("enregistrez-vous"), false);
assert.equal(lineOf(makeLine("wood", "trader"), "2027-02-15", "mediumOnly").details.join(" ").includes("enregistrez-vous"), false);
assert.equal(lineOf(makeLine("wood", "operator", "normal", "no"), "2027-02-15", "large").level, "neg");

const zeroPrice = computeCost({ qty: "2", price: "0", alt: "0", delivery: "0", hours: "0", rate: "45", vat: "20" });
assert.equal(isCostOk(zeroPrice), true);
if (isCostOk(zeroPrice)) {
  assert.equal(zeroPrice.main.ht, 0);
  assert.equal(zeroPrice.main.ttc, 0);
}

for (const bad of ["", "abc", "2027-02-29", "2027-02-30", "2019-12-31", "2101-01-01"]) {
  assert.ok(analyseQuote({ ...PRESET_IMPORT, date: bad }).error, "Date acceptee : " + bad);
}
assert.ok(analyseQuote({ date: "2027-01-01", size: "large", lines: [makeLine("none"), makeLine("none"), makeLine("none")] }).error);
assert.ok(analyseQuote({ ...PRESET_IMPORT, size: "x" }).error);
assert.ok(computeCost({ ...PRESET_IMPORT.cost, qty: "0" }).error);
assert.ok(computeCost({ ...PRESET_IMPORT.cost, qty: "" }).error);
assert.ok(computeCost({ ...PRESET_IMPORT.cost, price: "" }).error);
assert.ok(computeCost({ ...PRESET_IMPORT.cost, price: "abc" }).error);
assert.ok(computeCost({ ...PRESET_IMPORT.cost, vat: "8" }).error);
assert.ok(computeCost({ ...PRESET_IMPORT.cost, hours: "-1" }).error);

for (const input of [
  PRESET_IMPORT,
  PRESET_MENUISIER,
  PRESET_PALETTES,
  PRESET_CAFE,
  PRESET_FORET,
  PRESET_INCOMPLET,
  one(),
  one({ info: "no" }),
  one({ product: "other", role: "operator" }, { date: "2027-03-01", size: "small" }),
  one({ product: "added", role: "operator" }, { date: "2027-12-29" }),
  one({ product: "packing" }),
  one({ product: "out" }),
  cloneQuote(preset("bois")),
  { ...PRESET_IMPORT, date: "2027-01-12" },
]) {
  assertCoherent(input, JSON.stringify(input.date) + input.size);
}

const late = textsOf({ ...PRESET_IMPORT, date: "2027-01-12" });
assert.ok(isAnalysisOk(late.analysis) && late.texts[0].includes("12 janvier 2027"));
assert.equal(ISO_DATE.test(late.texts.join("\n")), false);

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-rdue-devis-produits-bois-2027/page.tsx"), "utf8");
const componentSrc = readFileSync(join(process.cwd(), "src/components/marketing/verificateur-rdue-devis-produits-bois-2027.tsx"), "utf8");
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/verificateur-rdue-devis-produits-bois-2027.ts"), "utf8");
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.equal(pageSrc.includes("new Date("), false);
assert.ok(componentSrc.includes("<CopyButton "));
assert.ok(pageSrc.includes("Plan (PDF ou image)"));
assert.ok(pageSrc.includes("Compléter la demande"));
assert.ok(pageSrc.includes("ces zones dédiées") || pageSrc.includes("Ces zones dédiées"));
assert.ok(pageSrc.includes("Ce document récapitule votre demande. Il n'est pas contractuel."));
assert.ok(pageSrc.includes("ne classe pas les produits dans la nomenclature douanière"));
assert.ok(pageSrc.includes("10 décembre 2026"));
for (const href of [
  BLOG_PATH,
  "/secteurs/funnel-devis-menuiserie-sur-mesure",
  "/secteurs/funnel-devis-agencement-bureau",
  "/secteurs/funnel-devis-palettes-caisses-bois-export",
  "/blog/declaration-reach-svhc-rohs-scip-fournisseur-devis-b2b",
  "/blog/marquage-ce-declaration-performances-produits-construction-devis-b2b",
  "/blog/livraison-partielle-facturation-partielle-devis-b2b",
  "/blog/versions-historique-devis-b2b",
  "/blog/consigne-palettes-emballages-reutilisables-restitution-devis-b2b",
  "/fonctionnalites/funnel",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href), href);
  }
}
for (const rel of [
  "src/lib/marketing/verificateur-rdue-devis-produits-bois-2027.ts",
  "src/components/marketing/verificateur-rdue-devis-produits-bois-2027.tsx",
  "src/app/(marketing)/outils/verificateur-rdue-devis-produits-bois-2027/page.tsx",
  "src/lib/marketing/seo-pm-20261230.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
]) {
  assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
}
assertNoDashes(libSrc, "lib");
assertNoDashes(TOOL_TITLE, "title");
assertNoDashes(TOOL_TEXT, "text");
assertNoDashes(HUB_144, "hub");

console.log("seo pm 2026-12-30 tests ok");
