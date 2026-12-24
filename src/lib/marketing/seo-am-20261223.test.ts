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
  BLOG_TOOL_MINIMUM_COMMANDE,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  CLAUSE_VARIANT_OPTS,
  DEFAULTS,
  LABEL_SETS,
  NUM_BOUNDS,
  NUM_IDS,
  SEL_IDS,
  SLUG,
  TAUX_TVA_OPTS,
  compute,
  computeMoqComparison,
  fmtEur,
  fmtPct,
  fmtPlain,
  generateMoqClause,
  signedEur,
} from "./calculateur-minimum-commande-frais-petite-commande-devis";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_MOQ = "minimum-de-commande-frais-petite-commande-forfait-traitement-devis-b2b";
const BLOG_RFA = "remise-fin-annee-rfa-ristourne-volume-avoir-annuel-devis-b2b";
const BLOG_MOQ_PATH = "/blog/minimum-de-commande-frais-petite-commande-forfait-traitement-devis-b2b";
const BLOG_RFA_PATH = "/blog/remise-fin-annee-rfa-ristourne-volume-avoir-annuel-devis-b2b";
const TOOL_PATH = "/outils/calculateur-minimum-commande-frais-petite-commande-devis";
const PRIOR_TOOL = "/outils/calculateur-debours-frais-refactures-tva-devis";
const DAY = "2026-12-23";
const DAY_PATHS = [BLOG_MOQ_PATH, BLOG_RFA_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur minimum de commande (MOQ) et frais de petite commande B2B";
const TOOL_TEXT =
  "Mesurez votre seuil de rentabilité par commande, comparez l'impact annuel de quatre stratégies (sans règle, forfait fixe, complément dégressif ou MOQ ferme) avec TVA selon l'article 267 I 2° du CGI, et copiez votre clause prête à coller sur vos devis et CGV.";
const HUB_135 = "Cent trente-sept outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_134 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

const DEFAULT_INPUT = {
  coutSaisie: 12,
  coutPrep: 16,
  coutFactu: 8,
  coutAdmin: 6,
  tauxMarge: 32,
  tauxTva: 20,
  commandeHt: 90,
  seuilMoq: 200,
  forfaitFixe: 25,
  commandesAn: 120,
  retentionMoq: 55,
};

const run = (overrides: Record<string, string> = {}) => compute({ ...DEFAULTS, ...overrides });

assert.equal(SLUG, "calculateur-minimum-commande-frais-petite-commande-devis");
assert.equal(BLOG_TOOL_MINIMUM_COMMANDE, TOOL_PATH);
assert.equal(BLOG_TOOL_DEBOURS_FRAIS_REFACTURES, PRIOR_TOOL);
assert.equal(BLOG_POSTS[3]?.slug, BLOG_MOQ);
assert.equal(BLOG_POSTS[4]?.slug, BLOG_RFA);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_MOQ)?.tags, ["catalogue", "funnel"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_RFA)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_MOQ)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RFA)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_MOQ)?.cover, BLOG_DEMO_SHOTS.produits);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RFA)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_MOQ)?.readingMinutes, 28);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RFA)?.readingMinutes, 24);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_MOQ)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RFA)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_MOQ)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RFA)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_MOQ)?.path, BLOG_MOQ_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RFA)?.path, BLOG_RFA_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_MOQ)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_RFA)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_MOQ]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_RFA]?.length, 10);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_MOQ_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_RFA_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_MOQ_PATH) > paths.indexOf("/outils/calculateur-debours-frais-refactures-tva-devis"));
assert.ok(paths.indexOf(BLOG_RFA_PATH) > paths.indexOf(BLOG_MOQ_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_RFA_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const moqTitle = BLOG_POSTS.find((post) => post.slug === BLOG_MOQ)?.title ?? "";
const rfaTitle = BLOG_POSTS.find((post) => post.slug === BLOG_RFA)?.title ?? "";
assert.ok(llms.includes(`${moqTitle} : https://www.quotebuilder.co${BLOG_MOQ_PATH}`));
assert.ok(llms.includes(`${rfaTitle} : https://www.quotebuilder.co${BLOG_RFA_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_MOQ_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/calculateur-debours-frais-refactures-tva-devis"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_RFA_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_MOQ_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_RFA_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-minimum-commande-frais-petite-commande-devis"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur minimum de commande (MOQ) et frais de petite commande B2B"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-minimum-commande-frais-petite-commande-devis"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-debours-frais-refactures-tva-devis"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 137);
assert.equal(BLOG_POSTS.length, 160);
assert.equal(outilsHubIntro(), HUB_135);
assert.equal(outilsHubIntro(137), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(134), HUB_134);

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

assertBlog(BLOG_MOQ, [
  "L. 441-1",
  "L. 420-2",
  "L. 410-2",
  "1119",
  "267 I 2°",
  "131,25",
  "35,20",
  "1 584",
  "3 000",
  "/outils/calculateur-minimum-commande-frais-petite-commande-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
]);
assertBlog(BLOG_RFA, [
  "L. 441-3",
  "L. 441-1",
  "267 II 1°",
  "272-1",
  "1347",
  "1 800,00",
  "4 800,00",
  "120 000",
  "/outils/calculateur-remise-volume-contrat-cadre",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_MOQ}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_RFA}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("minimum-de-commande-frais-petite-commande")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("remise-fin-annee-rfa-ristourne-volume")).length, 1);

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
  for (const needle of ["minimum_commande", "frais_petite_commande", "calculateur_minimum_commande", "rfa_ristourne"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-minimum-commande-frais-petite-commande-devis.ts",
  "src/components/marketing/calculateur-minimum-commande-frais-petite-commande-devis-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-minimum-commande-frais-petite-commande-devis/page.tsx",
  "src/lib/marketing/seo-am-20261223.test.ts",
  `src/content/blog/${BLOG_MOQ}.md`,
  `src/content/blog/${BLOG_RFA}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_135, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_MOQ)?.title ?? "", "blog 1 title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_RFA)?.title ?? "", "blog 2 title");
for (const slug of [BLOG_MOQ, BLOG_RFA]) {
  for (const item of BLOG_FAQ[slug] ?? []) {
    assertNoDashes(item.q, item.q);
    assertNoDashes(item.a, item.q);
  }
}

const pageSrc = readFileSync(
  join(process.cwd(), "src/app/(marketing)/outils/calculateur-minimum-commande-frais-petite-commande-devis/page.tsx"),
  "utf8",
);
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-minimum-commande-frais-petite-commande-devis-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Calculateur de minimum de commande (MOQ) et frais de petite commande B2B"));
assert.ok(pageSrc.includes("Calculez votre seuil de rentabilité par commande"));
assert.ok(pageSrc.includes("Mesurez votre seuil de rentabilité par commande"));
assert.ok(pageSrc.includes("Outil indicatif, sans valeur contractuelle"));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 10);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 1);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 1);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 3);
for (const href of [
  BLOG_MOQ_PATH,
  BLOG_RFA_PATH,
  "/blog/frais-de-port-franco-emballage-transfert-risques-devis-b2b",
  "/outils/calculateur-franco-frais-port-emballage-devis",
  "/blog/remise-commerciale-marge-devis-b2b",
  "/outils/calculateur-seuil-remise-marge",
  "/blog/contrat-cadre-bordereau-prix-unitaires-devis-b2b",
  "/outils/calculateur-remise-volume-contrat-cadre",
  "/blog/tva-ht-ttc-devis-b2b-france",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href) || componentSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Saisie devis et contrôle stock (€)"));
assert.ok(componentSrc.includes("Préparation, picking, emballage (€)"));
assert.ok(componentSrc.includes("Facturation et suivi règlement (€)"));
assert.ok(componentSrc.includes("Administratif, SAV léger, EDI (€)"));
assert.ok(componentSrc.includes("Marge brute produits (%)"));
assert.ok(componentSrc.includes("Taux de TVA principal (%)"));
assert.ok(componentSrc.includes("Petite commande type (€ HT)"));
assert.ok(componentSrc.includes("Seuil minimum visé (€ HT)"));
assert.ok(componentSrc.includes("Forfait fixe petite commande (€ HT)"));
assert.ok(componentSrc.includes("Petites commandes par an"));
assert.ok(componentSrc.includes("Part de clients qui regroupent en MOQ ferme (%)"));
assert.ok(componentSrc.includes("Diagnostic de rentabilité"));
assert.ok(componentSrc.includes("Comparaison des quatre scénarios"));
assert.ok(componentSrc.includes("Clause prête à copier sur vos devis et CGV"));
assert.ok(componentSrc.includes("Copier la clause"));
assert.ok(componentSrc.includes("Réinitialiser l'exemple"));
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-minimum-commande-frais-petite-commande-devis.ts"), "utf8");
for (const label of ["20 % (taux normal)", "10 % (taux intermédiaire)", "5,5 % (taux réduit)", "0 % (exonéré / export)"]) {
  assert.ok(libSrc.includes(label), label);
}

assert.deepEqual(TAUX_TVA_OPTS, {
  "20": "20 % (taux normal)",
  "10": "10 % (taux intermédiaire)",
  "5.5": "5,5 % (taux réduit)",
  "0": "0 % (exonéré / export)",
});
assert.deepEqual(CLAUSE_VARIANT_OPTS, {
  forfait: "Forfait fixe",
  degressif: "Complément dégressif",
  moq: "MOQ ferme",
});
assert.equal(Object.keys(LABEL_SETS).length, 2);
assert.equal(SEL_IDS.length, 1);
assert.equal(NUM_IDS.length, 10);
assert.deepEqual(NUM_BOUNDS.tauxMarge, [1, 99, "32"]);
assert.deepEqual(NUM_BOUNDS.retentionMoq, [0, 100, "55"]);
assert.equal(fmtEur(0), "0,00 €");
assert.equal(fmtEur(-13.2), "-13,20 €");
assert.equal(fmtEur(-13.2).includes("- "), false);
assert.equal(fmtEur(-13.2).includes("\u2212"), false);
assert.equal(fmtEur(131.25), "131,25 €");
assert.equal(fmtPlain(5.5), "5,5");
assert.equal(fmtPlain(32), "32");
assert.equal(fmtPct(5.5), "5,5 %");
assert.equal(fmtPct(0), "0 %");
assert.equal(signedEur(-13.2), "-13,20 €");
assert.equal(signedEur(11.8), "+11,80 €");

function assertClauseMatches(result: ReturnType<typeof compute>, input: Record<string, string>, label: string) {
  const seuil = fmtEur(Number(String(input.seuilMoq ?? DEFAULTS.seuilMoq).replace(",", ".")));
  const forfait = fmtEur(Number(String(input.forfaitFixe ?? DEFAULTS.forfaitFixe).replace(",", ".")));
  const marge = fmtPlain(result.tauxMarge);
  const tva = fmtPlain(result.tauxTva);
  assert.ok(result.clauseForfait.includes(seuil + " HT"), label + " forfait seuil");
  assert.ok(result.clauseForfait.includes(forfait + " HT"), label + " forfait montant");
  assert.ok(result.clauseForfait.includes("TVA au taux de " + tva + " %"), label + " forfait tva");
  assert.ok(result.clauseDegressif.includes(seuil + " HT"), label + " degressif seuil");
  assert.ok(result.clauseDegressif.includes(marge + " % de l'écart"), label + " degressif marge");
  assert.ok(result.clauseDegressif.includes("TVA au taux de " + tva + " %"), label + " degressif tva");
  assert.ok(result.clauseMoq.includes(seuil + " HT"), label + " moq seuil");
  for (const clause of [result.clauseForfait, result.clauseDegressif, result.clauseMoq]) {
    assert.equal(/\d+\.\d+/.test(clause), false, clause);
    assert.equal(BAD.test(clause), false, clause);
    assertNoDashes(clause, clause);
    assert.equal(clause.includes("- "), false, clause);
  }
  assert.equal(BAD.test(result.statusBanner), false, result.statusBanner);
  assertNoDashes(result.statusBanner, result.statusBanner);
}

const htmlNominal = computeMoqComparison(DEFAULT_INPUT);
assert.equal(htmlNominal.coutFixe, 42);
assert.equal(htmlNominal.seuilRentabilite, 131.25);
assert.equal(htmlNominal.estSousSeuil, true);
assert.equal(htmlNominal.estDeficitaire, true);
assert.equal(htmlNominal.sansRegle.netUnitaire, -13.2);
assert.equal(htmlNominal.sansRegle.netAnnuel, -1584);
assert.equal(htmlNominal.sansRegle.totalTtc, 108);
assert.equal(htmlNominal.forfaitFixe.fraisHt, 25);
assert.equal(htmlNominal.forfaitFixe.totalHt, 115);
assert.equal(htmlNominal.forfaitFixe.tva, 23);
assert.equal(htmlNominal.forfaitFixe.totalTtc, 138);
assert.equal(htmlNominal.forfaitFixe.netUnitaire, 11.8);
assert.equal(htmlNominal.forfaitFixe.netAnnuel, 1416);
assert.equal(htmlNominal.forfaitFixe.gainAnnuel, 3000);
assert.equal(htmlNominal.degressif.fraisHt, 35.2);
assert.equal(htmlNominal.degressif.totalHt, 125.2);
assert.equal(htmlNominal.degressif.tva, 25.04);
assert.equal(htmlNominal.degressif.totalTtc, 150.24);
assert.equal(htmlNominal.degressif.netUnitaire, 22);
assert.equal(htmlNominal.degressif.netAnnuel, 2640);
assert.equal(htmlNominal.degressif.gainAnnuel, 4224);
assert.equal(htmlNominal.moqFerme.commandeHt, 200);
assert.equal(htmlNominal.moqFerme.volumeAn, 66);
assert.equal(htmlNominal.moqFerme.commandesEvitees, 54);
assert.equal(htmlNominal.moqFerme.netUnitaire, 22);
assert.equal(htmlNominal.moqFerme.netAnnuel, 1452);
assert.equal(htmlNominal.moqFerme.gainAnnuel, 3036);

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.coutFixe, 42);
assert.equal(d.seuilRentabilite, 131.25);
assert.equal(d.sansRegle.netUnitaire, -13.2);
assert.equal(d.forfaitFixe.fraisHt, 25);
assert.equal(d.degressif.fraisHt, 35.2);
assert.equal(d.moqFerme.volumeAn, 66);
assert.ok(d.statusBanner.includes("131,25 €"));
assert.ok(d.statusBanner.includes("13,20 €"));
assert.equal(d.statusBanner.includes("- "), false);
assertClauseMatches(d, DEFAULTS, "default");

