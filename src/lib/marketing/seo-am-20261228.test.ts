import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_FORMATION_OPCO,
  BLOG_TOOL_TVA_IMPAYEE,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  DEFAULTS_ACOMPTE,
  DEFAULTS_UNPAID,
  SLUG,
  buildAcompteView,
  buildUnpaidView,
  computeAcompte,
  computeUnpaid,
  formatEuro,
  formatPct,
  isAcompteOk,
  isUnpaidOk,
  splitTtc,
  type AcompteInput,
  type BaseMontant,
  type EvenementId,
  type NatureId,
  type UnpaidInput,
} from "./calculateur-tva-recuperable-facture-impayee";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_IMPAYE = "tva-facture-impayee-creance-irrecouvrable-recuperation-devis-b2b";
const BLOG_ACOMPTE = "tva-acompte-exigibilite-livraison-biens-prestation-services-devis-b2b";
const BLOG_IMPAYE_PATH = "/blog/tva-facture-impayee-creance-irrecouvrable-recuperation-devis-b2b";
const BLOG_ACOMPTE_PATH = "/blog/tva-acompte-exigibilite-livraison-biens-prestation-services-devis-b2b";
const TOOL_PATH = "/outils/calculateur-tva-recuperable-facture-impayee";
const PRIOR_TOOL = "/outils/verificateur-devis-formation-opco-tva";
const DAY = "2026-12-28";
const DAY_PATHS = [BLOG_IMPAYE_PATH, BLOG_ACOMPTE_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur de TVA récupérable sur facture impayée et de TVA sur acompte";
const TOOL_TEXT =
  "Calculez au centime la TVA récupérable sur une facture B2B impayée (biens, services sur encaissements ou débits, liquidation, redressement, accord amiable) et la TVA due sur un acompte et le solde, avec mention de duplicata. Outil d'aide, pas un avis fiscal.";
const HUB_139 = "Cent quarante-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_138 = "Cent trente-huit outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

assert.equal(SLUG, "calculateur-tva-recuperable-facture-impayee");
assert.equal(BLOG_TOOL_TVA_IMPAYEE, TOOL_PATH);
assert.equal(BLOG_TOOL_FORMATION_OPCO, PRIOR_TOOL);
assert.equal(BLOG_POSTS[7]?.slug, BLOG_IMPAYE);
assert.equal(BLOG_POSTS[8]?.slug, BLOG_ACOMPTE);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.tags, ["catalogue", "funnel"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_ACOMPTE)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ACOMPTE)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ACOMPTE)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.readingMinutes, 20);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ACOMPTE)?.readingMinutes, 16);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ACOMPTE)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ACOMPTE)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.path, BLOG_IMPAYE_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ACOMPTE)?.path, BLOG_ACOMPTE_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_ACOMPTE)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_IMPAYE]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_ACOMPTE]?.length, 10);
assert.ok(BLOG_TOOLS.some((item) => item.href === TOOL_PATH));
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.title, TOOL_TITLE);
assert.deepEqual(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.text, TOOL_TEXT);
assert.ok(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_TOOLS.findIndex((item) => item.href === TOOL_PATH) > BLOG_TOOLS.findIndex((item) => item.href === PRIOR_TOOL));
assert.equal(BLOG_TOOLS.at(-6)?.href, TOOL_PATH);

