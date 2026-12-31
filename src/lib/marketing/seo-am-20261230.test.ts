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
  BLOG_TOOL_CONSERVATION_DEVIS_2027,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  PRESET_AGRICOLE,
  PRESET_BOIS,
  PRESET_COMMUNE,
  PRESET_COMMUNE2,
  PRESET_DOMAINE,
  PRESET_RENOVATION,
  SLUG,
  analyzeSegment,
  computeProject,
  formatCents,
  formatDateFr,
  isProjectOk,
  makeSegment,
  parseNum,
  preset,
  validDate,
  type ProjectInput,
  type SegmentInput,
} from "./calculateur-cloture-espaces-naturels-2027";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const ISO_DATE = /\d{4}-\d{2}-\d{2}/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_A1 = "devis-cloture-espaces-naturels-2027-zone-n-b2b";
const BLOG_A2 = "mise-en-conformite-clotures-existantes-2027-devis-b2b";
const BLOG_A1_PATH = "/blog/devis-cloture-espaces-naturels-2027-zone-n-b2b";
const BLOG_A2_PATH = "/blog/mise-en-conformite-clotures-existantes-2027-devis-b2b";
const TOOL_PATH = "/outils/calculateur-cloture-espaces-naturels-2027";
const PRIOR_TOOL = "/outils/calculateur-duree-conservation-devis-b2b-2027";
const DAY = "2026-12-30";
const DAY_PATHS = [BLOG_A1_PATH, BLOG_A2_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur de clôture en espace naturel 2027";
const TOOL_TEXT =
  "Analysez jusqu'à trois tronçons d'une clôture en espace naturel selon l'article L. 372-1 et comparez deux chiffrages HT et TTC.";
const HUB_143 = "Cent quarante-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_142 = "Cent quarante-deux outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

assert.equal(SLUG, "calculateur-cloture-espaces-naturels-2027");
assert.equal(BLOG_TOOL_CLOTURE_NATURELS_2027, TOOL_PATH);
assert.equal(BLOG_TOOL_CONSERVATION_DEVIS_2027, PRIOR_TOOL);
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
assert.equal(BLOG_TOOLS.at(-2)?.href, TOOL_PATH);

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
assert.ok(outilsHub.includes("calculateur-cloture-espaces-naturels-2027"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-cloture-espaces-naturels-2027"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-duree-conservation-devis-b2b-2027"'));
  assert.match(outilsHub.slice(start, start + 800), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 144);
assert.equal(BLOG_POSTS.length, 170);
assert.equal(outilsHubIntro(), HUB_143);
assert.equal(outilsHubIntro(144), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(142), HUB_142);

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
  const html = articleHtml(body);
  assert.ok((body.match(/^[-*] /gm) ?? []).length >= 1, `${slug} bullet lists`);
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, `${slug} bullet lists html`);
  assert.equal(existsSync(join(blogDir, `${slug}.md`)), true);
  return { raw, body };
}

const article1 = loadArticle(BLOG_A1);
const article2 = loadArticle(BLOG_A2);
assert.equal(article1.body.split(/\s+/).filter(Boolean).length, 4237);
assert.equal(article2.body.split(/\s+/).filter(Boolean).length, 4180);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("devis-cloture-espaces-naturels-2027")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("mise-en-conformite-clotures-existantes-2027")).length, 1);

const needlesA1 = [
  "1er janvier 2027",
  "L. 372-1",
  "1,20 mètre",
  "30 centimètres",
  "150 mètres",
  TOOL_PATH,
  BLOG_A2_PATH,
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "ces zones dédiées",
  "Ce document récapitule votre demande. Il n'est pas contractuel.",
  "19 980,00 €",
  "14 190,00 €",
];
const needlesA2 = [
  "1er janvier 2027",
  "3 février 1993",
  "3 février 2023",
  "150 000 €",
  "L. 415-3",
  TOOL_PATH,
  BLOG_A1_PATH,
  "/blog/conservation-devis-b2b-archives-fiscales-dix-ans-2027",
  "Plan (PDF ou image)",
  "ces zones dédiées",
  "Ce document récapitule votre demande. Il n'est pas contractuel.",
  "15 984,00 €",
  "12 408,00 €",
];
for (const needle of needlesA1) assert.ok(article1.body.replace(/[\u00a0\u202f]/g, " ").includes(needle), `${BLOG_A1} missing ${needle}`);
for (const needle of needlesA2) assert.ok(article2.body.replace(/[\u00a0\u202f]/g, " ").includes(needle), `${BLOG_A2} missing ${needle}`);

