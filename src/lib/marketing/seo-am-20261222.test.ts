import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_ECO_PARTICIPATION_REP,
  BLOG_TOOL_LOCATION_MATERIEL_PROFESSIONNEL,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  DEFAULTS,
  LABEL_SETS,
  NUM_BOUNDS,
  NUM_IDS,
  SEL_IDS,
  SLUG,
  TYPE_DEEE_OPTS,
  buildBloc,
  compute,
  computeEco,
  eur,
  fmtEur,
  fmtNum,
  fmtPct,
  pct,
} from "./calculateur-eco-participation-deee-pmcb-devis";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_ECO = "eco-participation-rep-deee-pmcb-mention-devis-b2b";
const BLOG_CONSIGNE = "consigne-palettes-emballages-reutilisables-restitution-devis-b2b";
const BLOG_ECO_PATH = "/blog/eco-participation-rep-deee-pmcb-mention-devis-b2b";
const BLOG_CONSIGNE_PATH = "/blog/consigne-palettes-emballages-reutilisables-restitution-devis-b2b";
const TOOL_PATH = "/outils/calculateur-eco-participation-deee-pmcb-devis";
const PRIOR_TOOL = "/outils/calculateur-devis-location-materiel-professionnel";
const DAY = "2026-12-22";
const DAY_PATHS = [BLOG_ECO_PATH, BLOG_CONSIGNE_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur d'éco-participation DEEE et PMCB sur devis B2B";
const TOOL_TEXT =
  "Présentez l'éco-participation séparément du prix des produits, appliquez une remise sur le prix produit uniquement, mesurez l'écart si la remise touche l'éco-participation et estimez ce qu'une éco-participation oubliée coûte sur une année. Les montants unitaires sont des hypothèses d'exemple, pas des barèmes officiels.";
const HUB_133 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_132 = "Cent trente-deux outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

const run = (overrides: Record<string, string> = {}) => compute({ ...DEFAULTS, ...overrides });

assert.equal(SLUG, "calculateur-eco-participation-deee-pmcb-devis");
assert.equal(BLOG_TOOL_ECO_PARTICIPATION_REP, TOOL_PATH);
assert.equal(BLOG_TOOL_LOCATION_MATERIEL_PROFESSIONNEL, PRIOR_TOOL);
assert.equal(BLOG_POSTS[1]?.slug, BLOG_ECO);
assert.equal(BLOG_POSTS[2]?.slug, BLOG_CONSIGNE);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_ECO)?.tags, ["catalogue", "funnel"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_CONSIGNE)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ECO)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CONSIGNE)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ECO)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CONSIGNE)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ECO)?.readingMinutes, 22);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CONSIGNE)?.readingMinutes, 22);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ECO)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CONSIGNE)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ECO)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CONSIGNE)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_ECO)?.path, BLOG_ECO_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CONSIGNE)?.path, BLOG_CONSIGNE_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_ECO)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_CONSIGNE)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_ECO]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_CONSIGNE]?.length, 10);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_ECO_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_CONSIGNE_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_ECO_PATH) > paths.indexOf("/outils/calculateur-devis-location-materiel-professionnel"));
assert.ok(paths.indexOf(BLOG_CONSIGNE_PATH) > paths.indexOf(BLOG_ECO_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_CONSIGNE_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const ecoTitle = BLOG_POSTS.find((post) => post.slug === BLOG_ECO)?.title ?? "";
const consigneTitle = BLOG_POSTS.find((post) => post.slug === BLOG_CONSIGNE)?.title ?? "";
assert.ok(llms.includes(`${ecoTitle} : https://www.quotebuilder.co${BLOG_ECO_PATH}`));
assert.ok(llms.includes(`${consigneTitle} : https://www.quotebuilder.co${BLOG_CONSIGNE_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_ECO_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/calculateur-devis-location-materiel-professionnel"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_CONSIGNE_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_ECO_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_CONSIGNE_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-eco-participation-deee-pmcb-devis"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur d'éco-participation DEEE et PMCB sur devis"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-eco-participation-deee-pmcb-devis"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-devis-location-materiel-professionnel"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_133);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(132), HUB_132);

function faqQuestionCount(body: string) {
  const marker = "\n## FAQ\n";
  const start = body.indexOf(marker);
  assert.ok(start >= 0, "FAQ heading missing");
  const after = body.slice(start + marker.length);
  const next = after.search(/\n## [^#]/);
  const section = next === -1 ? after : after.slice(0, next);
  return section.split("\n").filter((line) => line.startsWith("### ")).length;
}

function faqFromMarkdown(body: string) {
  const marker = "\n## FAQ\n";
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

assertBlog(BLOG_ECO, [
  "L. 541-10",
  "L. 541-10-20",
  "L. 541-10-21",
  "R. 543-290-3",
  "7 951,00",
  "9 541,20",
  "7 161,00",
  "8 593,20",
  "5,10",
  "2,70",
  "1 530,00",
  "hypothèses d'exemple",
  "/outils/calculateur-eco-participation-deee-pmcb-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Compléter la demande",
]);
assertBlog(BLOG_CONSIGNE, [
  "267 III",
  "1875",
  "1877",
  "1884",
  "1231-1",
  "1 020,00",
  "11 100,00",
  "189,60",
  "3 792,00",
  "jeudi 14 janvier 2027",
  "[14 janvier 2027]",
  "hypothèses d'exemple",
  "/blog/eco-participation-rep-deee-pmcb-mention-devis-b2b",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Compléter la demande",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_ECO}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_CONSIGNE}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("eco-participation-rep-deee-pmcb")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("consigne-palettes-emballages-reutilisables")).length, 1);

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
  for (const needle of ["eco_participation_rep", "deee_pmcb", "calculateur_eco_participation"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-eco-participation-deee-pmcb-devis.ts",
  "src/components/marketing/calculateur-eco-participation-deee-pmcb-devis-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-eco-participation-deee-pmcb-devis/page.tsx",
  "src/lib/marketing/seo-am-20261222.test.ts",
  `src/content/blog/${BLOG_ECO}.md`,
  `src/content/blog/${BLOG_CONSIGNE}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_133, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_ECO)?.title ?? "", "blog 1 title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_CONSIGNE)?.title ?? "", "blog 2 title");
for (const slug of [BLOG_ECO, BLOG_CONSIGNE]) {
  for (const item of BLOG_FAQ[slug] ?? []) {
    assertNoDashes(item.q, item.q);
    assertNoDashes(item.a, item.q);
  }
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-eco-participation-deee-pmcb-devis/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-eco-participation-deee-pmcb-devis-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Calculateur d'éco-participation DEEE et PMCB sur devis B2B"));
assert.ok(pageSrc.includes("Calculez l'éco-participation DEEE et PMCB d'un devis B2B"));
assert.ok(pageSrc.includes("Présentez l'éco-participation séparément du prix des produits"));
assert.ok(pageSrc.includes("Outil indicatif, sans valeur contractuelle"));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 10);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 1);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 1);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 1);
for (const href of [
  BLOG_ECO_PATH,
  BLOG_CONSIGNE_PATH,
  "/blog/tva-ht-ttc-devis-b2b-france",
  "/outils/calculateur-tva-devis-ht-ttc",
  "/blog/remise-commerciale-marge-devis-b2b",
  "/blog/mention-dechets-devis-travaux-bordereau-depot-b2b",
  "/signup?plan=free",
]) {
  assert.ok(pageSrc.includes(href) || componentSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Nombre d'équipements électriques (luminaires, etc.)"));
assert.ok(componentSrc.includes("Prix unitaire produit (€ HT)"));
assert.ok(componentSrc.includes("Éco-participation DEEE par unité (€ HT)"));
assert.ok(componentSrc.includes("Type d'équipement"));
assert.ok(componentSrc.includes("Quantité de produits de construction (m²)"));
assert.ok(componentSrc.includes("Prix unitaire produit (€ HT / m²)"));
assert.ok(componentSrc.includes("Éco-participation PMCB par m² (€ HT)"));
assert.ok(componentSrc.includes("Taux de TVA (%)"));
assert.ok(componentSrc.includes("Remise demandée (%)"));
assert.ok(componentSrc.includes("Devis de ce type par an"));
assert.ok(componentSrc.includes("Part des devis où l'éco-participation est oubliée (%)"));
assert.ok(componentSrc.includes("Total produits hors éco-participation"));
assert.ok(componentSrc.includes("Éco-participation DEEE"));
assert.ok(componentSrc.includes("Éco-participation PMCB"));
assert.ok(componentSrc.includes("Total HT avant remise"));
assert.ok(componentSrc.includes("Remise sur le prix produit uniquement"));
assert.ok(componentSrc.includes("Total HT après remise sur le prix produit"));
assert.ok(componentSrc.includes("Total HT si la remise touche aussi l'éco-participation"));
assert.ok(componentSrc.includes("Écart entre les deux présentations"));
assert.ok(componentSrc.includes("Éco-participation sur l'année"));
assert.ok(componentSrc.includes("Éco-participation oubliée sur l'année"));
assert.ok(componentSrc.includes("Bloc éco-participation à copier dans le devis"));
assert.ok(componentSrc.includes("Copier le bloc"));
assert.ok(componentSrc.includes("Créer un compte Free sur QuoteBuilder"));
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-eco-participation-deee-pmcb-devis.ts"), "utf8");
for (const label of ["EEE ménager (affichage séparé, réfaction interdite)", "EEE professionnel"]) {
  assert.ok(libSrc.includes(label), label);
}

assert.deepEqual(TYPE_DEEE_OPTS, {
  menager: "EEE ménager (affichage séparé, réfaction interdite)",
  pro: "EEE professionnel",
});
assert.equal(Object.keys(LABEL_SETS).length, 1);
assert.equal(SEL_IDS.length, 1);
assert.equal(NUM_IDS.length, 10);
assert.deepEqual(NUM_BOUNDS.qteDeee, [0, Number.POSITIVE_INFINITY, "60"]);
assert.deepEqual(NUM_BOUNDS.ecoDeee, [0, Number.POSITIVE_INFINITY, "0.45"]);
assert.deepEqual(NUM_BOUNDS.remisePct, [0, 100, "10"]);
assert.equal(eur(7161), "7 161,00 €");
assert.equal(fmtEur(0), "0,00 €");
assert.equal(fmtEur(-105), "-105,00 €");
assert.equal(fmtEur(-105).includes("- "), false);
assert.equal(fmtEur(-105).includes("\u2212"), false);
assert.equal(fmtNum(5.1), "5,1");
assert.equal(fmtNum(10), "10");
assert.equal(fmtPct(10), "10 %");
assert.equal(fmtPct(5.5), "5,5 %");
assert.equal(pct(10).includes("."), false);

function assertBlocMatches(result: ReturnType<typeof compute>, input: Record<string, string>, label: string) {
  assert.equal(result.ok, true, label);
  const mention = result.clause ?? "";
  assert.ok(mention.includes("Éco-participation (REP)"), label);
  assert.ok(mention.includes("DEEE " + fmtEur(Number(String(input.ecoDeee ?? DEFAULTS.ecoDeee).replace(",", "."))) + " HT par unité"), label);
  assert.ok(mention.includes("soit " + fmtEur(result.ecoDeeeHt) + " HT"), label);
  assert.ok(mention.includes("PMCB " + fmtEur(Number(String(input.ecoPmcb ?? DEFAULTS.ecoPmcb).replace(",", "."))) + " HT par m²"), label);
  assert.ok(mention.includes("soit " + fmtEur(result.ecoPmcbHt) + " HT"), label);
  const remisePct = Number(String(input.remisePct ?? DEFAULTS.remisePct).replace(",", "."));
  const totalLine =
    "Total HT : " +
    fmtEur(result.totalRemiseHt) +
    ", soit " +
    fmtEur(result.totalRemiseTtc) +
    " TTC" +
    (remisePct > 0 ? " après remise" : "") +
    ".";
  assert.ok(mention.includes(totalLine), label);
  if (!(remisePct > 0)) assert.equal(mention.includes("après remise"), false, label);
  if (result.menager) {
    assert.ok(mention.includes("répercutée à l'identique"), label);
  } else {
    assert.ok(mention.includes("équipements professionnels"), label);
  }
  assert.equal(/\d+\.\d+/.test(mention), false, mention);
  assert.equal(BAD.test(mention), false, mention);
  assertNoDashes(mention, mention);
  assert.equal(BAD.test(result.alerte ?? ""), false, result.alerte);
  assertNoDashes(result.alerte ?? "", result.alerte ?? "");
  assert.equal(/\d+\.\d+/.test(result.alerte ?? ""), false, result.alerte);
  if (result.menager && result.refactionDeeeHt > 0) {
    assert.ok((result.alerte ?? "").includes(fmtEur(result.refactionDeeeHt)), label);
    assert.ok((result.alerte ?? "").includes("réfaction interdite"), label);
  } else {
    assert.ok((result.alerte ?? "").includes("prix produit uniquement"), label);
  }
}

const htmlNominal = computeEco({
  qteDeee: 60,
  prixDeee: 85,
  ecoDeee: 0.45,
  typeDeee: "menager",
  qtePmcb: 200,
  prixPmcb: 14,
  ecoPmcb: 0.12,
  tauxTva: 20,
  remisePct: 10,
  devisAn: 120,
  partOublieePct: 25,
});
assert.equal(htmlNominal.prodDeee, 5100);
assert.equal(htmlNominal.prodPmcb, 2800);
assert.equal(htmlNominal.produitsHt, 7900);
assert.equal(htmlNominal.ecoDeeeHt, 27);
assert.equal(htmlNominal.ecoPmcbHt, 24);
assert.equal(htmlNominal.ecoHt, 51);
assert.equal(htmlNominal.totalHt, 7951);
assert.equal(htmlNominal.tvaBase, 1590.2);
assert.equal(htmlNominal.totalTtc, 9541.2);
assert.equal(htmlNominal.remiseProduitHt, 790);
assert.equal(htmlNominal.totalRemiseHt, 7161);
assert.equal(htmlNominal.tvaRemise, 1432.2);
assert.equal(htmlNominal.totalRemiseTtc, 8593.2);
assert.equal(htmlNominal.remiseToutHt, 795.1);
assert.equal(htmlNominal.totalErreurHt, 7155.9);
assert.equal(htmlNominal.totalErreurTtc, 8587.08);
assert.equal(htmlNominal.ecartHt, 5.1);
assert.equal(htmlNominal.refactionDeeeHt, 2.7);
assert.equal(htmlNominal.ecoAnHt, 6120);
assert.equal(htmlNominal.devisOublies, 30);
assert.equal(htmlNominal.perteAnHt, 1530);

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.produitsHt, 7900);
assert.equal(d.ecoHt, 51);
assert.equal(d.totalHt, 7951);
assert.equal(d.totalTtc, 9541.2);
assert.equal(d.remiseProduitHt, 790);
assert.equal(d.totalRemiseHt, 7161);
assert.equal(d.totalRemiseTtc, 8593.2);
assert.equal(d.ecartHt, 5.1);
assert.equal(d.refactionDeeeHt, 2.7);
assert.equal(d.perteAnHt, 1530);
assert.ok((d.clause ?? "").includes("27,00 € HT"));
assert.ok((d.clause ?? "").includes("24,00 € HT"));
assert.ok((d.clause ?? "").includes("0,45 € HT par unité"));
assert.ok((d.clause ?? "").includes("0,12 € HT par m²"));
assert.ok((d.clause ?? "").includes("Total HT : 7 161,00 €, soit 8 593,20 € TTC après remise."));
assert.ok((d.clause ?? "").includes("réfaction"));
assert.ok((d.alerte ?? "").includes("2,70 €"));
assert.equal((d.clause ?? "").includes("0.45"), false);
assertBlocMatches(d, DEFAULTS, "default");
assert.equal(buildBloc({ ...DEFAULTS, ecoDeee: 0.45, ecoPmcb: 0.12 }, htmlNominal).includes("7 161,00 €"), true);

const v3 = run({ remisePct: "15" });
assert.equal(v3.ok, true);
assert.equal(v3.remiseProduitHt, 1185);
assert.equal(v3.totalRemiseHt, 6766);
assert.equal(v3.tvaRemise, 1353.2);
assert.equal(v3.totalRemiseTtc, 8119.2);
assert.ok((v3.clause ?? "").includes("6 766,00 €"));
assert.ok((v3.clause ?? "").includes("8 119,20 €"));
assertBlocMatches(v3, { ...DEFAULTS, remisePct: "15" }, "remise 15");

const zeroRemise = run({ remisePct: "0" });
assert.equal(zeroRemise.ok, true);
assert.equal(zeroRemise.totalRemiseHt, 7951);
assert.equal(zeroRemise.ecartHt, 0);
assert.equal(zeroRemise.refactionDeeeHt, 0);
assert.ok((zeroRemise.clause ?? "").includes("7 951,00 €"));
assert.ok((zeroRemise.clause ?? "").includes("9 541,20 €"));
assert.ok((zeroRemise.clause ?? "").includes("Total HT : 7 951,00 €, soit 9 541,20 € TTC."));
assert.equal((zeroRemise.clause ?? "").includes("après remise"), false);
assertBlocMatches(zeroRemise, { ...DEFAULTS, remisePct: "0" }, "remise 0");

const zeroEco = run({ ecoDeee: "0", ecoPmcb: "0" });
assert.equal(zeroEco.ok, true);
assert.equal(zeroEco.ecoHt, 0);
assert.equal(zeroEco.totalHt, 7900);
assert.equal(zeroEco.totalTtc, 9480);
assert.equal(zeroEco.refactionDeeeHt, 0);
assert.ok((zeroEco.clause ?? "").includes("0,00 € HT par unité"));
assert.ok((zeroEco.clause ?? "").includes("0,00 € HT par m²"));
assertBlocMatches(zeroEco, { ...DEFAULTS, ecoDeee: "0", ecoPmcb: "0" }, "eco 0");

const zeroEcoZeroRemise = run({ ecoDeee: "0", ecoPmcb: "0", remisePct: "0" });
assert.equal(zeroEcoZeroRemise.ok, true);
assert.equal(zeroEcoZeroRemise.totalRemiseHt, 7900);
assert.equal(zeroEcoZeroRemise.ecartHt, 0);
assert.ok((zeroEcoZeroRemise.clause ?? "").includes("Total HT : 7 900,00 €, soit 9 480,00 € TTC."));
assert.equal((zeroEcoZeroRemise.clause ?? "").includes("après remise"), false);
assertBlocMatches(zeroEcoZeroRemise, { ...DEFAULTS, ecoDeee: "0", ecoPmcb: "0", remisePct: "0" }, "eco 0 remise 0");

const pro = run({ typeDeee: "pro" });
assert.equal(pro.ok, true);
assert.equal(pro.menager, false);
assert.ok((pro.clause ?? "").includes("équipements professionnels"));
assert.equal((pro.clause ?? "").includes("réfaction"), false);
assertBlocMatches(pro, { ...DEFAULTS, typeDeee: "pro" }, "pro");

const proto = run({ typeDeee: "__proto__" });
assert.equal(proto.ok, true);
assert.equal(proto.menager, true);
assertBlocMatches(proto, { ...DEFAULTS, typeDeee: "__proto__" }, "proto");

const comma = run({ ecoDeee: "0,45", ecoPmcb: "0,12", tauxTva: "5,5", remisePct: "10,5" });
assert.equal(comma.ok, true);
assert.equal(comma.ecoDeeeHt, 27);
assert.ok((comma.clause ?? "").includes("0,45 €"));
assert.equal((comma.clause ?? "").includes("0.45"), false);
assert.equal((comma.clause ?? "").includes("5.5"), false);
assertBlocMatches(comma, { ...DEFAULTS, ecoDeee: "0,45", ecoPmcb: "0,12", tauxTva: "5,5", remisePct: "10,5" }, "comma");

const neg = computeEco({
  qteDeee: -5,
  prixDeee: 85,
  ecoDeee: 0.45,
  typeDeee: "menager",
  qtePmcb: 200,
  prixPmcb: -1,
  ecoPmcb: 0.12,
  tauxTva: 20,
  remisePct: 10,
  devisAn: 120,
  partOublieePct: 25,
});
assert.equal(neg.prodDeee, 0);
assert.equal(neg.prodPmcb, 0);

const htmlNeg = run({ qteDeee: "-5", prixPmcb: "-1" });
assert.equal(htmlNeg.ok, true);
assert.equal(htmlNeg.prodDeee, 0);
assert.equal(htmlNeg.prodPmcb, 0);
assertBlocMatches(htmlNeg, { ...DEFAULTS, qteDeee: "-5", prixPmcb: "-1" }, "neg ignored");

console.log("seo am 2026-12-22 tests ok");
