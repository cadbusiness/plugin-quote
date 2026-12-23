import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_DEBOURS_FRAIS_REFACTURES,
  BLOG_TOOL_ECO_PARTICIPATION_REP,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  CHECK_IDS,
  CLAUSE_MODE_OPTS,
  CLIENT_PRORATA_OPTS,
  DEFAULTS,
  LABEL_SETS,
  NUM_BOUNDS,
  NUM_IDS,
  SEL_IDS,
  SLUG,
  TAUX_ACHAT_OPTS,
  TAUX_TVA_OPTS,
  compute,
  computeDeboursComparison,
  fmtEur,
  fmtPct,
  generateClause,
} from "./calculateur-debours-frais-refactures-tva-devis";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "debours-frais-refactures-reel-tva-devis-b2b";
const BLOG_PATH = "/blog/debours-frais-refactures-reel-tva-devis-b2b";
const TOOL_PATH = "/outils/calculateur-debours-frais-refactures-tva-devis";
const PRIOR_TOOL = "/outils/calculateur-eco-participation-deee-pmcb-devis";
const DAY = "2026-12-22";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur de débours et frais refacturés (TVA CGI 267) sur devis B2B";
const TOOL_TEXT =
  "Vérifiez les 4 conditions cumulatives de l'article 267 II 2° du CGI, comparez le régime débours strict, la refacturation au réel et le forfait frais, puis copiez une clause de devis B2B adaptée.";
const HUB_134 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_133 = "Cent trente-trois outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

const run = (overrides: Record<string, string> = {}) => compute({ ...DEFAULTS, ...overrides });

assert.equal(SLUG, "calculateur-debours-frais-refactures-tva-devis");
assert.equal(BLOG_TOOL_DEBOURS_FRAIS_REFACTURES, TOOL_PATH);
assert.equal(BLOG_TOOL_ECO_PARTICIPATION_REP, PRIOR_TOOL);
assert.equal(BLOG_POSTS[0]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 45);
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

const paths = MARKETING_ROUTES.map((route) => route.path);
for (const path of DAY_PATHS) assert.ok(paths.includes(path), path);
for (const path of DAY_PATHS) {
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.lastModified, DAY);
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.changeFrequency, "monthly");
}
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf("/outils/calculateur-eco-participation-deee-pmcb-devis"));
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
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/calculateur-eco-participation-deee-pmcb-devis"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-debours-frais-refactures-tva-devis"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur de débours et frais refacturés (TVA CGI 267) sur devis"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-debours-frais-refactures-tva-devis"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-eco-participation-deee-pmcb-devis"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_134);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(133), HUB_133);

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
  const html = articleHtml(blogBody);
  assert.ok((blogBody.match(/^[-*] /gm) ?? []).length >= 1, `${slug} bullet lists`);
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, `${slug} bullet lists html`);
}

