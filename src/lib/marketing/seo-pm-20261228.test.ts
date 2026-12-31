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
  BLOG_TOOL_TVA_IMPAYEE,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  CLAUSE_CONSTAT,
  CLAUSE_DELAI,
  CLAUSE_INFO,
  DEFAULTS,
  DESTRUCTION_OPTS,
  INEXECUTION_OPTS,
  MED_OPTS,
  RECEPTION_OPTS,
  SLUG,
  URGENCE_OPTS,
  buildView,
  checkConditions,
  computeRemplacement,
  formatEuro,
  formatPct,
  isConditionOk,
  isCostOk,
  isToolOk,
  type ConditionInput,
  type CostInput,
  type DestructionId,
  type InexecutionId,
  type MedId,
  type ReceptionId,
  type ToolInput,
  type UrgenceId,
} from "./verificateur-faculte-remplacement-article-1222";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "faculte-remplacement-article-1222-execution-frais-debiteur-devis-b2b";
const BLOG_PATH = "/blog/faculte-remplacement-article-1222-execution-frais-debiteur-devis-b2b";
const TOOL_PATH = "/outils/verificateur-faculte-remplacement-article-1222";
const PRIOR_TOOL = "/outils/calculateur-tva-recuperable-facture-impayee";
const DAY = "2026-12-28";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur de faculté de remplacement (article 1222 du code civil)";
const TOOL_TEXT =
  "Vérifiez les conditions de la faculté de remplacement (mise en demeure, délai et coût raisonnables, destruction sur autorisation du juge) et calculez au centime le surcoût : sommes engagées moins prix restant dû. Distingue l'absence totale d'exécution et l'exécution partielle.";
const HUB_140 = "Cent quarante-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_139 = "Cent trente-neuf outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

assert.equal(SLUG, "verificateur-faculte-remplacement-article-1222");
assert.equal(BLOG_TOOL_FACULTE_REMPLACEMENT, TOOL_PATH);
assert.equal(BLOG_TOOL_TVA_IMPAYEE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[6]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 23);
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
assert.equal(BLOG_TOOLS.at(-5)?.href, TOOL_PATH);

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
assert.ok(outilsHub.includes("verificateur-faculte-remplacement-article-1222"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur de faculté de remplacement (article 1222)"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-faculte-remplacement-article-1222"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-tva-recuperable-facture-impayee"'));
  assert.match(outilsHub.slice(start, start + 800), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 144);
assert.equal(BLOG_POSTS.length, 170);
assert.equal(outilsHubIntro(), HUB_140);
assert.equal(outilsHubIntro(144), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(139), HUB_139);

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

const blogRaw = readFileSync(join(blogDir, `${BLOG_SLUG}.md`), "utf8");
const blogBody = stripFrontmatter(blogRaw);
const title = blogRaw.match(/^title: "([\s\S]*?)"$/m)?.[1];
const description = blogRaw.match(/^description: "([\s\S]*?)"$/m)?.[1];
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title, title);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.description, description);
assert.equal(blogBody.split(/\s+/).filter(Boolean).length, 4567);
assert.equal(faqQuestionCount(blogBody), 10);
assert.deepEqual(faqFromMarkdown(blogBody), BLOG_FAQ[BLOG_SLUG]);
assertNoDashes(blogRaw, `${BLOG_SLUG} md`);
assertInternalLinks(blogBody, BLOG_SLUG);
const norm = blogBody.replace(/[\u00a0\u202f]/g, " ");
for (const needle of [
  "article 1222",
  "5 500,00",
  "5 550,00",
  "10 150,00",
  TOOL_PATH,
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Compléter la demande",
  "ces zones dédiées",
  "Commencée",
  "En attente",
  "absence totale d'exécution",
  "exécution partielle",
  "pas de gestion de litige",
  "pas d'envoi de mise en demeure",
  "pas de suivi de chantier",
  "pas de facturation",
  "Ce document récapitule votre demande. Il n'est pas contractuel.",
]) {
  assert.ok(norm.includes(needle), `${BLOG_SLUG} missing ${needle}`);
}
assert.equal(blogRaw.includes("Document indicatif, non contractuel."), false);
assert.doesNotMatch(blogBody, /Qualifié/);
const html = articleHtml(blogBody);
assert.ok((blogBody.match(/^[-*] /gm) ?? []).length >= 1, `${BLOG_SLUG} bullet lists`);
assert.ok((html.match(/<ul/g) ?? []).length >= 1, `${BLOG_SLUG} bullet lists html`);
assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("faculte-remplacement-article-1222")).length, 1);

