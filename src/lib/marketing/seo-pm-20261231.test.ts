import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_FRAIS_CLOUD_2027,
  BLOG_TOOL_TAXE_PUBLICITE_2027,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  CUTOFF,
  PRESET_AVANT,
  PRESET_EXEMPLE1,
  PRESET_EXEMPLE2,
  PRESET_MULTICLOUD,
  PRESET_PENALITE,
  PRESET_SURMESURE,
  SLUG,
  addMonths,
  addWorkingDays,
  classify,
  cloneTool,
  compute,
  easter,
  emptyTool,
  formatCents,
  formatDateFr,
  holidaysFR,
  isToolOk,
  parseDate,
  parseNum,
  preset,
  timeline,
  type ToolInput,
} from "./verificateur-frais-changement-fournisseur-cloud-2027";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const ISO_DATE = /\d{4}-\d{2}-\d{2}/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "devis-cloud-saas-frais-changement-fournisseur-data-act-2027";
const BLOG_PATH = "/blog/devis-cloud-saas-frais-changement-fournisseur-data-act-2027";
const TOOL_PATH = "/outils/verificateur-frais-changement-fournisseur-cloud-2027";
const PRIOR_TOOL = "/outils/calculateur-taxe-publicite-exterieure-2027";
const DAY = "2026-12-31";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur des frais de changement de fournisseur cloud 2027";
const TOOL_TEXT =
  "Classez les lignes d'un devis de sortie ou de migration cloud et SaaS selon le règlement sur les données, et calculez le préavis, la période transitoire et la récupération des données.";
const HUB_146 = "Cent quarante-six outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_145 = "Cent quarante-cinq outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