assertBlog(BLOG_SLUG, [
  "267 II 2°",
  "267 I 2°",
  "1984",
  "1993",
  "1999",
  "L. 441-1",
  "1 280,00",
  "1 200,00",
  "7 040,00",
  "6 000,00",
  "12 960",
  "/outils/calculateur-debours-frais-refactures-tva-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Compléter la demande",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("debours-frais-refactures-reel-tva-devis-b2b")).length, 1);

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
  for (const needle of ["debours_frais_refactures", "calculateur_debours", "compte_de_tiers_467"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-debours-frais-refactures-tva-devis.ts",
  "src/components/marketing/calculateur-debours-frais-refactures-tva-devis-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-debours-frais-refactures-tva-devis/page.tsx",
  "src/lib/marketing/seo-pm-20261222.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_134, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "", "blog title");
for (const item of BLOG_FAQ[BLOG_SLUG] ?? []) {
  assertNoDashes(item.q, item.q);
  assertNoDashes(item.a, item.q);
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-debours-frais-refactures-tva-devis/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-debours-frais-refactures-tva-devis-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Calculateur de débours et frais refacturés (TVA CGI 267)"));
assert.ok(pageSrc.includes("Comparez débours strict hors TVA (CGI 267 II 2°)"));
assert.ok(pageSrc.includes("Vérifiez les 4 conditions cumulatives de l'article 267 II 2° du CGI"));
assert.ok(pageSrc.includes("Outil indicatif, sans valeur contractuelle"));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 7);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 4);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 1);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 4);
for (const href of [
  BLOG_PATH,
  "/blog/tva-ht-ttc-devis-b2b-france",
  "/outils/calculateur-tva-devis-ht-ttc",
  "/blog/zone-intervention-frais-deplacement-devis-b2b",
  "/outils/calculateur-frais-deplacement-devis",
  "/blog/acomptes-echeances-devis-b2b",
  "/blog/mentions-obligatoires-devis-france",
  "/blog/prix-vente-coefficient-debourse-sec-devis-b2b",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href) || componentSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Prestation principale HT (€)"));
assert.ok(componentSrc.includes("Taux de TVA de la prestation principale (%)"));
assert.ok(componentSrc.includes("Alternative forfait frais HT (€)"));
assert.ok(componentSrc.includes("Statut TVA du client"));
assert.ok(componentSrc.includes("Missions comparables / an"));
assert.ok(componentSrc.includes("Transport voyageurs (train, avion) payé TTC (€)"));
assert.ok(componentSrc.includes("Hébergement / hôtel payé TTC (€)"));
assert.ok(componentSrc.includes("Droits / redevances / frais exonérés TVA 0 % (€)"));
assert.ok(componentSrc.includes("Achat tiers avec TVA récupérable, montant HT (€)"));
assert.ok(componentSrc.includes("Taux de TVA d'origine sur l'achat tiers récupérable (%)"));
assert.ok(componentSrc.includes("1. Mandat exprès préalable :"));
assert.ok(componentSrc.includes("2. Facture établie au nom du client :"));
assert.ok(componentSrc.includes("3. Reddition à l'euro près, sans marge :"));
assert.ok(componentSrc.includes("4. Compte de tiers (467) :"));
assert.ok(componentSrc.includes("Comparaison chiffrée : Débours strict vs Refacturation au réel vs Forfait"));
assert.ok(componentSrc.includes("Écart de TVA créée (Réel vs Débours)"));
assert.ok(componentSrc.includes("Surplus de CA HT sans marge (Réel vs Débours)"));
assert.ok(componentSrc.includes("Surcoût net client (Réel vs Débours)"));
assert.ok(componentSrc.includes("Risque de rappel de TVA sur 3 exercices (faux débours)"));
assert.ok(componentSrc.includes("Clause de devis prête à copier"));
assert.ok(componentSrc.includes("Copier la clause"));
assert.ok(componentSrc.includes("Créer un compte QuoteBuilder gratuit"));
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-debours-frais-refactures-tva-devis.ts"), "utf8");
for (const label of [
  "20 % (taux normal, CGI art. 278)",
  "5,5 % (taux réduit)",
  "Assujetti (100 % récupérable)",
  "Non assujetti (0 % récupérable)",
  "Automatique (selon la checklist CGI 267 II 2°)",
]) {
  assert.ok(libSrc.includes(label), label);
}

assert.deepEqual(TAUX_TVA_OPTS["5.5"], "5,5 % (taux réduit)");
assert.equal(Object.keys(LABEL_SETS).length, 4);
assert.equal(SEL_IDS.length, 4);
assert.equal(NUM_IDS.length, 7);
assert.equal(CHECK_IDS.length, 4);
assert.deepEqual(NUM_BOUNDS.prestationHt, [0, 10000000, "4800"]);
assert.deepEqual(NUM_BOUNDS.missionsAn, [1, 500, "18"]);
assert.equal(fmtEur(1280), "1 280,00 €");
assert.equal(fmtEur(0), "0,00 €");
assert.equal(fmtEur(-160), "-160,00 €");
assert.equal(fmtEur(-160).includes("- "), false);
assert.equal(fmtEur(-160).includes("\u2212"), false);
assert.equal(fmtPct(20), "20 %");
assert.equal(fmtPct(5.5), "5,5 %");
assert.equal(fmtPct(5.5).includes("."), false);
assert.equal(CLIENT_PRORATA_OPTS["50"], "Assujetti partiel (prorata 50 %)");
assert.equal(TAUX_ACHAT_OPTS["5.5"], "5,5 %");
assert.equal(CLAUSE_MODE_OPTS.auto.includes("267 II 2°"), true);

function displayedBlob(result: ReturnType<typeof compute>) {
  return [
    result.clause,
    result.regimeBanner,
    result.travelWarning,
    fmtEur(result.debours.totalClient),
    fmtEur(result.reel.totalClient),
    fmtEur(result.forfait.totalClient),
    fmtEur(result.forfait.margeFrais),
    fmtPct(result.tauxTva),
  ].join("\n");
}

function assertClauseMatches(result: ReturnType<typeof compute>, mode: string, label: string) {
  assert.equal(result.ok, true, label);
  const mention = result.clause ?? "";
  const expected = generateClause(result, mode);
  assert.equal(mention, expected, label);
  if (mode === "auto") {
    if (result.isDeboursEligible) {
      assert.ok(mention.includes("267 II 2°"), label);
      assert.ok(mention.includes(fmtEur(result.totalDeboursTtc) + " TTC"), label);
    } else {
      assert.ok(mention.includes("267 I 2°"), label);
      assert.ok(mention.includes(fmtEur(result.totalFraisBaseHt) + " HT"), label);
      assert.ok(mention.includes(fmtPct(result.tauxTva)), label);
    }
  }
  if (mode === "debours") {
    assert.ok(mention.includes("Mandat de débours"), label);
    assert.ok(mention.includes(fmtEur(result.totalDeboursTtc) + " TTC"), label);
  }
  if (mode === "reel") {
    assert.ok(mention.includes("refacturés au réel"), label);
    assert.ok(mention.includes(fmtEur(result.totalFraisBaseHt) + " HT"), label);
    assert.ok(mention.includes(fmtPct(result.tauxTva)), label);
  }
  if (mode === "forfait") {
    const fHt = result.forfait.caHt - result.debours.caHt;
    assert.ok(mention.includes("Forfait frais de mission"), label);
    assert.ok(mention.includes(fmtEur(fHt) + " HT"), label);
    assert.ok(mention.includes(fmtPct(result.tauxTva)), label);
  }
  assert.equal(/\d+\.\d+/.test(mention), false, mention);
  assert.equal(BAD.test(mention), false, mention);
  assertNoDashes(mention, mention);
  const blob = displayedBlob(result);
  assert.equal(BAD.test(blob), false, blob);
  assertNoDashes(blob, blob);
  assert.equal(/\d+\.\d+/.test(blob.replace(/5,5/g, "")), false, blob);
  assert.equal(blob.includes("- "), false, blob);
}

const htmlNominal = computeDeboursComparison({
  prestationHt: 4800,
  tauxTva: 20,
  forfaitHt: 1350,
  clientProrata: 100,
  missionsAn: 18,
  fraisTransport: 240,
  fraisHebergement: 260,
  fraisExoneres: 300,
  fraisAchatHt: 400,
  tauxAchat: 20,
  condMandat: true,
  condFactureClient: true,
  condEuroPres: true,
  condCompteTiers: true,
});
assert.equal(htmlNominal.isDeboursEligible, true);
assert.equal(htmlNominal.totalDeboursTtc, 1280);
assert.equal(htmlNominal.totalFraisBaseHt, 1200);
assert.equal(htmlNominal.tvaAchatOrigine, 80);
assert.equal(htmlNominal.debours.caHt, 4800);
assert.equal(htmlNominal.debours.tvaPrestataire, 960);
assert.equal(htmlNominal.debours.tvaTotale, 1040);
assert.equal(htmlNominal.debours.totalClient, 7040);
assert.equal(htmlNominal.debours.coutNetClient, 6000);
assert.equal(htmlNominal.reel.caHt, 6000);
assert.equal(htmlNominal.reel.tvaPrestataire, 1200);
assert.equal(htmlNominal.reel.totalClient, 7200);
assert.equal(htmlNominal.reel.coutNetClient, 6000);
assert.equal(htmlNominal.forfait.caHt, 6150);
assert.equal(htmlNominal.forfait.tvaPrestataire, 1230);
assert.equal(htmlNominal.forfait.totalClient, 7380);
assert.equal(htmlNominal.forfait.coutNetClient, 6150);
assert.equal(htmlNominal.forfait.margeFrais, 150);
assert.equal(htmlNominal.ecarts.tvaReelVsDebours, 160);
assert.equal(htmlNominal.ecarts.caReelVsDebours, 1200);
assert.equal(htmlNominal.ecarts.coutNetReelVsDebours, 0);

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.isDeboursEligible, true);
assert.equal(d.totalDeboursTtc, 1280);
assert.equal(d.totalFraisBaseHt, 1200);
assert.equal(d.debours.totalClient, 7040);
assert.equal(d.reel.totalClient, 7200);
assert.equal(d.forfait.totalClient, 7380);
assert.ok((d.clause ?? "").includes("1 280,00 €"));
assert.ok((d.clause ?? "").includes("267 II 2°"));
assert.ok((d.regimeBanner ?? "").includes("4 conditions"));
assert.ok((d.travelWarning ?? "").includes("Vigilance terrain"));
assertClauseMatches(d, "auto", "default auto");
assertClauseMatches(run({ clauseMode: "debours" }), "debours", "default debours");
assertClauseMatches(run({ clauseMode: "reel" }), "reel", "default reel");
assertClauseMatches(run({ clauseMode: "forfait" }), "forfait", "default forfait");
assert.ok(run({ clauseMode: "forfait" }).clause.includes("1 350,00 €"));

