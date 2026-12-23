import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_FRANCO_FRAIS_PORT_EMBALLAGE,
  BLOG_TOOL_MONTAGE_INSTALLATION_ATTENTE,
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
  REPLANIF_OPTS,
  SEL_IDS,
  SLUG,
  compute,
  eur,
  fmtDays,
  fmtEur,
  fmtNum,
  pct,
} from "./calculateur-montage-installation-frais-attente-devis";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_MONTAGE = "montage-installation-mise-en-service-frais-attente-devis-b2b";
const BLOG_NUIT = "intervention-nuit-week-end-jour-ferie-majoration-devis-b2b";
const BLOG_MONTAGE_PATH = "/blog/montage-installation-mise-en-service-frais-attente-devis-b2b";
const BLOG_NUIT_PATH = "/blog/intervention-nuit-week-end-jour-ferie-majoration-devis-b2b";
const TOOL_PATH = "/outils/calculateur-montage-installation-frais-attente-devis";
const PRIOR_TOOL = "/outils/calculateur-franco-frais-port-emballage-devis";
const DAY = "2026-12-21";
const DAY_PATHS = [BLOG_MONTAGE_PATH, BLOG_NUIT_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur de montage, mise en service et frais d'attente sur site (devis B2B)";
const TOOL_TEXT =
  "Chiffrez le montage sur site et la mise en service sur un devis B2B, calculez les frais d'attente d'équipe, un deuxième déplacement en cas de report ou une majoration hors heures ouvrées, et générez la clause à copier.";
const HUB_131 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_130 = "Cent trente outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

const run = (overrides: Record<string, string> = {}) => compute({ ...DEFAULTS, ...overrides });

assert.equal(SLUG, "calculateur-montage-installation-frais-attente-devis");
assert.equal(BLOG_TOOL_MONTAGE_INSTALLATION_ATTENTE, TOOL_PATH);
assert.equal(BLOG_TOOL_FRANCO_FRAIS_PORT_EMBALLAGE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[4]?.slug, BLOG_MONTAGE);
assert.equal(BLOG_POSTS[5]?.slug, BLOG_NUIT);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_MONTAGE)?.tags, ["catalogue", "funnel"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_NUIT)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_MONTAGE)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_NUIT)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_MONTAGE)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_NUIT)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_MONTAGE)?.readingMinutes, 33);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_NUIT)?.readingMinutes, 26);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_MONTAGE)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_NUIT)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_MONTAGE)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_NUIT)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_MONTAGE)?.path, BLOG_MONTAGE_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_NUIT)?.path, BLOG_NUIT_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_MONTAGE)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_NUIT)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_MONTAGE]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_NUIT]?.length, 10);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_MONTAGE_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_NUIT_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_MONTAGE_PATH) > paths.indexOf("/outils/calculateur-franco-frais-port-emballage-devis"));
assert.ok(paths.indexOf(BLOG_NUIT_PATH) > paths.indexOf(BLOG_MONTAGE_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_NUIT_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const montageTitle = BLOG_POSTS.find((post) => post.slug === BLOG_MONTAGE)?.title ?? "";
const nuitTitle = BLOG_POSTS.find((post) => post.slug === BLOG_NUIT)?.title ?? "";
assert.ok(llms.includes(`${montageTitle} : https://www.quotebuilder.co${BLOG_MONTAGE_PATH}`));
assert.ok(llms.includes(`${nuitTitle} : https://www.quotebuilder.co${BLOG_NUIT_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_MONTAGE_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/calculateur-franco-frais-port-emballage-devis"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_NUIT_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_MONTAGE_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_NUIT_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-montage-installation-frais-attente-devis"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur de montage, mise en service et frais d'attente sur site"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-montage-installation-frais-attente-devis"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-franco-frais-port-emballage-devis"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_131);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(130), HUB_130);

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
  const hrefs = body.match(/https:\/\/www\.quotebuilder\.co[^)\s]*/g) ?? [];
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

assertBlog(BLOG_MONTAGE, [
  "1787",
  "1103",
  "1219",
  "1217",
  "R. 4512-6",
  "R. 4512-7",
  "5 450,00",
  "6 350,00",
  "7 620,00",
  "7 030,00",
  "6 130,00",
  "9 000,00",
  "6,61",
  "hypothèses d'exemple",
  "/outils/calculateur-montage-installation-frais-attente-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Compléter la demande",
]);
assertBlog(BLOG_NUIT, [
  "L. 3122-2",
  "L. 3132-3",
  "L. 3133-1",
  "L. 3121-9",
  "1165",
  "1 020,00",
  "2 760,00",
  "3 270,00",
  "3 780,00",
  "750,00",
  "15 300,00",
  "3,08",
  "hypothèses d'exemple",
  "/outils/calculateur-montage-installation-frais-attente-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Compléter la demande",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_MONTAGE}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_NUIT}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("montage-installation-mise-en-service-frais-attente")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("intervention-nuit-week-end-jour-ferie-majoration")).length, 1);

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
  for (const needle of ["montage_installation_attente", "frais_attente_devis", "calculateur_montage"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-montage-installation-frais-attente-devis.ts",
  "src/components/marketing/calculateur-montage-installation-frais-attente-devis-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-montage-installation-frais-attente-devis/page.tsx",
  "src/lib/marketing/seo-am-20261221.test.ts",
  `src/content/blog/${BLOG_MONTAGE}.md`,
  `src/content/blog/${BLOG_NUIT}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_131, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_MONTAGE)?.title ?? "", "blog 1 title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_NUIT)?.title ?? "", "blog 2 title");
for (const slug of [BLOG_MONTAGE, BLOG_NUIT]) {
  for (const item of BLOG_FAQ[slug] ?? []) {
    assertNoDashes(item.q, item.q);
    assertNoDashes(item.a, item.q);
  }
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-montage-installation-frais-attente-devis/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-montage-installation-frais-attente-devis-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Calculateur de montage, mise en service et frais d'attente sur site"));
assert.ok(pageSrc.includes("Chiffrez le montage sur site et la mise en service sur un devis B2B"));
assert.ok(pageSrc.includes("Chiffrez le budget de pose et de mise en service d'un équipement B2B"));
assert.ok(pageSrc.includes("Outil indicatif à usage professionnel B2B"));
assert.ok(pageSrc.includes("article 278 du code général des impôts"));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 14);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 1);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 1);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 7);
for (const href of [
  BLOG_MONTAGE_PATH,
  BLOG_NUIT_PATH,
  "/blog/plan-prevention-entreprise-exterieure-devis-b2b",
  "/blog/reception-travaux-proces-verbal-reserves-devis-b2b",
  "/blog/zone-intervention-frais-deplacement-devis-b2b",
  "/outils",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href) || componentSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Nombre de techniciens"));
assert.ok(componentSrc.includes("Jours d'intervention prévus"));
assert.ok(componentSrc.includes("Heures de travail par jour"));
assert.ok(componentSrc.includes("Taux horaire par technicien (€ HT)"));
assert.ok(componentSrc.includes("Déplacement, hôtel et repas (€ HT)"));
assert.ok(componentSrc.includes("Nacelle, levage et consommables (€ HT)"));
assert.ok(componentSrc.includes("Heures d'attente d'équipe sur site"));
assert.ok(componentSrc.includes("Ex. zone non dégagée ou courant 400 V absent à l'arrivée."));
assert.ok(componentSrc.includes("Tarif d'attente par heure d'équipe (€ HT)"));
assert.ok(componentSrc.includes("Report avec deuxième déplacement ?"));
assert.ok(componentSrc.includes("Forfait de replanification (€ HT)"));
assert.ok(componentSrc.includes("Délai de prévenance sans frais (jours ouvrés)"));
assert.ok(componentSrc.includes("Heures d'équipe de nuit / week-end / férié"));
assert.ok(componentSrc.includes("Majoration hors heures ouvrées (%)"));
assert.ok(componentSrc.includes("Nombre d'installations sur site par an"));
assert.ok(componentSrc.includes("Part des chantiers avec attente (%)"));
assert.ok(componentSrc.includes("Montage prévu HT"));
assert.ok(componentSrc.includes("Surcoût attente + report + nuit"));
assert.ok(componentSrc.includes("Total intervention HT"));
assert.ok(componentSrc.includes("Total intervention TTC"));
assert.ok(componentSrc.includes("CA annuel montage de base"));
assert.ok(componentSrc.includes("Attente annuelle non facturée"));
assert.ok(componentSrc.includes("Part du CA montage exposée"));
assert.ok(componentSrc.includes("Clause prête à copier sur votre devis"));
assert.ok(componentSrc.includes("Copier la clause"));
assert.ok(componentSrc.includes("Créer un compte Free QuoteBuilder"));
assert.ok(componentSrc.includes("Voir la démo rayonnage"));
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-montage-installation-frais-attente-devis.ts"), "utf8");
for (const label of ["Non, chantier achevé lors de la visite", "Oui, deuxième déplacement nécessaire"]) {
  assert.ok(libSrc.includes(label), label);
}

assert.deepEqual(REPLANIF_OPTS, {
  non: "Non, chantier achevé lors de la visite",
  oui: "Oui, deuxième déplacement nécessaire",
});
assert.equal(Object.keys(LABEL_SETS).length, 1);
assert.equal(SEL_IDS.length, 1);
assert.equal(NUM_IDS.length, 14);
assert.deepEqual(NUM_BOUNDS.heuresParJour, [1, 12, "8"]);
assert.deepEqual(NUM_BOUNDS.pctMajoration, [0, 150, "50"]);
assert.equal(eur(5450), "5 450,00 €");
assert.equal(fmtEur(0), "0,00 €");
assert.equal(fmtEur(-105), "-105,00 €");
assert.equal(fmtEur(-105).includes("- "), false);
assert.equal(fmtEur(-105).includes("\u2212"), false);
assert.equal(fmtNum(6.61), "6,61");
assert.equal(fmtDays(3), "3");
assert.equal(fmtDays(1), "1");
assert.equal(fmtDays(1.5), "1,5");
assert.equal(fmtDays(3.5), "3,5");
assert.equal(pct(50), "50,00 %");
assert.equal(pct(6.61).includes("."), false);

function assertClauseMatches(result: ReturnType<typeof compute>, label: string) {
  assert.equal(result.ok, true, label);
  const mention = result.mention ?? "";
  const v = result.v;
  assert.ok(v, label);
  assert.ok(mention.includes(fmtEur(result.coutBaseHt ?? 0) + " HT"), label);
  assert.ok(mention.includes(fmtEur(v.tauxAttenteEquipe) + " HT par heure d'attente (au prorata)"), label);
  assert.equal(mention.includes("par heure commencée"), false, label);
  assert.ok(mention.includes("forfait de replanification de " + fmtEur(v.forfaitReplanif) + " HT"), label);
  assert.ok(mention.includes("majoration de " + fmtNum(v.pctMajoration) + " %"), label);
  assert.ok(mention.includes(String(v.delaiPrevenance) + " jours ouvrés"), label);
  assert.ok(mention.includes(v.nbTechniciens + " technicien" + (v.nbTechniciens > 1 ? "s" : "")), label);
  assert.equal(/\d+\.\d+/.test(mention), false, mention);
  assert.equal(BAD.test(mention), false, mention);
  assertNoDashes(mention, mention);
  assert.equal(BAD.test(result.verdict?.texte ?? ""), false, result.verdict?.texte);
  assertNoDashes(result.verdict?.texte ?? "", result.verdict?.texte ?? "");
  assert.equal(/\d+\.\d+/.test(result.verdict?.texte ?? ""), false, result.verdict?.texte);
}

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.heuresPrevuesEquipe, 48);
assert.equal(d.mainOeuvreBase, 4080);
assert.equal(d.coutBaseHt, 5450);
assert.equal(d.coutBaseTtc, 6540);
assert.equal(d.coutAttente, 900);
assert.equal(d.coutReplanif, 0);
assert.equal(d.surcoutHorsOuvrees, 0);
assert.equal(d.totalAleasHt, 900);
assert.equal(d.totalInterventionHt, 6350);
assert.equal(d.tvaTotal, 1270);
assert.equal(d.totalInterventionTtc, 7620);
assert.equal(d.chantiersBloques, 10);
assert.equal(d.caAnnuelBase, 136250);
assert.equal(d.perteAnnuelleAttente, 9000);
assert.equal(d.pctCaExpose, 6.61);
assert.equal(d.verdict?.niveau, "warn");
assert.ok((d.verdict?.texte ?? "").includes("Si l'attente n'était pas facturée"));
assert.equal((d.verdict?.texte ?? "").includes("Sans clause d'attente facturée"), false);
assert.ok((d.mention ?? "").includes("pendant 3 jours"));
assert.equal((d.mention ?? "").includes("3,00 jours"), false);
assert.ok((d.mention ?? "").includes("par heure d'attente (au prorata)"));
assert.equal((d.mention ?? "").includes("par heure commencée"), false);
assert.ok((d.mention ?? "").includes("5 450,00 € HT"));
assert.ok((d.mention ?? "").includes("150,00 € HT"));
assert.ok((d.mention ?? "").includes("680,00 € HT"));
assert.ok((d.mention ?? "").includes("50,00 %"));
assert.ok((d.mention ?? "").includes("R. 4512-6"));
assert.ok((d.mention ?? "").includes("1219"));
assertClauseMatches(d, "default");