const above = run({ commandeHt: "250" });
assert.equal(above.estSousSeuil, false);
assert.equal(above.estDeficitaire, false);
assert.equal(above.forfaitFixe.fraisHt, 0);
assert.equal(above.degressif.fraisHt, 0);
assert.equal(above.moqFerme.volumeAn, 120);
assert.equal(above.forfaitFixe.gainAnnuel, 0);
assert.ok(above.statusBanner.includes("aucun frais de petite commande"));
assertClauseMatches(above, { ...DEFAULTS, commandeHt: "250" }, "above threshold");

for (const tva of ["0", "5.5", "10", "20"] as const) {
  const row = run({ tauxTva: tva });
  const rate = Number(tva);
  assert.equal(row.forfaitFixe.tva, Math.round(115 * (rate / 100) * 100) / 100);
  assert.equal(row.forfaitFixe.totalTtc, Math.round((115 + row.forfaitFixe.tva) * 100) / 100);
  assert.ok(row.clauseForfait.includes("TVA au taux de " + fmtPlain(rate) + " %"), "tva " + tva);
  assert.ok(row.clauseDegressif.includes("TVA au taux de " + fmtPlain(rate) + " %"), "tva " + tva);
  assert.equal(row.clauseForfait.includes("5.5"), false);
  assertClauseMatches(row, { ...DEFAULTS, tauxTva: tva }, "tva " + tva);
}