const sector = readFileSync(join(blogDir, "funnel-devis-cloture-portail.md"), "utf8");
assert.ok(sector.includes(BLOG_A1_PATH));
assert.ok(sector.includes(TOOL_PATH));
assertNoDashes(sector, "secteur cloture");

const labels: string[] = QUOTE_STATUSES.map((status) => status.label);
assert.deepEqual(labels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);

function clone(input: ProjectInput): ProjectInput {
  return {
    ...input,
    segments: [{ ...input.segments[0] }, { ...input.segments[1] }, { ...input.segments[2] }],
  };
}

function one(extra: Partial<SegmentInput> = {}, project: Partial<ProjectInput> = {}): ProjectInput {
  return {
    date: "2026-12-31",
    fixed: "0",
    fixedAlt: "0",
    vat: "20",
    segments: [makeSegment({ length: "10", ...extra }), makeSegment(), makeSegment()],
    ...project,
  };
}

function assertProjectCoherent(input: ProjectInput, label: string) {
  const result = computeProject(input);
  if (!isProjectOk(result)) {
    assert.ok(result.error.length > 0, label);
    assertNoDashes(result.error, label);
    return;
  }
  const texts = [
    result.timing,
    ...result.texts,
    ...result.segments.flatMap((segment) => segment.messages),
    formatCents(result.total),
    formatCents(result.diff),
  ];
  for (const text of texts) {
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
    assert.equal(ISO_DATE.test(text), false, label + " iso " + text);
  }
  assert.ok(result.texts[0].includes(formatDateFr(input.date)), label + " date texte 1");
  assert.ok(result.texts[2].includes(formatDateFr(input.date)), label + " date texte 3");
  assert.equal(result.texts.join("\n").toLowerCase().includes("annexe"), false, label + " annexe");
  assert.equal(result.ttc, result.total + result.tax, label);
  assert.equal(result.altTtc, result.altTotal + result.altTax, label);
  assert.equal(result.diff, result.total - result.altTotal, label);
  const unknown = result.segments.some((segment) => segment.active && segment.status === "a verifier");
  if (unknown) {
    assert.ok(result.timing.includes("zonage inconnu"), label);
    assert.equal(result.timing.includes("Aucune clôture existante"), false, label);
    assert.ok(result.texts[2].includes("zonage"), label + " reserve zonage");
    assert.equal(result.texts[2].includes("Prix établi à partir du zonage"), false, label + " reserve zonage inconnu");
  }
  for (const segment of result.segments) {
    if (!segment.active) continue;
    if (segment.status === "conforme aux donnees") {
      assert.equal(segment.issues.length, 0, label);
      assert.ok(segment.messages.join(" ").includes("correspondent"), label);
    }
    if (segment.status === "ecarts") {
      assert.ok(segment.issues.length > 0, label);
      assert.equal(segment.messages.join(" ").includes("correspondent à l'article"), false, label);
    }
    if (segment.status === "ancienne") {
      assert.equal(segment.subject, false, label);
    }
  }
}

assert.equal(formatDateFr("2026-12-31"), "31 décembre 2026");
assert.equal(formatDateFr("2027-01-01"), "1er janvier 2027");
assert.equal(formatDateFr("2027-01-12"), "12 janvier 2027");
assert.equal(validDate("2027-02-29"), false);
assert.equal(formatCents(-1496000), "-14 960,00 €");
assert.equal(formatCents(0), "0,00 €");
assert.equal(parseNum(" 1 234,56 ", "Prix"), 1234.56);