for (const key of CHECK_IDS) {
  const flipped = run({ [key]: "false" });
  assert.equal(flipped.isDeboursEligible, false, key);
  assert.equal(flipped.missingConditions.length, 1, key);
  assert.ok((flipped.regimeBanner ?? "").includes("267 I 2°"), key);
  assert.ok((flipped.clause ?? "").includes("267 I 2°"), key);
  assert.ok((flipped.clause ?? "").includes("1 200,00 €"), key);
  assert.equal(flipped.travelWarning, "");
  assertClauseMatches(flipped, "auto", "bascule " + key);
}

const none = run({
  condMandat: "false",
  condFactureClient: "false",
  condEuroPres: "false",
  condCompteTiers: "false",
});
assert.equal(none.isDeboursEligible, false);
assert.equal(none.missingConditions.length, 4);
assertClauseMatches(none, "auto", "none");

const r0 = run({ clientProrata: "0" });
assert.equal(r0.debours.coutNetClient, 7040);
assert.equal(r0.reel.coutNetClient, 7200);
assert.equal(r0.forfait.coutNetClient, 7380);
assert.equal(r0.ecarts.coutNetReelVsDebours, 160);
assert.equal(r0.ecarts.coutNetForfaitVsDebours, 340);
assert.equal(r0.annuel.caSupReel, 21600);
assert.equal(r0.annuel.tvaSupReel, 2880);
assert.equal(r0.annuel.surcoutClientReel, 2880);
assert.equal(r0.annuel.risqueRappel1An, 4320);
assert.equal(r0.annuel.risqueRappel3Ans, 12960);
assertClauseMatches(r0, "auto", "prorata 0");