const labels: string[] = QUOTE_STATUSES.map((status) => status.label);
assert.deepEqual(labels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);

const BASE_COND: ConditionInput = {
  inexecution: "totale",
  med: "oui",
  delaiMed: 10,
  jours: 15,
  urgence: "non",
  destruction: "non",
  reception: "non",
};
const BASE_COST: CostInput = { prix: 10000, paye: 3000, tiers: 12500, frais: 0, inexecution: "totale" };
const BASE: ToolInput = { ...BASE_COND, ...BASE_COST };

const r1 = computeRemplacement(BASE_COST);
assert.equal(isCostOk(r1), true);
if (isCostOk(r1)) {
  assert.equal(r1.engage, 12500);
  assert.equal(r1.reste, 7000);
  assert.equal(r1.surcout, 5500);
  assert.equal(r1.ratio, 125);
  assert.equal(r1.coutNiveau, "ok");
  assert.ok(r1.verdict.includes("5 500,00 €"));
  assert.ok(r1.verdict.includes("absence totale"));
  assert.equal(r1.kpiResteLabel.includes("absence totale"), true);
}
assert.equal(5500, 3000 + 12500 - 10000);

const r2 = computeRemplacement({ prix: 4000, paye: 4000, tiers: 5200, frais: 350, inexecution: "partielle" });
assert.equal(isCostOk(r2) && r2.engage, 5550);
assert.equal(isCostOk(r2) && r2.reste, 0);
assert.equal(isCostOk(r2) && r2.surcout, 5550);
assert.equal(isCostOk(r2) && r2.ratio, 130);
if (isCostOk(r2)) {
  assert.ok(r2.verdict.includes("exécution partielle"));
  assert.equal(r2.kpiResteLabel.includes("partie reprise"), true);
}
const v2 = computeRemplacement({ prix: 4000, paye: 4000, tiers: 9800, frais: 350, inexecution: "partielle" });
assert.equal(isCostOk(v2) && v2.engage, 10150);
assert.equal(isCostOk(v2) && v2.surcout, 10150);
assert.equal(isCostOk(v2) && v2.ratio, 245);
assert.equal(isCostOk(v2) && v2.coutNiveau, "warn");
if (isCostOk(v2)) assert.ok(v2.verdict.includes("deux fois"));

const cheaper = computeRemplacement({ prix: 10000, paye: 0, tiers: 8000, frais: 0, inexecution: "totale" });
assert.equal(isCostOk(cheaper) && cheaper.surcout, -2000);
if (isCostOk(cheaper)) {
  assert.ok(cheaper.verdict.startsWith("Pas de surco"));
  assert.equal(cheaper.kpiSurcoutLabel.includes("pas de surcoût"), true);
}
{
  const ratioOk = computeRemplacement({ prix: 1000, paye: 1000, tiers: 2000, frais: 0 });
  assert.equal(isCostOk(ratioOk) && ratioOk.coutNiveau, "ok");
  const ratioWarn = computeRemplacement({ prix: 1000, paye: 1000, tiers: 2001, frais: 0 });
  assert.equal(isCostOk(ratioWarn) && ratioWarn.coutNiveau, "warn");
}

assert.ok(computeRemplacement({ prix: 0, paye: 0, tiers: 100, frais: 0 }).error);
assert.ok(computeRemplacement({ prix: 100, paye: 150, tiers: 100, frais: 0 }).error);
assert.ok(computeRemplacement({ prix: 100, paye: 0, tiers: -5, frais: 0 }).error);
assert.ok(computeRemplacement({ prix: "abc", paye: 0, tiers: 100, frais: 0 }).error);
assert.ok(computeRemplacement({ prix: -1, paye: 0, tiers: 10, frais: 0 }).error);
assert.ok(computeRemplacement({ prix: 100, paye: -1, tiers: 10, frais: 0 }).error);
assert.ok(computeRemplacement({ prix: 100, paye: 0, tiers: 10, frais: -1 }).error);