const rClean = run({ heuresAttente: "0" });
assert.equal(rClean.ok, true);
assert.equal(rClean.totalAleasHt, 0);
assert.equal(rClean.totalInterventionHt, 5450);
assert.equal(rClean.totalInterventionTtc, 6540);
assert.equal(rClean.perteAnnuelleAttente, 0);
assert.equal(rClean.verdict?.niveau, "ok");
assertClauseMatches(rClean, "clean");

const rReplan = run({ replanification: "oui" });
assert.equal(rReplan.ok, true);
assert.equal(rReplan.coutReplanif, 680);
assert.equal(rReplan.totalAleasHt, 1580);
assert.equal(rReplan.totalInterventionHt, 7030);
assert.equal(rReplan.tvaTotal, 1406);
assert.equal(rReplan.totalInterventionTtc, 8436);
assertClauseMatches(rReplan, "replan");

const rNight = run({ heuresAttente: "0", heuresHorsOuvrees: "8", pctMajoration: "50" });
assert.equal(rNight.ok, true);
assert.equal(rNight.tauxEquipeBase, 170);
assert.equal(rNight.surcoutHorsOuvrees, 680);
assert.equal(rNight.totalInterventionHt, 6130);
assert.equal(rNight.totalInterventionTtc, 7356);
assertClauseMatches(rNight, "night");

