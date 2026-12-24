import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_INDEXATION_CARBURANT,
  BLOG_TOOL_PRO_FORMA,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  DEFAULTS,
  SLUG,
  TAUX_TVA_OPTS,
  compute,
  computeAnnualProjection,
  computeSingleTransport,
  fmtPlain,
  formatEuro,
  formatPct,
  generateClauses,
  isAnnualOk,
  isSingleOk,
} from "./calculateur-indexation-carburant-pied-facture-devis";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_FUEL = "indexation-carburant-pied-de-facture-transport-devis-b2b";
const BLOG_RETENTION = "droit-de-retention-fournisseur-materiel-client-impaye-devis-b2b";
const BLOG_FUEL_PATH = "/blog/indexation-carburant-pied-de-facture-transport-devis-b2b";
const BLOG_RETENTION_PATH = "/blog/droit-de-retention-fournisseur-materiel-client-impaye-devis-b2b";
const TOOL_PATH = "/outils/calculateur-indexation-carburant-pied-facture-devis";
const PRIOR_TOOL = "/outils/verificateur-facture-pro-forma-devis-b2b";
const DAY = "2026-12-24";
const DAY_PATHS = [BLOG_FUEL_PATH, BLOG_RETENTION_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur d'indexation carburant et pied de facture B2B";
const TOOL_TEXT =
  "Calculez au centime le pied de facture carburant d'une course ponctuelle ou d'un contrat annuel selon la formule CNR (Code des transports, articles L. 3222-1, L. 3222-2 et L. 1432-11), à la hausse comme à la baisse, avec TVA et 3 clauses prêtes à copier sur vos devis.";
const HUB_137 = "Cent trente-sept outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_136 = "Cent trente-six outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

assert.equal(SLUG, "calculateur-indexation-carburant-pied-facture-devis");
assert.equal(BLOG_TOOL_INDEXATION_CARBURANT, TOOL_PATH);
assert.equal(BLOG_TOOL_PRO_FORMA, PRIOR_TOOL);
assert.equal(BLOG_POSTS[0]?.slug, BLOG_FUEL);
assert.equal(BLOG_POSTS[1]?.slug, BLOG_RETENTION);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_FUEL)?.tags, ["catalogue", "funnel"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_RETENTION)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_FUEL)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RETENTION)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_FUEL)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RETENTION)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_FUEL)?.readingMinutes, 30);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RETENTION)?.readingMinutes, 25);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_FUEL)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RETENTION)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_FUEL)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RETENTION)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_FUEL)?.path, BLOG_FUEL_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RETENTION)?.path, BLOG_RETENTION_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_FUEL)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_RETENTION)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_FUEL]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_RETENTION]?.length, 10);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_FUEL_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_RETENTION_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_FUEL_PATH) > paths.indexOf(PRIOR_TOOL));
assert.ok(paths.indexOf(BLOG_RETENTION_PATH) > paths.indexOf(BLOG_FUEL_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_RETENTION_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const fuelTitle = BLOG_POSTS.find((post) => post.slug === BLOG_FUEL)?.title ?? "";
const retentionTitle = BLOG_POSTS.find((post) => post.slug === BLOG_RETENTION)?.title ?? "";
assert.ok(llms.includes(`${fuelTitle} : https://www.quotebuilder.co${BLOG_FUEL_PATH}`));
assert.ok(llms.includes(`${retentionTitle} : https://www.quotebuilder.co${BLOG_RETENTION_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_FUEL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_TOOL}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_RETENTION_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_FUEL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_RETENTION_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-indexation-carburant-pied-facture-devis"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur d'indexation carburant et pied de facture B2B"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-indexation-carburant-pied-facture-devis"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-facture-pro-forma-devis-b2b"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 137);
assert.equal(BLOG_POSTS.length, 160);
assert.equal(outilsHubIntro(), HUB_137);
assert.equal(outilsHubIntro(137), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(136), HUB_136);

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
  assert.doesNotMatch(blogBody, /Qualifié/);
  const html = articleHtml(blogBody);
  assert.ok((blogBody.match(/^[-*] /gm) ?? []).length >= 1, `${slug} bullet lists`);
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, `${slug} bullet lists html`);
}

assertBlog(BLOG_FUEL, [
  "L. 3222-1",
  "L. 3222-2",
  "L. 1432-11",
  "267",
  "55,50",
  "35,52",
  "1 200,00",
  "/outils/calculateur-indexation-carburant-pied-facture-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Compléter la demande",
]);
assertBlog(BLOG_RETENTION, [
  "2286",
  "1612",
  "1613",
  "1948",
  "L. 622-7",
  "L. 642-20-1",
  "5 376,00",
  "/blog/indexation-carburant-pied-de-facture-transport-devis-b2b",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Compléter la demande",
  "Notes internes et statut du dossier",
  "En cours",
  "En attente",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_FUEL}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_RETENTION}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("indexation-carburant-pied-de-facture")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("droit-de-retention-fournisseur-materiel")).length, 1);
assert.equal(
  readFileSync(join(blogDir, `${BLOG_RETENTION}.md`), "utf8").includes("statut de paiement de l'acompte"),
  false,
);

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
  for (const needle of ["indexation_carburant", "pied_de_facture", "droit_de_retention", "calculateur_indexation_carburant"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-indexation-carburant-pied-facture-devis.ts",
  "src/components/marketing/calculateur-indexation-carburant-pied-facture-devis.tsx",
  "src/app/(marketing)/outils/calculateur-indexation-carburant-pied-facture-devis/page.tsx",
  "src/lib/marketing/seo-am-20261224.test.ts",
  `src/content/blog/${BLOG_FUEL}.md`,
  `src/content/blog/${BLOG_RETENTION}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_137, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_FUEL)?.title ?? "", "blog 1 title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_RETENTION)?.title ?? "", "blog 2 title");
for (const slug of [BLOG_FUEL, BLOG_RETENTION]) {
  for (const item of BLOG_FAQ[slug] ?? []) {
    assertNoDashes(item.q, item.q);
    assertNoDashes(item.a, item.q);
  }
}

const pageSrc = readFileSync(
  join(process.cwd(), "src/app/(marketing)/outils/calculateur-indexation-carburant-pied-facture-devis/page.tsx"),
  "utf8",
);
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-indexation-carburant-pied-facture-devis.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Calculateur d'indexation carburant et pied de facture B2B (formule CNR)"));
assert.ok(pageSrc.includes("Calculez au centime le pied de facture carburant"));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 1);
for (const href of [
  BLOG_FUEL_PATH,
  BLOG_RETENTION_PATH,
  "/secteurs/funnel-devis-transport-routier-marchandises",
  "/blog/frais-de-port-franco-emballage-transfert-risques-devis-b2b",
  "/outils/calculateur-franco-frais-port-emballage-devis",
  "/blog/revision-prix-indexation-devis-b2b",
  "/outils/calculateur-revision-prix-devis",
  "/blog/tva-ht-ttc-devis-b2b-france",
  "/outils/calculateur-tva-devis-ht-ttc",
  "/blog/debours-frais-refactures-reel-tva-devis-b2b",
  "/blog/conditions-paiement-penalites-retard-devis-b2b",
  "/blog/cgv-conditions-achat-client-devis-b2b",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href) || componentSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Prix transport initial HT (€)"));
assert.ok(componentSrc.includes("Part carburant dans le prix transport (%)"));
assert.ok(componentSrc.includes("Indice CNR de référence (date du devis)"));
assert.ok(componentSrc.includes("Indice CNR à réalisation (date du transport)"));
assert.ok(componentSrc.includes("Taux de TVA applicable (%)"));
assert.ok(componentSrc.includes("Nombre de livraisons par an"));
assert.ok(componentSrc.includes("Montant moyen HT par livraison (€)"));
assert.ok(componentSrc.includes("Part carburant contractuelle (%)"));
assert.ok(componentSrc.includes("Variation moyenne d'indice sur l'année (%)"));
assert.ok(componentSrc.includes("Copier la clause"));
assert.ok(componentSrc.includes("Exemple 1 : Hausse +12,50 %"));
assert.ok(componentSrc.includes("Variante baisse : -8,00 %"));
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-indexation-carburant-pied-facture-devis.ts"), "utf8");
for (const label of Object.values(TAUX_TVA_OPTS)) {
  assert.ok(libSrc.includes(label), label);
}

assert.equal(formatEuro(0), "0,00 €");
assert.equal(formatEuro(-35.52, true), "-35,52 €");
assert.equal(formatEuro(-35.52, true).includes("- "), false);
assert.equal(formatEuro(-35.52, true).includes("\u2212"), false);
assert.equal(formatEuro(55.5, true), "+55,50 €");
assert.equal(formatEuro(1905.5), "1 905,50 €");
assert.equal(formatPct(12.5, true), "+12,50 %");
assert.equal(formatPct(-8, true), "-8,00 %");
assert.equal(fmtPlain(5.5), "5,5");
assert.equal(fmtPlain(20), "20");
assert.equal(fmtPlain(0), "0");

function assertOutputsClean(label: string, texts: string[]) {
  for (const text of texts) {
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
    assert.equal(/(^|[\s:])-\s+\d/.test(text), false, label + " " + text);
    assert.equal(/\d+\.\d+/.test(text), false, label + " ascii decimal " + text);
  }
}

function assertView(values: Record<string, string>, label: string) {
  const view = compute({ ...DEFAULTS, ...values });
  const texts = [
    view.statusAlert.text,
    view.partAlert ?? "",
    view.sens ?? "",
    view.clauses.transporteur,
    view.clauses.vendeur,
    view.clauses.annuel,
  ];
  if (!isSingleOk(view.single)) texts.push(view.single.error);
  else {
    texts.push(
      formatPct(view.single.variationPct, true),
      formatPct(view.single.coeffPct, true),
      formatEuro(view.single.surchargeHt, true),
      formatEuro(view.single.nouveauHt),
      formatEuro(view.single.tva),
      formatEuro(view.single.totalTtc),
    );
    if (view.single.surchargeHt > 0) assert.equal(view.sens, "Surcharge carburant (hausse)", label);
    if (view.single.surchargeHt < 0) assert.equal(view.sens, "Déduction carburant (baisse)", label);
    if (view.single.surchargeHt === 0) assert.equal(view.sens, "Aucune variation", label);
    if (view.single.partZeroAlert) {
      assert.ok(view.partAlert, label + " part 0 alert");
      assert.equal(view.single.surchargeHt, 0, label + " part 0 surcharge");
    } else {
      assert.equal(view.partAlert, null, label + " unexpected part alert");
    }
    const partValue = Number(values.partCarb ?? DEFAULTS.partCarb);
    if (Number.isFinite(partValue)) {
      assert.ok(view.clauses.transporteur.includes(formatPct(partValue).replace(" %", "") + " %"), label + " clause part");
    }
  }
  if (!isAnnualOk(view.annual)) texts.push(view.annual.error);
  else {
    texts.push(
      formatEuro(view.annual.budgetInitialHt),
      formatEuro(view.annual.ecartParCourseHt, true),
      formatEuro(view.annual.impactAnnuelHt, true),
      formatEuro(view.annual.totalAnnuelHt),
      formatEuro(view.annual.totalAnnuelTtc),
    );
  }
  assertOutputsClean(label, texts.filter(Boolean));
  return view;
}

const hausse = computeSingleTransport({
  prixHt: 1850,
  partCarb: 24,
  indiceRef: 150,
  indiceReal: 168.75,
  tauxTva: 20,
});
assert.equal(hausse.error, null);
if (hausse.error === null) {
  assert.equal(hausse.variationPct, 12.5);
  assert.equal(hausse.coeffPct, 3);
  assert.equal(hausse.surchargeHt, 55.5);
  assert.equal(hausse.nouveauHt, 1905.5);
  assert.equal(hausse.tva, 381.1);
  assert.equal(hausse.totalTtc, 2286.6);
  assert.equal(hausse.partZeroAlert, false);
}

const baisse = computeSingleTransport({
  prixHt: 1850,
  partCarb: 24,
  indiceRef: 150,
  indiceReal: 138,
  tauxTva: 20,
});
assert.equal(baisse.error, null);
if (baisse.error === null) {
  assert.equal(baisse.variationPct, -8);
  assert.equal(baisse.coeffPct, -1.92);
  assert.equal(baisse.surchargeHt, -35.52);
  assert.equal(baisse.nouveauHt, 1814.48);
  assert.equal(baisse.tva, 362.9);
  assert.equal(baisse.totalTtc, 2177.38);
  assert.equal(formatEuro(baisse.surchargeHt, true), "-35,52 €");
  assert.equal(formatPct(baisse.variationPct, true), "-8,00 %");
}

const annuel = computeAnnualProjection({
  nbLivraisons: 20,
  prixMoyenHt: 2400,
  partCarb: 25,
  variationPct: 10,
  tauxTva: 20,
});
assert.equal(annuel.error, null);
if (annuel.error === null) {
  assert.equal(annuel.budgetInitialHt, 48000);
  assert.equal(annuel.coeffPct, 2.5);
  assert.equal(annuel.ecartParCourseHt, 60);
  assert.equal(annuel.nouveauPrixCourseHt, 2460);
  assert.equal(annuel.impactAnnuelHt, 1200);
  assert.equal(annuel.totalAnnuelHt, 49200);
  assert.equal(annuel.tvaAnnuelle, 9840);
  assert.equal(annuel.totalAnnuelTtc, 59040);
}

const zeroPart = computeSingleTransport({ prixHt: 1850, partCarb: 0, indiceRef: 150, indiceReal: 168.75, tauxTva: 20 });
assert.equal(zeroPart.error, null);
if (zeroPart.error === null) {
  assert.equal(zeroPart.surchargeHt, 0);
  assert.equal(zeroPart.partZeroAlert, true);
}
const div0 = computeSingleTransport({ prixHt: 1850, partCarb: 24, indiceRef: 0, indiceReal: 168.75, tauxTva: 20 });
assert.ok(typeof div0.error === "string" && div0.error.length > 0);
const annuelBaisse = computeAnnualProjection({
  nbLivraisons: 10,
  prixMoyenHt: 1000,
  partCarb: 20,
  variationPct: -5,
  tauxTva: 20,
});
assert.equal(annuelBaisse.error, null);
if (annuelBaisse.error === null) {
  assert.equal(annuelBaisse.ecartParCourseHt, -10);
  assert.equal(annuelBaisse.impactAnnuelHt, -100);
  assert.equal(formatEuro(annuelBaisse.impactAnnuelHt, true), "-100,00 €");
}

const exportTva = computeSingleTransport({ prixHt: 1850, partCarb: 24, indiceRef: 150, indiceReal: 168.75, tauxTva: 0 });
assert.equal(exportTva.error, null);
if (exportTva.error === null) {
  assert.equal(exportTva.tva, 0);
  assert.equal(exportTva.totalTtc, 1905.5);
}

const clauses = generateClauses({ partCarb: 24, indiceRef: 150, annPart: 25 });
assert.ok(clauses.transporteur.includes("L. 3222-1") && clauses.transporteur.includes("24,00 %") && clauses.transporteur.includes("150,00"));
assert.ok(clauses.vendeur.includes("1103") && clauses.vendeur.includes("24,00 %"));
assert.ok(clauses.annuel.includes("25,00 %") && clauses.annuel.includes("M-1"));
for (const txt of [clauses.transporteur, clauses.vendeur, clauses.annuel]) {
  assertNoDashes(txt, txt);
}

const defaultView = assertView({}, "default");
assert.equal(defaultView.single.error, null);
if (defaultView.single.error === null) {
  assert.equal(formatEuro(defaultView.single.surchargeHt, true), "+55,50 €");
  assert.equal(defaultView.sens, "Surcharge carburant (hausse)");
}
assert.equal(defaultView.annual.error, null);
if (defaultView.annual.error === null) {
  assert.equal(formatEuro(defaultView.annual.impactAnnuelHt, true), "+1 200,00 €");
}
assert.ok(defaultView.clauses.transporteur.includes("24,00 %"));
assert.ok(defaultView.clauses.annuel.includes("25,00 %"));

const baisseView = assertView({ indiceReal: "138" }, "baisse");
assert.equal(baisseView.sens, "Déduction carburant (baisse)");
if (baisseView.single.error === null) {
  assert.equal(formatEuro(baisseView.single.surchargeHt, true), "-35,52 €");
}

const zeroVar = assertView({ indiceReal: "150" }, "variation 0");
assert.equal(zeroVar.sens, "Aucune variation");
if (zeroVar.single.error === null) assert.equal(zeroVar.single.surchargeHt, 0);

const zeroMontant = assertView({ prixHt: "0" }, "montant 0");
if (zeroMontant.single.error === null) {
  assert.equal(zeroMontant.single.surchargeHt, 0);
  assert.equal(zeroMontant.single.nouveauHt, 0);
}

const part0 = assertView({ partCarb: "0" }, "part 0");
assert.ok(part0.partAlert);
assert.ok(part0.partAlert?.includes("0 %"));
assert.ok(part0.clauses.transporteur.includes("0,00 %"));
assert.equal(part0.clauses.transporteur.includes("24,00 %"), false);

const part100 = assertView({ partCarb: "100" }, "part 100");
assert.equal(part100.partAlert, null);
assert.ok(part100.clauses.transporteur.includes("100,00 %"));
if (part100.single.error === null) {
  assert.equal(part100.single.coeffPct, 12.5);
}

const vendeur = assertView({ status: "vendeur", partCarb: "0" }, "vendeur part 0");
assert.equal(vendeur.statusAlert.tone, "warn");
assert.ok(vendeur.partAlert?.includes("Aucune indexation des frais de port"));
assert.equal(vendeur.statusAlert.text.includes("ordre public"), false);

const tva55 = assertView({ tauxTva: "5.5" }, "tva 5.5");
assert.equal(tva55.tvaLabel, "5,5");
if (tva55.single.error === null) {
  assert.equal(tva55.single.tauxTva, 5.5);
}

const annuelZero = assertView({ annVar: "0" }, "annuel 0");
if (annuelZero.annual.error === null) {
  assert.equal(annuelZero.annual.impactAnnuelHt, 0);
  assert.equal(formatEuro(annuelZero.annual.impactAnnuelHt, true), "0,00 €");
}

const annuelNeg = assertView({ annVar: "-6" }, "annuel baisse");
if (annuelNeg.annual.error === null) {
  assert.ok(annuelNeg.annual.impactAnnuelHt < 0);
  assert.equal(formatEuro(annuelNeg.annual.impactAnnuelHt, true).startsWith("-"), true);
  assert.equal(formatEuro(annuelNeg.annual.impactAnnuelHt, true).includes("- "), false);
}

console.log("seo am 2026-12-24 tests ok");