assert.equal(SLUG, "verificateur-frais-changement-fournisseur-cloud-2027");
assert.equal(BLOG_TOOL_FRAIS_CLOUD_2027, TOOL_PATH);
assert.equal(BLOG_TOOL_TAXE_PUBLICITE_2027, PRIOR_TOOL);
assert.equal(CUTOFF, "2027-01-12");
assert.equal(BLOG_POSTS[0]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 24);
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
const title = BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "";
assert.ok(llms.includes(`${title} : https://www.quotebuilder.co${BLOG_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_TOOL}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-frais-changement-fournisseur-cloud-2027"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-frais-changement-fournisseur-cloud-2027"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-taxe-publicite-exterieure-2027"'));
  assert.match(outilsHub.slice(start, start + 800), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 146);
assert.equal(BLOG_POSTS.length, 173);
assert.equal(outilsHubIntro(), HUB_146);
assert.equal(outilsHubIntro(146), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(145), HUB_145);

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
  const articleTitle = raw.match(/^title: "([\s\S]*?)"$/m)?.[1];
  const description = raw.match(/^description: "([\s\S]*?)"$/m)?.[1];
  assert.equal(BLOG_POSTS.find((post) => post.slug === slug)?.title, articleTitle);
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

const article = loadArticle(BLOG_SLUG);
assert.equal(article.body.split(/\s+/).filter(Boolean).length, 5072);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("devis-cloud-saas-frais-changement-fournisseur-data-act-2027")).length, 1);

const needles = [
  "12 janvier 2027",
  "2023/2854",
  "1er décembre 2025",
  "1 500 € HT",
  "2 250 € HT",
  "4 480 €",
  "5 376 € TTC",
  TOOL_PATH,
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Compléter la demande",
  "ces zones dédiées",
  "Ce document récapitule votre demande. Il n'est pas contractuel.",
  "Transmise",
  "ne calcule pas de frais de sortie",
];
for (const needle of needles) assert.ok(article.body.replace(/[\u00a0\u202f]/g, " ").includes(needle), `${BLOG_SLUG} missing ${needle}`);

const logiciel = readFileSync(join(blogDir, "funnel-devis-logiciel-sur-mesure.md"), "utf8");
assert.ok(logiciel.includes(BLOG_PATH));
assertNoDashes(logiciel, "secteur logiciel");

const labels: string[] = QUOTE_STATUSES.map((status) => status.label);
assert.deepEqual(labels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);

function ok(input: ToolInput) {
  const result = compute(input);
  assert.equal(isToolOk(result), true, isToolOk(result) ? "" : result.error);
  return result as Extract<typeof result, { error: null }>;
}

function assertCoherent(input: ToolInput, label: string) {
  const result = compute(input);
  if (!isToolOk(result)) {
    assert.ok(result.error.length > 0, label);
    return;
  }
  for (const text of result.texts) {
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
    assert.equal(ISO_DATE.test(text), false, label + " iso " + text);
    assert.equal(text.toLowerCase().includes("annexe"), false, label);
    assertNoExclusiveStatuses(text, label);
  }
  assert.ok(result.summary.includes(formatCents(result.all)), label);
  assert.equal(result.removed, result.totals.interdit, label);
  const keep = result.totals.possible + result.totals.plafonne + result.totals.hors29 + result.totals.horschamp;
  assert.equal(result.keep, Math.round(keep * 100) / 100, label);
  const sum = result.rows.reduce((acc, row) => acc + row.amount, 0);
  assert.equal(Math.round(sum * 100) / 100, result.all, label);
  assert.ok(result.texts[0].includes(result.timeline.labels.request), label);
  assert.ok(result.texts[0].includes(result.timeline.labels.noticeEnd), label);
  assert.ok(result.texts[1].includes(result.timeline.labels.retrievalEnd), label);
  if (input.service === "standard" && input.requestDate >= CUTOFF) {
    assert.ok(result.texts[0].includes("Aucun frais de changement"), label);
  }
  if (result.totals.plafonne > 0) {
    assert.ok(result.texts[0].includes(formatCents(result.totals.plafonne)), label + " plafonne");
  }
  if (result.totals.averifier > 0) {
    assert.ok(result.texts[0].includes(formatCents(result.totals.averifier)), label + " averifier");
  }
  if (result.totals.interdit > 0) {
    assert.ok(result.texts[0].includes(formatCents(result.totals.interdit)), label + " interdit");
  }
  if (result.totals.zerofr > 0) {
    assert.ok(result.texts[0].includes("zéro euro en France"), label + " zerofr");
    assert.equal(result.keep >= result.totals.zerofr && result.totals.plafonne === 0 && result.totals.possible === 0, false, label);
  }
  if (result.totals.plafonne > 0 && !result.rows.some((row) => row.kind === "multicloud")) {
    assert.equal(result.texts[0].includes("notamment un transfert en utilisation simultanée"), false, label);
  }
  if (input.service === "standard" && input.requestDate < CUTOFF) {
    assert.equal(result.texts[0].includes("Aucun frais de changement de fournisseur n'est facturé"), false, label);
  }
  if (input.service === "surmesure") {
    assert.ok(result.texts[0].includes("article 29"), label);
    assert.equal(result.removed, 0, label);
  }
}

assert.equal(formatDateFr("2027-01-12"), "12 janvier 2027");
assert.equal(formatDateFr("2027-01-01"), "1er janvier 2027");
assert.equal(parseDate("2027-02-30"), null);
assert.equal(formatDateFr(addMonths(parseDate("2027-01-31")!, 1)), "28 février 2027");
assert.equal(formatDateFr(easter(2027)), "28 mars 2027");
assert.deepEqual(holidaysFR(2027), [
  "2027-01-01",
  "2027-03-29",
  "2027-05-01",
  "2027-05-08",
  "2027-05-06",
  "2027-05-17",
  "2027-07-14",
  "2027-08-15",
  "2027-11-01",
  "2027-11-11",
  "2027-12-25",
]);
assert.equal(formatCents(1850), "1 850,00 €");
assert.equal(parseNum("1 350,50"), 1350.5);
assert.equal(Number.isNaN(parseNum("abc")), true);

const t1 = timeline(PRESET_EXEMPLE1);
assert.equal(t1.error, null);
if (t1.error === null) {
  assert.equal(t1.noticeEnd, "2027-03-18");
  assert.equal(t1.transitionEnd, "2027-04-17");
  assert.equal(t1.retrievalEnd, "2027-05-17");
  assert.equal(t1.technicalDeadline, "2027-02-05");
  assert.equal(t1.labels.technicalDeadline, "5 février 2027");
}
assert.equal(formatDateFr(addWorkingDays(parseDate("2027-01-01")!, 1)), "4 janvier 2027");
assert.equal(timeline({ requestDate: "2027-03-31", noticeMonths: "1", transitionDays: "30", retrievalDays: "30", technical: false }).error, null);

for (const date of ["2027-01-11", "2027-01-12", "2027-01-13"]) {
  const status = classify({ kind: "reversibilite", amount: "1500", announced: false }, { requestDate: date, service: "standard" }).status;
  assert.equal(status, date === "2027-01-11" ? "plafonne" : "interdit", date);
}
assert.equal(classify({ kind: "export", amount: "350", announced: false }, { requestDate: "2025-11-30", service: "standard" }).status, "plafonne");
assert.equal(classify({ kind: "export", amount: "350", announced: false }, { requestDate: "2025-12-01", service: "standard" }).status, "zerofr");
assert.equal(classify({ kind: "export", amount: "350", announced: false }, { requestDate: "2025-12-15", service: "standard" }).status, "zerofr");
assert.equal(classify({ kind: "export", amount: "350", announced: false }, { requestDate: "2027-01-11", service: "standard" }).status, "zerofr");
assert.equal(classify({ kind: "export", amount: "350", announced: false }, { requestDate: "2027-01-12", service: "standard" }).status, "interdit");
assert.equal(classify({ kind: "reversibilite", amount: "1500", announced: false }, { requestDate: "2026-12-15", service: "standard" }).status, "plafonne");
assert.ok(classify({ kind: "export", amount: "350", announced: false }, { requestDate: "2026-12-15", service: "standard" }).reason.includes("zéro euro"));

const avant = ok(PRESET_AVANT);
assert.equal(avant.totals.plafonne, 1500);
assert.equal(avant.keep, 2850);
assert.equal(avant.texts[0].includes("notamment un transfert en utilisation simultanée"), false);
assert.ok(avant.texts[0].includes("1 500,00 €"));
assert.equal(avant.rows[0]?.statusLabel, "Possible, limité aux coûts");

function exportCase(date: string) {
  return ok({
    ...PRESET_EXEMPLE1,
    requestDate: date,
    lines: [
      { kind: "export", amount: "350", announced: false },
      { kind: "", amount: "", announced: false },
      { kind: "", amount: "", announced: false },
      { kind: "", amount: "", announced: false },
      { kind: "", amount: "", announced: false },
    ],
  });
}
for (const date of ["2025-12-01", "2025-12-15", "2027-01-01", "2027-01-11"]) {
  const result = exportCase(date);
  assert.equal(result.rows[0]?.status, "zerofr", date);
  assert.equal(result.rows[0]?.statusLabel, "Plafonné à zéro euro en France", date);
  assert.equal(result.keep, 0, date);
  assert.equal(result.totals.zerofr, 350, date);
  assert.equal(result.totals.plafonne, 0, date);
  assert.ok(result.texts[0].includes("plafonné à zéro euro en France"), date);
  assert.equal(result.summary.includes("Reste facturable ou plafonné : 0,00 €"), true, date);
}
assert.equal(exportCase("2025-11-30").rows[0]?.status, "plafonne");
assert.equal(exportCase("2025-11-30").keep, 350);
assert.equal(exportCase("2027-01-12").rows[0]?.status, "interdit");
assert.equal(exportCase("2027-01-12").removed, 350);

const multi = ok(PRESET_MULTICLOUD);
assert.ok(multi.texts[0].includes("notamment un transfert en utilisation simultanée de deux services"));
assert.ok(multi.texts[0].includes("180,00 €"));
assert.equal(classify({ kind: "reversibilite", amount: "1200", announced: false }, { requestDate: "2027-02-01", service: "surmesure" }).status, "hors29");
assert.equal(classify({ kind: "reversibilite", amount: "1200", announced: false }, { requestDate: "2027-02-01", service: "essai" }).status, "horschamp");
assert.equal(classify({ kind: "destination", amount: "960", announced: false }, { requestDate: "2027-02-01", service: "essai" }).status, "autre");

const r1 = ok(PRESET_EXEMPLE1);
assert.equal(r1.removed, 1850);
assert.equal(r1.keep, 2250);
assert.equal(r1.all, 4100);
const r2 = ok(PRESET_EXEMPLE2);
assert.equal(r2.totals.autre, 4480);
assert.equal(formatCents(r2.totals.autre * 0.2), "896,00 €");
assert.equal(formatCents(r2.totals.autre * 1.2), "5 376,00 €");
assert.equal(ok(PRESET_AVANT).totals.plafonne, 1500);
assert.equal(ok(PRESET_SURMESURE).totals.hors29, 1200);
assert.equal(ok(PRESET_MULTICLOUD).totals.plafonne, 180);
assert.equal(ok(PRESET_PENALITE).timeline.warnings.length, 2);

assert.ok(compute({ ...PRESET_EXEMPLE1, requestDate: "" }).error);
assert.ok(compute({ ...PRESET_EXEMPLE1, noticeMonths: "1,5" }).error);
assert.ok(compute({ ...PRESET_EXEMPLE1, lines: [{ kind: "abonnement", amount: "-5", announced: false }, ...PRESET_EXEMPLE1.lines.slice(1)] as ToolInput["lines"] }).error);
assert.ok(compute({ ...PRESET_EXEMPLE1, lines: [{ kind: "abonnement", amount: "", announced: false }, ...PRESET_EXEMPLE1.lines.slice(1)] as ToolInput["lines"] }).error);
assert.equal(ok({ ...PRESET_EXEMPLE1, lines: [{ kind: "abonnement", amount: "0", announced: false }, ...PRESET_EXEMPLE1.lines.slice(1)] as ToolInput["lines"] }).rows[0]?.amount, 0);
assert.ok(compute(emptyTool()).error);

for (const input of [
  PRESET_EXEMPLE1,
  PRESET_EXEMPLE2,
  PRESET_AVANT,
  PRESET_SURMESURE,
  PRESET_MULTICLOUD,
  PRESET_PENALITE,
  cloneTool(preset("exemple1")),
  { ...PRESET_EXEMPLE1, requestDate: "2027-01-11" },
  { ...PRESET_EXEMPLE1, requestDate: "2027-01-12" },
  { ...PRESET_EXEMPLE1, requestDate: "2027-01-13" },
  { ...PRESET_EXEMPLE1, requestDate: "2027-01-31" },
  { ...PRESET_EXEMPLE1, service: "essai" },
]) {
  assertCoherent(input, input.requestDate + input.service);
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-frais-changement-fournisseur-cloud-2027/page.tsx"), "utf8");
const componentSrc = readFileSync(join(process.cwd(), "src/components/marketing/verificateur-frais-changement-fournisseur-cloud-2027.tsx"), "utf8");
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/verificateur-frais-changement-fournisseur-cloud-2027.ts"), "utf8");
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.equal(pageSrc.includes("new Date("), false);
assert.ok(componentSrc.includes("<CopyButton "));
assert.ok(componentSrc.includes("bg-rose-50"));
assert.ok(pageSrc.includes("Plan (PDF ou image)"));
assert.ok(pageSrc.includes("Compléter la demande"));
assert.ok(pageSrc.includes("Ces zones dédiées") || pageSrc.includes("ces zones dédiées"));
assert.ok(pageSrc.includes("Ce document récapitule votre demande. Il n'est pas contractuel."));
assertNoExclusiveStatuses(pageSrc, "page");
assertNoExclusiveStatuses(componentSrc, "component");
assertNoExclusiveStatuses(libSrc, "lib");
for (const href of [
  BLOG_PATH,
  "/secteurs/funnel-devis-logiciel-sur-mesure",
  "/secteurs/funnel-devis-agence-web-esn",
  "/blog/reconduction-tacite-preavis-resiliation-devis-b2b",
  "/outils/calculateur-preavis-reconduction-tacite",
  "/blog/sous-traitance-rgpd-article-28-dpa-devis-prestation-b2b",
  "/blog/forfait-regie-temps-passe-devis-b2b",
  "/blog/clause-limitation-responsabilite-devis-b2b",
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
  "src/lib/marketing/verificateur-frais-changement-fournisseur-cloud-2027.ts",
  "src/components/marketing/verificateur-frais-changement-fournisseur-cloud-2027.tsx",
  "src/app/(marketing)/outils/verificateur-frais-changement-fournisseur-cloud-2027/page.tsx",
  "src/lib/marketing/seo-pm-20261231.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
]) {
  const text = readFileSync(join(process.cwd(), rel), "utf8");
  assertNoDashes(text, rel);
  assertNoExclusiveStatuses(text, rel);
}
assertNoDashes(TOOL_TITLE, "title");
assertNoDashes(TOOL_TEXT, "text");
assertNoDashes(HUB_146, "hub");

console.log("seo pm 2026-12-31 tests ok");