const zeroPay = computeRemplacement({ prix: 10000, paye: 0, tiers: 0, frais: 0, inexecution: "totale" });
assert.equal(isCostOk(zeroPay) && zeroPay.engage, 0);
assert.equal(isCostOk(zeroPay) && zeroPay.reste, 10000);
assert.equal(isCostOk(zeroPay) && zeroPay.surcout, -10000);

assert.equal(formatEuro(12500), "12 500,00 €");
assert.equal(formatEuro(-2000), "-2 000,00 €");
assert.equal(formatEuro(-2000).includes("- "), false);
assert.equal(formatEuro(0), "0,00 €");
assert.equal(formatPct(125), "125 %");
assert.equal(formatPct(5.5), "5,5 %");
assert.equal(formatPct(0), "0 %");

{
  const baseOk = checkConditions(BASE_COND);
  assert.equal(isConditionOk(baseOk) && baseOk.niveau, "ok");
  const noMed = checkConditions({ ...BASE_COND, med: "non" });
  assert.equal(isConditionOk(noMed) && noMed.niveau, "neg");
  const clientBlock = checkConditions({ ...BASE_COND, inexecution: "client" });
  assert.equal(isConditionOk(clientBlock) && clientBlock.niveau, "neg");
  const early = checkConditions({ ...BASE_COND, jours: 3 });
  assert.equal(isConditionOk(early) && early.niveau, "neg");
  const destroy = checkConditions({ ...BASE_COND, destruction: "sans" });
  assert.equal(isConditionOk(destroy) && destroy.niveau, "neg");
  const urgent = checkConditions({ ...BASE_COND, jours: 3, urgence: "oui" });
  assert.equal(isConditionOk(urgent) && urgent.niveau, "warn");
  const fm = checkConditions({ ...BASE_COND, inexecution: "forcemajeure" });
  assert.equal(isConditionOk(fm) && fm.niveau, "warn");
  const rec = checkConditions({ ...BASE_COND, reception: "oui" });
  assert.equal(isConditionOk(rec) && rec.niveau, "warn");
}
{
  const d = checkConditions({ ...BASE_COND, destruction: "autorisee", reception: "oui" });
  assert.equal(isConditionOk(d) && d.niveau, "warn");
  if (isConditionOk(d)) assert.ok(d.points.some((p) => p.includes("1792-6")));
}
{
  const sameDay = checkConditions({ ...BASE_COND, jours: 10 });
  assert.equal(isConditionOk(sameDay) && sameDay.niveau, "ok");
}
assert.ok(checkConditions({ ...BASE_COND, delaiMed: -1 }).error);
assert.ok(checkConditions({ ...BASE_COND, jours: -2 }).error);
{
  const tot = checkConditions({ ...BASE_COND, inexecution: "totale" });
  const part = checkConditions({ ...BASE_COND, inexecution: "partielle" });
  assert.equal(isConditionOk(tot) && tot.points.some((p) => p.includes("Absence totale")), true);
  assert.equal(isConditionOk(part) && part.points.some((p) => p.includes("Exécution partielle")), true);
  if (isConditionOk(tot)) assert.ok(tot.verdict.includes("absence totale"));
  if (isConditionOk(part)) assert.ok(part.verdict.includes("exécution partielle"));
}

function cents(n: number) {
  return Math.round(n * 100);
}