const domaine = computeProject(PRESET_DOMAINE);
assert.equal(isProjectOk(domaine), true);
if (isProjectOk(domaine)) {
  assert.deepEqual([domaine.total, domaine.tax, domaine.ttc], [1998000, 399600, 2397600]);
  assert.equal(domaine.altTotal, domaine.total);
  assert.equal(domaine.length, 400);
  assert.deepEqual(
    domaine.segments.map((segment) => segment.status || "inactif"),
    ["abords", "conforme aux donnees", "inactif"],
  );
  assert.ok(domaine.timing.startsWith("Aucune clôture existante"));
}
const commune = computeProject(PRESET_COMMUNE);
assert.equal(isProjectOk(commune) && commune.total, 1419000);
assert.equal(isProjectOk(commune) && commune.altTotal, 2915000);
const commune2 = computeProject(PRESET_COMMUNE2);
assert.equal(isProjectOk(commune2) && commune2.total, 2915000);
assert.equal(isProjectOk(commune2) && commune2.segments[0].status, "ecarts");
assert.equal(isProjectOk(commune2) && commune2.segments[0].issues.length, 3);
const bois = computeProject(PRESET_BOIS);
assert.equal(isProjectOk(bois) && bois.total, 1598400);
assert.equal(isProjectOk(bois) && bois.altTotal, 1240800);
assert.equal(isProjectOk(bois) && bois.segments[0].status, "ancienne");
assert.ok(isProjectOk(bois) && bois.timing.includes("31 décembre 2026"));
const renovation = computeProject(PRESET_RENOVATION);
assert.equal(isProjectOk(renovation) && renovation.segments[0].subject, true);
assert.ok(isProjectOk(renovation) && renovation.segments[0].messages.join(" ").includes("Même ancienne"));
const agricole = computeProject(PRESET_AGRICOLE);
assert.equal(isProjectOk(agricole) && agricole.segments[0].status, "exception");
assert.equal(isProjectOk(agricole) && agricole.total, 595000);

assert.equal(analyzeSegment(makeSegment({ length: "10", zone: "other" }), "Tronçon A").status, "hors champ");
assert.equal(analyzeSegment(makeSegment({ length: "10", zone: "unknown" }), "Tronçon A").status, "a verifier");
assert.equal(analyzeSegment(makeSegment({ length: "10", situation: "exception" }), "Tronçon A").status, "exception");
assert.equal(analyzeSegment(makeSegment({ length: "10", situation: "near", distance: "0" }), "Tronçon A").status, "abords");
assert.equal(analyzeSegment(makeSegment({ length: "10", situation: "near", distance: "149,99" }), "Tronçon A").status, "abords");
for (const distance of ["150", "150,01", "300"]) {
  const segment = analyzeSegment(makeSegment({ length: "10", situation: "near", distance }), "Tronçon A");
  assert.equal(segment.subject, true, distance);
  assert.equal(segment.status, "conforme aux donnees", distance);
}
assert.equal(analyzeSegment(makeSegment({ length: "10", height: "120", clearance: "30" }), "Tronçon A").status, "conforme aux donnees");
assert.equal(analyzeSegment(makeSegment({ length: "10", height: "120.01" }), "Tronçon A").status, "ecarts");
assert.equal(analyzeSegment(makeSegment({ length: "10", clearance: "29.99", height: "120" }), "Tronçon A").status, "ecarts");
assert.equal(analyzeSegment(makeSegment({ length: "10", project: "existing", year: "1992", proof: "yes" }), "Tronçon A").status, "ancienne");
assert.equal(analyzeSegment(makeSegment({ length: "10", project: "existing", year: "1992", proof: "no" }), "Tronçon A").subject, true);
for (const proof of ["yes", "no"] as const) {
  const segment = analyzeSegment(makeSegment({ length: "10", project: "existing", year: "1993", proof }), "Tronçon A");
  assert.equal(segment.subject, true);
  assert.ok(segment.messages.join(" ").includes("3 février 1993"));
}
assert.ok(
  analyzeSegment(makeSegment({ length: "10", project: "existing", year: "" }), "Tronçon A").messages.join(" ").includes("inconnue"),
);