const rBad = run({ tauxAttenteEquipe: "0" });
assert.equal(rBad.ok, true);
assert.equal(rBad.coutAttente, 0);
assert.equal(rBad.verdict?.niveau, "bad");
assertClauseMatches(rBad, "bad");

const rZeroCa = run({ tauxHoraire: "0", fraisDeplacement: "0", fraisMateriel: "0" });
assert.equal(rZeroCa.ok, true);
assert.equal(rZeroCa.caAnnuelBase, 0);
assert.equal(rZeroCa.pctCaExpose, null);
assertClauseMatches(rZeroCa, "zero ca");

assert.equal(run({ nbTechniciens: "0" }).ok, false);
assert.equal(run({ nbTechniciens: "2.5" }).ok, false);
assert.equal(run({ heuresParJour: "15" }).ok, false);
assert.equal(run({ pctMajoration: "200" }).ok, false);
assert.equal(run({ pctChantiersBloques: "-5" }).ok, false);
assert.equal(run({ delaiPrevenance: "0" }).ok, false);
assert.equal(run({ installationsAn: "12.3" }).ok, false);

const rProto = run({ replanification: "__proto__" });
assert.equal(rProto.ok, true);
assert.equal(rProto.v?.replanification, "non");
assertClauseMatches(rProto, "proto");