const paths = MARKETING_ROUTES.map((route) => route.path);
for (const path of DAY_PATHS) assert.ok(paths.includes(path), path);
for (const path of DAY_PATHS) {
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.lastModified, DAY);
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.changeFrequency, "monthly");
}
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_IMPAYE_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_ACOMPTE_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_IMPAYE_PATH) > paths.indexOf(PRIOR_TOOL));
assert.ok(paths.indexOf(BLOG_ACOMPTE_PATH) > paths.indexOf(BLOG_IMPAYE_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_ACOMPTE_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const unpaidTitle = BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.title ?? "";
const acompteTitle = BLOG_POSTS.find((post) => post.slug === BLOG_ACOMPTE)?.title ?? "";
assert.ok(llms.includes(`${unpaidTitle} : https://www.quotebuilder.co${BLOG_IMPAYE_PATH}`));
assert.ok(llms.includes(`${acompteTitle} : https://www.quotebuilder.co${BLOG_ACOMPTE_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_IMPAYE_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_TOOL}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_ACOMPTE_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_IMPAYE_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_ACOMPTE_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-tva-recuperable-facture-impayee"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur de TVA récupérable sur facture impayée et de TVA sur acompte"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-tva-recuperable-facture-impayee"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-devis-formation-opco-tva"'));
  assert.match(outilsHub.slice(start, start + 800), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 144);
assert.equal(BLOG_POSTS.length, 170);
assert.equal(outilsHubIntro(), HUB_139);
assert.equal(outilsHubIntro(144), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(138), HUB_138);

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
  BLOG_IMPAYE,
  [
    "article 272",
    "BOI-TVA-DED-40-10-20-20170405",
    "05/04/2017",
    "1 680,00",
    "168,00",
    "0,00",
    "700,00",
    TOOL_PATH,
    BLOG_ACOMPTE_PATH,
    "/signup?plan=free",
    "/c/demo/rayonnage",
    "Plan (PDF ou image)",
    "Compléter la demande",
    "ces zones dédiées",
    "Commencée",
    "En attente",
    "pas de facturation",
    "Ce document récapitule votre demande. Il n'est pas contractuel.",
  ],
  4115,
);
assertBlog(
  BLOG_ACOMPTE,
  [
    "article 269",
    "8 640,00",
    "1 440,00",
    "20 160,00",
    "3 360,00",
    TOOL_PATH,
    BLOG_IMPAYE_PATH,
    "/signup?plan=free",
    "/c/demo/rayonnage",
    "Plan (PDF ou image)",
    "Compléter la demande",
    "ces zones dédiées",
    "Commencée",
    "En attente",
    "pas de facture d'acompte",
    "Ce document récapitule votre demande. Il n'est pas contractuel.",
  ],
  3281,
);
assert.equal(readFileSync(join(blogDir, `${BLOG_IMPAYE}.md`), "utf8").includes("06/01/2016"), false);
assert.equal(readFileSync(join(blogDir, `${BLOG_IMPAYE}.md`), "utf8").includes("6 janvier 2016"), false);
assert.equal(existsSync(join(blogDir, `${BLOG_IMPAYE}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_ACOMPTE}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("tva-facture-impayee-creance-irrecouvrable")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("tva-acompte-exigibilite-livraison-biens")).length, 1);

const labels: string[] = QUOTE_STATUSES.map((status) => status.label);
assert.deepEqual(labels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);

const EX1 = {
  ht: 12000,
  taux: 20,
  encaisseTtc: 4320,
  nature: "biens" as const,
  evenement: "liquidation" as const,
};
const r1 = computeUnpaid(EX1);
assert.equal(isUnpaidOk(r1), true);
if (isUnpaidOk(r1)) {
  assert.equal(r1.ttc, 14400);
  assert.equal(r1.tvaTotal, 2400);
  assert.equal(r1.resteTtc, 10080);
  assert.equal(r1.resteHt, 8400);
  assert.equal(r1.resteTva, 1680);
  assert.equal(r1.recuperable, 1680);
  assert.ok(r1.mention.includes("8 400,00 euros (prix net)"));
  assert.ok(r1.mention.includes("1 680,00 euros (TVA correspondante)"));
  assert.ok(r1.verdict.includes("liquidation"));
}

const d = splitTtc(1008, 20);
assert.equal(d.tva, 168);
assert.equal(d.ht, 840);
const r1d = computeUnpaid({ ...EX1, dividendeTtc: 1008 });
assert.equal(isUnpaidOk(r1d), true);
if (isUnpaidOk(r1d)) {
  assert.equal(r1d.recuperable, 1680);
  assert.equal(r1d.tvaAReverser, 168);
  assert.ok(r1d.verdict.includes("reverser"));
  assert.ok(r1d.alertes.some((item) => item.includes("168,00 €")));
}

const r2 = computeUnpaid({ ht: 5000, taux: 20, encaisseTtc: 1800, nature: "services-encaissements", evenement: "liquidation" });
assert.equal(isUnpaidOk(r2), true);
if (isUnpaidOk(r2)) {
  assert.equal(r2.resteTtc, 4200);
  assert.equal(r2.resteHt, 3500);
  assert.equal(r2.resteTva, 700);
  assert.equal(r2.recuperable, 0);
  assert.ok(r2.verdict.includes("Rien à récupérer"));
  assert.equal(r2.mention.includes("qui ne peut faire l'objet d'une déduction"), false);
}
const r2d = computeUnpaid({ ht: 5000, taux: 20, encaisseTtc: 1800, nature: "services-debits", evenement: "liquidation" });
assert.equal(isUnpaidOk(r2d) && r2d.recuperable, 700);

for (const evenement of ["retard", "redressement"] as const) {
  const blocked = computeUnpaid({ ...EX1, evenement });
  assert.equal(isUnpaidOk(blocked) && blocked.recuperable, 0);
  if (isUnpaidOk(blocked)) {
    assert.equal(blocked.mention.includes("qui ne peut faire l'objet d'une déduction"), false);
    assert.ok(blocked.verdict.includes("Pas encore"));
  }
}
const amiable = computeUnpaid({ ...EX1, evenement: "amiable" });
assert.equal(isUnpaidOk(amiable) && amiable.recuperable, 1680);

const a1 = computeAcompte({ ht: 24000, taux: 20, pct: 30, nature: "biens" });
assert.equal(isAcompteOk(a1), true);
if (isAcompteOk(a1)) {
  assert.equal(a1.ttc, 28800);
  assert.equal(a1.acompteTtc, 8640);
  assert.equal(a1.acompteHt, 7200);
  assert.equal(a1.acompteTva, 1440);
  assert.equal(a1.soldeTtc, 20160);
  assert.equal(a1.soldeHt, 16800);
  assert.equal(a1.soldeTva, 3360);
  assert.ok(a1.soldeQuand.includes("livraison"));
}
assert.ok(isAcompteOk(computeAcompte({ ht: 24000, taux: 20, pct: 30, nature: "services-encaissements" })) && computeAcompte({ ht: 24000, taux: 20, pct: 30, nature: "services-encaissements" }).error === null);
{
  const enc = computeAcompte({ ht: 24000, taux: 20, pct: 30, nature: "services-encaissements" });
  assert.equal(isAcompteOk(enc) && enc.soldeQuand.includes("encaissement"), true);
  const deb = computeAcompte({ ht: 24000, taux: 20, pct: 30, nature: "services-debits" });
  assert.equal(isAcompteOk(deb) && deb.soldeQuand.includes("facturation"), true);
}

assert.ok(computeUnpaid({ ht: 0, taux: 20, encaisseTtc: 0, nature: "biens", evenement: "liquidation" }).error);
assert.ok(computeUnpaid({ ht: 100, taux: 20, encaisseTtc: 500, nature: "biens", evenement: "liquidation" }).error);
assert.ok(computeAcompte({ ht: 100, taux: 20, pct: 150, nature: "biens" }).error);
assert.equal(formatEuro(10080), "10 080,00 €");
assert.equal(formatEuro(-35.5), "-35,50 €");
assert.equal(formatEuro(-35.5).includes("- "), false);
assert.equal(formatPct(20), "20 %");
assert.equal(formatPct(5.5), "5,5 %");
assert.equal(formatPct(0), "0 %");
assert.equal(formatEuro(0), "0,00 €");

const paidZero = computeUnpaid({ ht: 12000, taux: 20, encaisse: 0, nature: "biens", evenement: "liquidation" });
assert.equal(isUnpaidOk(paidZero) && paidZero.resteTtc, 14400);
assert.equal(isUnpaidOk(paidZero) && paidZero.recuperable, 2400);
const acompte0 = computeAcompte({ ht: 24000, taux: 20, pct: 0, nature: "biens" });
assert.equal(isAcompteOk(acompte0) && acompte0.acompteTtc, 0);
assert.equal(isAcompteOk(acompte0) && acompte0.soldeTtc, 28800);
const acompte100 = computeAcompte({ ht: 24000, taux: 20, pct: 100, nature: "biens" });
assert.equal(isAcompteOk(acompte100) && acompte100.soldeTtc, 0);
assert.equal(isAcompteOk(acompte100) && acompte100.acompteTva, 4800);
assert.equal(isAcompteOk(acompte100) && acompte100.soldeQuand.includes("Aucun solde"), true);
const acompteHt = computeAcompte({ ht: 24000, taux: 20, pct: 30, base: "ht", nature: "biens" });
assert.equal(isAcompteOk(acompteHt) && acompteHt.acompteHt, 7200);
assert.equal(isAcompteOk(acompteHt) && acompteHt.acompteTtc, 8640);
const encHt = computeUnpaid({ ht: 12000, taux: 20, encaisse: 3600, encaisseBase: "ht", nature: "biens", evenement: "liquidation" });
assert.equal(isUnpaidOk(encHt) && encHt.encaisseTtc, 4320);
assert.equal(isUnpaidOk(encHt) && encHt.recuperable, 1680);

function cents(n: number) {
  return Math.round(n * 100);
}

function assertUnpaidCoherent(input: UnpaidInput, label: string) {
  const view = buildUnpaidView(input);
  if (!isUnpaidOk(view)) {
    assert.ok(view.error.length > 0, label);
    assertNoDashes(view.error, label);
    return;
  }
  const texts = [view.verdict, view.mention, ...view.alertes, formatEuro(view.recuperable), formatEuro(view.resteTtc), formatEuro(view.tvaAReverser)];
  for (const text of texts) {
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
    assert.equal(/(^|[\s:])-\s+\d/.test(text), false, label + " spaced minus " + text);
  }
  assert.equal(cents(view.resteHt + view.resteTva), cents(view.resteTtc), label + " reste split");
  assert.equal(cents(view.encaisseTtc + view.resteTtc), cents(view.ttc), label + " ttc split");
  const ouvert = input.evenement === "liquidation" || input.evenement === "irrecouvrable" || input.evenement === "amiable";
  if (input.nature === "services-encaissements") {
    assert.equal(view.recuperable, 0, label + " encaissements");
    assert.equal(view.tvaReverseeImpayee, 0, label);
    if (view.resteTtc > 0) {
      assert.ok(view.verdict.includes("Rien à récupérer"), label);
      assert.equal(view.mention.includes("qui ne peut faire l'objet d'une déduction"), false, label);
    }
  } else if (view.resteTtc === 0) {
    assert.equal(view.recuperable, 0, label);
    assert.ok(view.verdict.includes("soldée"), label);
    assert.ok(view.mention.includes("soldée"), label);
  } else if (ouvert) {
    assert.equal(view.recuperable, view.resteTva, label + " recup");
    assert.ok(view.mention.includes("qui ne peut faire l'objet d'une déduction"), label);
    assert.ok(view.mention.includes(formatEuro(view.resteHt).replace(" €", " euros")) || view.mention.includes(view.resteHt.toFixed(2).replace(".", ",")), label);
    assert.equal(view.verdict.includes("Pas encore"), false, label);
    assert.equal(view.verdict.includes("Rien à récupérer"), false, label);
  } else {
    assert.equal(view.recuperable, 0, label);
    assert.ok(view.verdict.includes("Pas encore"), label);
    assert.equal(view.mention.includes("qui ne peut faire l'objet d'une déduction"), false, label);
  }
  if (view.tvaAReverser > 0) {
    assert.ok(view.recuperable > 0, label);
    assert.ok(view.verdict.includes("reverser"), label);
    assert.ok(view.alertes.some((item) => item.includes("reverser") || item.includes("Dividende")), label);
  }
  if (view.recuperable > 0) assert.equal(view.alertTone, "ok", label);
}

function assertAcompteCoherent(input: AcompteInput, label: string) {
  const view = buildAcompteView(input);
  if (!isAcompteOk(view)) {
    assert.ok(view.error.length > 0, label);
    assertNoDashes(view.error, label);
    return;
  }
  const texts = [view.verdict, view.soldeQuand, ...view.alertes, formatEuro(view.acompteTtc), formatEuro(view.soldeTva), formatPct(view.pct)];
  for (const text of texts) {
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
  }
  assert.equal(cents(view.acompteHt + view.acompteTva), cents(view.acompteTtc), label + " acompte");
  assert.equal(cents(view.soldeHt + view.soldeTva), cents(view.soldeTtc), label + " solde");
  assert.equal(cents(view.acompteTtc + view.soldeTtc), cents(view.ttc), label + " total");
  assert.equal(cents(view.acompteTva + view.soldeTva), cents(view.tvaTotal), label + " tva");
  if (view.soldeTtc === 0) {
    assert.ok(view.soldeQuand.includes("Aucun solde"), label);
    assert.equal(view.soldeQuand.includes("livraison") || view.soldeQuand.includes("encaissement") || view.soldeQuand.includes("facturation"), false, label);
  } else {
    if (input.nature === "biens") assert.ok(view.soldeQuand.includes("livraison"), label);
    if (input.nature === "services-encaissements") assert.ok(view.soldeQuand.includes("encaissement"), label);
    if (input.nature === "services-debits") assert.ok(view.soldeQuand.includes("facturation"), label);
  }
  assert.ok(view.verdict.includes(formatEuro(view.soldeTva)) || view.pct === 100, label + " verdict solde");
  if (view.pct === 0) assert.equal(view.acompteTtc, 0, label);
  if (view.pct === 100) assert.equal(view.soldeTtc, 0, label);
}

const natures: NatureId[] = ["biens", "services-encaissements", "services-debits"];
const events: EvenementId[] = ["liquidation", "irrecouvrable", "amiable", "redressement", "retard"];
const bases: BaseMontant[] = ["ttc", "ht"];
const unpaidNumbers = [
  { ht: 12000, encaisse: 4320, dividendeTtc: 0 },
  { ht: 12000, encaisse: 4320, dividendeTtc: 1008 },
  { ht: 5000, encaisse: 1800, dividendeTtc: 0 },
  { ht: 5000, encaisse: 0, dividendeTtc: 0 },
  { ht: 1000, encaisse: 1200, dividendeTtc: 0 },
  { ht: 0, encaisse: 0, dividendeTtc: 0 },
  { ht: 8000, encaisse: 8000, encaisseBase: "ht" as const, dividendeTtc: 0 },
];
for (const nature of natures) {
  for (const evenement of events) {
    for (const numbers of unpaidNumbers) {
      for (const encaisseBase of bases) {
        assertUnpaidCoherent(
          {
            ht: numbers.ht,
            taux: 20,
            encaisse: numbers.encaisse,
            encaisseBase: numbers.encaisseBase ?? encaisseBase,
            nature,
            evenement,
            dividendeTtc: numbers.dividendeTtc,
          },
          [nature, evenement, numbers.ht, numbers.encaisse, numbers.dividendeTtc, encaisseBase].join("/"),
        );
      }
    }
  }
}

const pcts = [0, 30, 100, 150];
for (const nature of natures) {
  for (const base of bases) {
    for (const pct of pcts) {
      for (const ht of [24000, 0, 1000]) {
        assertAcompteCoherent({ ht, taux: 20, pct, base, nature }, [nature, base, pct, ht].join("/"));
      }
    }
  }
}

assert.equal(isUnpaidOk(buildUnpaidView(DEFAULTS_UNPAID)) && buildUnpaidView(DEFAULTS_UNPAID).error === null, true);
assert.equal(isAcompteOk(buildAcompteView(DEFAULTS_ACOMPTE)), true);

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-tva-recuperable-facture-impayee/page.tsx"), "utf8");
const componentSrc = readFileSync(join(process.cwd(), "src/components/marketing/calculateur-tva-recuperable-facture-impayee.tsx"), "utf8");
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-tva-recuperable-facture-impayee.ts"), "utf8");
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.equal(pageSrc.includes("new Date("), false);
assert.ok(componentSrc.includes("<CopyButton "));
assert.ok(pageSrc.includes("ces zones dédiées"));
assert.ok(pageSrc.includes("n'émet pas de facture d'acompte"));
for (const href of [
  BLOG_IMPAYE_PATH,
  BLOG_ACOMPTE_PATH,
  "/blog/client-procedure-collective-declaration-creance-devis-b2b",
  "/outils/calculateur-declaration-creance-procedure-collective",
  "/blog/prescription-facture-impayee-devis-b2b",
  "/outils/calculateur-prescription-facture-impayee",
  "/blog/acomptes-echeances-devis-b2b",
  "/outils/calculateur-acompte-devis",
  "/blog/tva-ht-ttc-devis-b2b-france",
  "/outils/calculateur-tva-devis-ht-ttc",
  "/blog/conditions-paiement-penalites-retard-devis-b2b",
  "/outils/calculateur-penalites-retard-paiement",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils")) {
    assert.ok(paths.includes(href), href);
  }
}
for (const rel of [
  "src/lib/marketing/calculateur-tva-recuperable-facture-impayee.ts",
  "src/components/marketing/calculateur-tva-recuperable-facture-impayee.tsx",
  "src/app/(marketing)/outils/calculateur-tva-recuperable-facture-impayee/page.tsx",
  "src/lib/marketing/seo-am-20261228.test.ts",
  `src/content/blog/${BLOG_IMPAYE}.md`,
  `src/content/blog/${BLOG_ACOMPTE}.md`,
]) {
  assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
}
assertNoDashes(libSrc, "lib");
assertNoDashes(TOOL_TITLE, "title");
assertNoDashes(TOOL_TEXT, "text");
assertNoDashes(HUB_139, "hub");

console.log("seo am 2026-12-28 tests ok");