const zero = computeProject(one({ price: "0", removal: "0", alt: "0" }, { fixed: "0", fixedAlt: "0" }));
assert.equal(isProjectOk(zero) && zero.total, 0);
assert.equal(isProjectOk(zero) && zero.ttc, 0);

for (const bad of ["", "abc", "2027-02-29", "2027-02-30", "30/12/2026"]) {
  assert.ok(computeProject({ ...PRESET_DOMAINE, date: bad }).error, "Date acceptee : " + bad);
}
assert.ok(computeProject(one({ length: "" })).error);
assert.ok(computeProject(one({ price: "" })).error);
assert.ok(computeProject(one({ height: "abc" })).error);
assert.ok(computeProject(one({ situation: "near", distance: "" })).error);
assert.ok(computeProject({ ...PRESET_DOMAINE, vat: "21" }).error);
assert.ok(computeProject({ ...PRESET_DOMAINE, segments: [makeSegment(), makeSegment(), makeSegment()] }).error);

for (const input of [
  PRESET_DOMAINE,
  PRESET_COMMUNE,
  PRESET_COMMUNE2,
  PRESET_BOIS,
  PRESET_RENOVATION,
  PRESET_AGRICOLE,
  one({ height: "120", clearance: "30" }),
  one({ situation: "near", distance: "150" }),
  one({ zone: "unknown" }),
  one({ project: "existing", year: "1993", proof: "yes" }),
  one({ price: "0", alt: "0" }),
  clone(preset("bois")),
]) {
  assertProjectCoherent(input, JSON.stringify(input.date));
}

const late = computeProject({ ...PRESET_BOIS, date: "2027-01-12" });
assert.ok(isProjectOk(late) && late.timing.includes("12 janvier 2027"));
assert.ok(isProjectOk(late) && late.texts[0].includes("12 janvier 2027"));
assert.equal(isProjectOk(late) && ISO_DATE.test(late.texts.join("\n")), false);

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-cloture-espaces-naturels-2027/page.tsx"), "utf8");
const componentSrc = readFileSync(join(process.cwd(), "src/components/marketing/calculateur-cloture-espaces-naturels-2027.tsx"), "utf8");
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-cloture-espaces-naturels-2027.ts"), "utf8");
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.equal(pageSrc.includes("new Date("), false);
assert.ok(componentSrc.includes("<CopyButton "));
assert.ok(pageSrc.includes("Plan (PDF ou image)"));
assert.ok(pageSrc.includes("Ce document récapitule votre demande. Il n'est pas contractuel."));
assert.ok(pageSrc.includes("ne consulte pas les documents d'urbanisme"));
for (const href of [
  BLOG_A1_PATH,
  BLOG_A2_PATH,
  "/secteurs/funnel-devis-cloture-portail",
  "/secteurs/funnel-devis-paysagiste-amenagement-jardin",
  "/blog/visite-technique-avant-devis-b2b",
  "/blog/options-variantes-alternatives-devis-b2b",
  "/blog/mention-dechets-devis-travaux-bordereau-depot-b2b",
  "/blog/limites-de-fourniture-prestations-incluses-exclues-devis-b2b",
  "/fonctionnalites/funnel",
  "/blog/reception-travaux-proces-verbal-reserves-devis-b2b",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href), href);
  }
}
for (const rel of [
  "src/lib/marketing/calculateur-cloture-espaces-naturels-2027.ts",
  "src/components/marketing/calculateur-cloture-espaces-naturels-2027.tsx",
  "src/app/(marketing)/outils/calculateur-cloture-espaces-naturels-2027/page.tsx",
  "src/lib/marketing/seo-am-20261230.test.ts",
  `src/content/blog/${BLOG_A1}.md`,
  `src/content/blog/${BLOG_A2}.md`,
]) {
  assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
}
assertNoDashes(libSrc, "lib");
assertNoDashes(TOOL_TITLE, "title");
assertNoDashes(TOOL_TEXT, "text");
assertNoDashes(HUB_143, "hub");

console.log("seo am 2026-12-30 tests ok");