const rComma = run({ joursPrevus: "3,5", pctMajoration: "12,5" });
assert.equal(rComma.ok, true);
assert.equal(rComma.v?.joursPrevus, 3.5);
assert.equal(rComma.v?.pctMajoration, 12.5);
assert.ok((rComma.mention ?? "").includes("3,5 jours"));
assert.equal((rComma.mention ?? "").includes("3,50 jours"), false);
assert.ok((rComma.mention ?? "").includes("12,50 %"));
assert.equal((rComma.mention ?? "").includes("12.5"), false);
assertClauseMatches(rComma, "comma");

const rOne = run({ nbTechniciens: "1", joursPrevus: "1", heuresAttente: "0" });
assert.equal(rOne.ok, true);
assert.ok((rOne.mention ?? "").includes("1 technicien pendant 1 jour"));
assert.equal((rOne.mention ?? "").includes("1,00 jour"), false);
assert.equal((rOne.mention ?? "").includes("1 techniciens"), false);
assertClauseMatches(rOne, "singular");

const rHalfDay = run({ joursPrevus: "1,5" });
assert.equal(rHalfDay.ok, true);
assert.ok((rHalfDay.mention ?? "").includes("pendant 1,5 jours"));
assert.equal((rHalfDay.mention ?? "").includes("1.5"), false);
assertClauseMatches(rHalfDay, "half day");

const rWait225 = run({ heuresAttente: "2.25", tauxAttenteEquipe: "150" });
assert.equal(rWait225.ok, true);
assert.equal(rWait225.coutAttente, 337.5);
assert.equal(rWait225.totalAleasHt, 337.5);
assert.equal(rWait225.totalInterventionHt, 5787.5);
assert.ok((rWait225.mention ?? "").includes("150,00 € HT par heure d'attente (au prorata)"));
assert.equal((rWait225.mention ?? "").includes("par heure commencée"), false);
assertClauseMatches(rWait225, "wait 2.25");

const rWait25 = run({ heuresAttente: "2,5", tauxAttenteEquipe: "150" });
assert.equal(rWait25.ok, true);
assert.equal(rWait25.coutAttente, 375);
assert.equal(rWait25.totalAleasHt, 375);
assert.equal(rWait25.totalInterventionHt, 5825);
assert.ok((rWait25.mention ?? "").includes("150,00 € HT par heure d'attente (au prorata)"));
assert.equal((rWait25.mention ?? "").includes("par heure commencée"), false);
assertClauseMatches(rWait25, "wait 2.5");

console.log("seo am 2026-12-21 tests ok");