const zeroOrder = run({ commandeHt: "0", retentionMoq: "0" });
assert.equal(zeroOrder.sansRegle.netUnitaire, -42);
assert.equal(zeroOrder.moqFerme.volumeAn, 0);
assert.equal(zeroOrder.moqFerme.netAnnuel, 0);
assert.equal(fmtEur(zeroOrder.sansRegle.netUnitaire), "-42,00 €");
assert.equal(fmtEur(zeroOrder.sansRegle.netUnitaire).includes("- "), false);
assertClauseMatches(zeroOrder, { ...DEFAULTS, commandeHt: "0", retentionMoq: "0" }, "zero order");

const retain0 = run({ retentionMoq: "0" });
assert.equal(retain0.moqFerme.volumeAn, 0);
assert.equal(retain0.moqFerme.netAnnuel, 0);
assertClauseMatches(retain0, { ...DEFAULTS, retentionMoq: "0" }, "retention 0");

const retain100 = run({ retentionMoq: "100" });
assert.equal(retain100.moqFerme.volumeAn, 120);
assert.equal(retain100.moqFerme.netAnnuel, 2640);
assertClauseMatches(retain100, { ...DEFAULTS, retentionMoq: "100" }, "retention 100");

const comma = run({ tauxTva: "5,5", tauxMarge: "32,5" });
assert.equal(comma.tauxTva, 5.5);
assert.ok(comma.clauseForfait.includes("5,5 %"));
assert.equal(comma.clauseForfait.includes("5.5"), false);
assertClauseMatches(comma, { ...DEFAULTS, tauxTva: "5,5", tauxMarge: "32,5" }, "comma");

for (const variant of ["forfait", "degressif", "moq"] as const) {
  const txt = generateMoqClause(DEFAULT_INPUT, variant);
  assert.ok(txt.length > 120, "Clause trop courte pour " + variant);
  assert.ok(txt.includes("200,00 €"), "Seuil absent dans " + variant);
  assertNoDashes(txt, variant);
}

console.log("seo am 2026-12-23 tests ok");