const r50 = run({ clientProrata: "50" });
assert.equal(r50.debours.coutNetClient, 6520);
assert.equal(r50.reel.coutNetClient, 6600);
assert.equal(r50.forfait.coutNetClient, 6765);
assert.equal(r50.ecarts.coutNetReelVsDebours, 80);
assertClauseMatches(r50, "auto", "prorata 50");

const zero = run({
  prestationHt: "0",
  forfaitHt: "0",
  fraisTransport: "0",
  fraisHebergement: "0",
  fraisExoneres: "0",
  fraisAchatHt: "0",
});
assert.equal(zero.debours.totalClient, 0);
assert.equal(zero.reel.totalClient, 0);
assert.equal(zero.forfait.totalClient, 0);
assert.equal(zero.hasOwnTravelCosts, false);
assertClauseMatches(zero, "auto", "zero");
assertClauseMatches(run({ ...DEFAULTS, prestationHt: "0", forfaitHt: "0", fraisTransport: "0", fraisHebergement: "0", fraisExoneres: "0", fraisAchatHt: "0", clauseMode: "forfait" }), "forfait", "zero forfait");

const tva0 = run({ tauxTva: "0", clientProrata: "0" });
assert.equal(tva0.reel.tvaPrestataire, 0);
assert.equal(tva0.annuel.risqueRappel3Ans, 0);
assertClauseMatches(tva0, "auto", "tva 0");

const tva10 = run({ tauxTva: "10", clientProrata: "0" });
assert.equal(tva10.reel.tvaPrestataire, 600);
assert.equal(tva10.debours.tvaPrestataire, 480);
assertClauseMatches(tva10, "auto", "tva 10");

const tva55 = run({ tauxTva: "5.5", condMandat: "false" });
assert.equal(tva55.tauxTva, 5.5);
assert.ok((tva55.clause ?? "").includes("5,5 %"));
assert.equal((tva55.clause ?? "").includes("5.5"), false);
assert.ok((tva55.regimeBanner ?? "").includes("5,5 %"));
assertClauseMatches(tva55, "auto", "tva 5.5");
assertClauseMatches(run({ tauxTva: "5,5", clauseMode: "forfait" }), "forfait", "tva 5,5 forfait");
assertClauseMatches(run({ tauxTva: "5.5", clauseMode: "debours" }), "debours", "tva 5.5 debours");
assertClauseMatches(run({ tauxTva: "5.5", clauseMode: "reel" }), "reel", "tva 5.5 reel");

const invalid = run({ prestationHt: "-500", fraisTransport: "abc", missionsAn: "0" });
assert.equal(invalid.debours.caHt, 0);
assert.equal(invalid.missionsAn, 1);
assertClauseMatches(invalid, "auto", "invalid");

const comma = run({ prestationHt: "4800,0", fraisAchatHt: "400,00", tauxAchat: "5,5" });
assert.equal(comma.ok, true);
assert.equal(comma.tvaAchatOrigine, 22);
assertClauseMatches(comma, "auto", "comma");

const negFmt = fmtEur(-160);
assert.equal(negFmt, "-160,00 €");
assert.equal(negFmt.startsWith("- "), false);

console.log("seo pm 2026-12-22 tests ok");