function assertViewCoherent(input: ToolInput, label: string) {
  const view = buildView(input);
  if (!isToolOk(view)) {
    assert.ok(view.error.length > 0, label);
    assertNoDashes(view.error, label);
    return;
  }
  const texts = [
    view.verdict,
    view.conditions.verdict,
    view.cost.verdict,
    view.clauseNote,
    ...view.conditions.points,
    ...view.clauses.map((clause) => clause.text),
    formatEuro(view.cost.engage),
    formatEuro(view.cost.reste),
    formatEuro(view.cost.surcout),
    formatPct(view.cost.ratio),
    view.cost.kpiResteLabel,
    view.cost.kpiSurcoutLabel,
  ];
  for (const text of texts) {
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
    assert.equal(/(^|[\s:])-\s+\d/.test(text), false, label + " spaced minus " + text);
  }
  assert.equal(cents(view.cost.engage), cents(Number(input.tiers) + Number(input.frais ?? 0)), label + " engage");
  assert.equal(cents(view.cost.reste), cents(Number(input.prix) - Number(input.paye)), label + " reste");
  assert.equal(cents(view.cost.surcout), cents(view.cost.engage - view.cost.reste), label + " surcout");
  assert.equal(view.clauses.length, 3, label);
  assert.equal(view.clauses[0]?.text, CLAUSE_DELAI, label);
  assert.equal(view.clauses[1]?.text, CLAUSE_INFO, label);
  assert.equal(view.clauses[2]?.text, CLAUSE_CONSTAT, label);

  if (input.inexecution === "totale") {
    assert.ok(view.conditions.points.some((p) => p.includes("Absence totale")), label);
    assert.ok(view.cost.kpiResteLabel.includes("absence totale"), label);
    assert.equal(view.cost.kpiResteLabel.includes("exécution partielle"), false, label);
  }
  if (input.inexecution === "partielle") {
    assert.ok(view.conditions.points.some((p) => p.includes("Exécution partielle")), label);
    assert.ok(view.cost.kpiResteLabel.includes("partie reprise"), label);
    assert.equal(view.cost.kpiResteLabel.includes("absence totale"), false, label);
  }

  if (view.conditions.niveau === "neg") {
    assert.equal(view.niveau, "neg", label);
    assert.equal(view.cost.coutNiveau, "neg", label);
    assert.ok(view.cost.verdict.includes("contestable"), label);
    assert.equal(view.cost.verdict.includes("peut chercher à vous faire supporter"), false, label);
    assert.ok(view.clauseNote.includes("condition manque"), label);
    assert.equal(view.verdict.includes("Conditions de forme réunies"), false, label);
  } else {
    assert.equal(view.clauseNote.includes("condition manque"), false, label);
  }

  if (view.conditions.niveau === "ok" && view.cost.surcout > 0 && Number(input.tiers) / Number(input.prix) <= 2) {
    assert.equal(view.niveau, "ok", label);
    assert.ok(view.conditions.verdict.includes("Conditions de forme réunies"), label);
  }

  if (view.cost.surcout <= 0) {
    assert.ok(view.cost.verdict.includes("Pas de surcoût") || view.cost.verdict.includes("pas de surcoût"), label);
    if (view.conditions.niveau !== "neg") {
      assert.ok(view.verdict.includes("Pas de surcoût"), label);
    }
  }

  if (input.reception === "oui" && view.conditions.niveau !== "neg") {
    assert.equal(view.conditions.niveau, "warn", label);
    assert.ok(view.conditions.points.some((p) => p.includes("1792-6")), label);
    assert.equal(view.conditions.verdict.includes("Conditions de forme réunies"), false, label);
  }

  if (input.med === "oui" && Number(input.jours) < Number(input.delaiMed) && input.urgence !== "oui") {
    assert.equal(view.conditions.niveau, "neg", label);
  }
  if (input.destruction === "sans") assert.equal(view.conditions.niveau, "neg", label);
  if (input.inexecution === "client") assert.equal(view.conditions.niveau, "neg", label);
  if (input.med === "non") assert.equal(view.conditions.niveau, "neg", label);
}

const inexecutions = Object.keys(INEXECUTION_OPTS) as InexecutionId[];
const meds = Object.keys(MED_OPTS) as MedId[];
const urgences = Object.keys(URGENCE_OPTS) as UrgenceId[];
const destructions = Object.keys(DESTRUCTION_OPTS) as DestructionId[];
const receptions = Object.keys(RECEPTION_OPTS) as ReceptionId[];
const delays = [
  { delaiMed: 10, jours: 15 },
  { delaiMed: 10, jours: 3 },
  { delaiMed: 10, jours: 10 },
  { delaiMed: 0, jours: 0 },
  { delaiMed: 8, jours: 0 },
];
const amounts = [
  { prix: 10000, paye: 3000, tiers: 12500, frais: 0 },
  { prix: 4000, paye: 4000, tiers: 5200, frais: 350 },
  { prix: 4000, paye: 4000, tiers: 9800, frais: 350 },
  { prix: 10000, paye: 0, tiers: 8000, frais: 0 },
  { prix: 10000, paye: 0, tiers: 0, frais: 0 },
  { prix: 1000, paye: 1000, tiers: 2000, frais: 0 },
  { prix: 1000, paye: 1000, tiers: 2001, frais: 0 },
  { prix: 0, paye: 0, tiers: 100, frais: 0 },
  { prix: 100, paye: 150, tiers: 100, frais: 0 },
  { prix: 100, paye: -1, tiers: 10, frais: 0 },
  { prix: -5, paye: 0, tiers: 10, frais: 0 },
];

let combos = 0;
for (const inexecution of inexecutions) {
  for (const med of meds) {
    for (const urgence of urgences) {
      for (const destruction of destructions) {
        for (const reception of receptions) {
          for (const delay of delays) {
            for (const amount of amounts) {
              combos += 1;
              assertViewCoherent(
                {
                  inexecution,
                  med,
                  delaiMed: delay.delaiMed,
                  jours: delay.jours,
                  urgence,
                  destruction,
                  reception,
                  ...amount,
                },
                [inexecution, med, urgence, destruction, reception, delay.delaiMed, delay.jours, amount.prix, amount.tiers].join("/"),
              );
            }
          }
        }
      }
    }
  }
}
assert.ok(combos > 1000, `combos ${combos}`);

assert.equal(isToolOk(buildView(DEFAULTS)), true);
{
  const view = buildView(BASE);
  assert.equal(isToolOk(view) && view.cost.surcout, 5500);
  assert.equal(isToolOk(view) && view.niveau, "ok");
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-faculte-remplacement-article-1222/page.tsx"), "utf8");
const componentSrc = readFileSync(join(process.cwd(), "src/components/marketing/verificateur-faculte-remplacement-article-1222.tsx"), "utf8");
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/verificateur-faculte-remplacement-article-1222.ts"), "utf8");
assert.ok(pageSrc.includes(TOOL_TITLE) || pageSrc.includes("Vérificateur de faculté de remplacement"));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.equal(pageSrc.includes("new Date("), false);
assert.ok(componentSrc.includes("<CopyButton "));
assert.ok(pageSrc.includes("ces zones dédiées"));
assert.ok(pageSrc.includes("ne gère ni litige"));
assert.ok(libSrc.includes("Absence totale"));
assert.ok(libSrc.includes("Exécution partielle"));
assert.ok(componentSrc.includes("INEXECUTION_OPTS"));
for (const href of [
  BLOG_PATH,
  "/blog/reduction-prix-execution-imparfaite-article-1223-devis-b2b",
  "/outils/calculateur-reduction-prix-execution-imparfaite",
  "/blog/exception-inexecution-devis-b2b",
  "/outils/verificateur-exception-inexecution",
  "/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b",
  "/outils/verificateur-reclamation-livraison-non-conforme",
  "/blog/clause-resolutoire-devis-b2b",
  "/blog/delai-livraison-penalites-retard-execution-devis-b2b",
  "/outils/calculateur-penalites-retard-livraison",
  "/blog/reception-travaux-proces-verbal-reserves-devis-b2b",
  "/blog/clause-limitation-responsabilite-devis-b2b",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils")) {
    assert.ok(paths.includes(href), href);
  }
}
for (const rel of [
  "src/lib/marketing/verificateur-faculte-remplacement-article-1222.ts",
  "src/components/marketing/verificateur-faculte-remplacement-article-1222.tsx",
  "src/app/(marketing)/outils/verificateur-faculte-remplacement-article-1222/page.tsx",
  "src/lib/marketing/seo-pm-20261228.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
]) {
  assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
}
assertNoDashes(libSrc, "lib");
assertNoDashes(TOOL_TITLE, "title");
assertNoDashes(TOOL_TEXT, "text");
assertNoDashes(HUB_140, "hub");
assert.match(readFileSync(join(process.cwd(), "src/lib/pdf/quote-pdf.tsx"), "utf8"), /Il n&apos;est pas contractuel/);

console.log("seo pm 2026-12-28 tests ok");
