import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_ANTICORRUPTION_FOURNISSEUR,
  BLOG_TOOL_GTI_GTR_PENALITES_MAINTENANCE,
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
  POINTS,
  SLUG,
  STATUT_LABELS,
  clampNum,
  computeSla,
  dec,
  fmtDateHeure,
  fmtDuree,
  fmtEur,
  fmtNum,
  fmtPct,
  fmtQte,
  normalize,
  parseDay,
  pluriel,
  round2,
} from "./calculateur-gti-gtr-penalites-maintenance";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_GTI = "delai-intervention-garanti-gti-gtr-penalites-contrat-maintenance-devis-b2b";
const BLOG_REACH = "declaration-reach-svhc-rohs-scip-fournisseur-devis-b2b";
const BLOG_GTI_PATH = "/blog/delai-intervention-garanti-gti-gtr-penalites-contrat-maintenance-devis-b2b";
const BLOG_REACH_PATH = "/blog/declaration-reach-svhc-rohs-scip-fournisseur-devis-b2b";
const TOOL_PATH = "/outils/calculateur-gti-gtr-penalites-maintenance";
const PRIOR_TOOL = "/outils/verificateur-questionnaire-anticorruption-fournisseur";
const DAY = "2026-12-09";
const DAY_PATHS = [BLOG_GTI_PATH, BLOG_REACH_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur GTI et GTR : délai d'intervention garanti et pénalités de maintenance";
const TOOL_TEXT =
  "Un client demande une GTI et une GTR : heure limite, retard en heures ouvrées, pénalités, plafond du mois, comparaison avec la clause 24 h sur 24, clause du devis et courriel.";
const HUB_115 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_114 = "Cent quatorze outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; label: string; statut: string; texte: string };
type Resultat = {
  controles: Controle[];
  nBad: number;
  nWarn: number;
  niveau: string;
  verdict: string;
  verdictClass: string;
  echGti: number | null;
  echGtr: number | null;
  retardGti: number | null;
  retardGtr: number | null;
  penGti: number;
  penGtr: number;
  total: number;
  plafondMois: number | null;
  retenu: number;
  part: number | null;
  retenuC: number;
  partAnC: number | null;
  plageOk: boolean;
  appel: number | null;
  clause: string;
  actions: string[];
  message: string;
  recap: string;
  x: { penaliteGti: number; gtiHeures: number; plage: string };
};

const run = (overrides: Record<string, string> = {}) => computeSla({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}

assert.equal(SLUG, "calculateur-gti-gtr-penalites-maintenance");
assert.equal(BLOG_TOOL_GTI_GTR_PENALITES_MAINTENANCE, TOOL_PATH);
assert.equal(BLOG_TOOL_ANTICORRUPTION_FOURNISSEUR, PRIOR_TOOL);
assert.equal(BLOG_POSTS[28]?.slug, BLOG_GTI);
assert.equal(BLOG_POSTS[29]?.slug, BLOG_REACH);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_GTI)?.tags, ["funnel", "catalogue"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_REACH)?.tags, ["funnel", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_GTI)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_REACH)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_GTI)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_REACH)?.cover, BLOG_DEMO_SHOTS.funnels);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_GTI)?.readingMinutes, 35);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_REACH)?.readingMinutes, 37);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_GTI)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_REACH)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_GTI)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_REACH)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_GTI)?.path, BLOG_GTI_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_REACH)?.path, BLOG_REACH_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_GTI)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_REACH)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_GTI]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_REACH]?.length, 10);
assert.ok(BLOG_TOOLS.some((item) => item.href === TOOL_PATH));
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.title, TOOL_TITLE);
assert.deepEqual(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags, ["funnel", "catalogue"]);
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.text, TOOL_TEXT);
assert.ok(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_TOOLS.findIndex((item) => item.href === TOOL_PATH) > BLOG_TOOLS.findIndex((item) => item.href === PRIOR_TOOL));

const paths = MARKETING_ROUTES.map((route) => route.path);
for (const path of DAY_PATHS) assert.ok(paths.includes(path), path);
for (const path of DAY_PATHS) {
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.lastModified, DAY);
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.changeFrequency, "monthly");
}
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_GTI_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_REACH_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_GTI_PATH) > paths.indexOf("/outils/verificateur-questionnaire-anticorruption-fournisseur"));
assert.ok(paths.indexOf(BLOG_REACH_PATH) > paths.indexOf(BLOG_GTI_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_REACH_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const gtiTitle = BLOG_POSTS.find((post) => post.slug === BLOG_GTI)?.title ?? "";
const reachTitle = BLOG_POSTS.find((post) => post.slug === BLOG_REACH)?.title ?? "";
assert.ok(llms.includes(`${gtiTitle} : https://www.quotebuilder.co${BLOG_GTI_PATH}`));
assert.ok(llms.includes(`${reachTitle} : https://www.quotebuilder.co${BLOG_REACH_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_GTI_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/verificateur-questionnaire-anticorruption-fournisseur"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_REACH_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_GTI_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_REACH_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-gti-gtr-penalites-maintenance"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur GTI et GTR"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-gti-gtr-penalites-maintenance"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-questionnaire-anticorruption-fournisseur"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_115);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(114), HUB_114);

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
  assert.ok((html.match(/<blockquote/g) ?? []).length >= 1, `${slug} citations`);
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, `${slug} bullet lists html`);
}

assertBlog(BLOG_GTI, [
  "GTI",
  "GTR",
  "1231-5",
  "1231-3",
  "1170",
  "L3133-1",
  "09-11.841",
  "Faurecia",
  "CCAG-TIC",
  "1 450",
  "17 400",
  "217,50",
  "18 637,50",
  "107,11 %",
  "hypothèses d'exemple",
  "/outils/calculateur-gti-gtr-penalites-maintenance",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);
assertBlog(BLOG_REACH, [
  "REACH",
  "SVHC",
  "SCIP",
  "RoHS",
  "C-106/14",
  "0,1 %",
  "0,0343 %",
  "2 326",
  "289 200",
  "hypothèses d'exemple",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_GTI}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_REACH}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("gti-gtr") || name.includes("delai-intervention-garanti")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("reach-svhc") || name.includes("declaration-reach")).length, 1);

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
  for (const needle of ["gti_gtr", "delai_intervention", "reach_svhc", "numero_scip"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-gti-gtr-penalites-maintenance.ts",
  "src/components/marketing/calculateur-gti-gtr-penalites-maintenance-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-gti-gtr-penalites-maintenance/page.tsx",
  "src/lib/marketing/seo-am-20261209.test.ts",
  `src/content/blog/${BLOG_GTI}.md`,
  `src/content/blog/${BLOG_REACH}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_115, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_GTI)?.title ?? "", "gti title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_REACH)?.title ?? "", "reach title");
for (const slug of [BLOG_GTI, BLOG_REACH]) {
  for (const item of BLOG_FAQ[slug] ?? []) {
    assertNoDashes(item.q, item.q);
    assertNoDashes(item.a, item.q);
  }
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-gti-gtr-penalites-maintenance/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-gti-gtr-penalites-maintenance-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Votre client veut une garantie de temps d'intervention (GTI)"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 13);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 3);
assert.equal((componentSrc.match(/<DateField/g) ?? []).length, 3);
assert.equal((componentSrc.match(/<TimeField/g) ?? []).length, 3);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const href of [
  BLOG_GTI_PATH,
  "/blog/obligation-moyens-resultat-devis-b2b",
  "/blog/clause-limitation-responsabilite-devis-b2b",
  "/blog/delai-livraison-penalites-retard-execution-devis-b2b",
  "/secteurs/funnel-devis-maintenance-industrielle-contrat",
  "/outils/calculateur-penalites-retard-livraison",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Textes lus le 9 décembre 2026"));
assert.ok(componentSrc.includes("Jours fériés propres à l'Alsace et à la Moselle"));
for (const label of [
  "L'appel",
  "Date de réception de l'appel",
  "Heure de réception de l'appel",
  "Votre engagement",
  "Plage de service",
  "Jours fériés",
  "Début de la plage (heure)",
  "Ignoré en 24 heures sur 24.",
  "Fin de la plage (heure)",
  "GTI, délai d'intervention (heures)",
  "GTR, délai de rétablissement (heures)",
  "Suspension du décompte du fait du client (heures comptées dans la plage)",
  "Accès refusé, site fermé, interlocuteur absent : le temps est ajouté aux deux échéances.",
  "Ce qui s'est passé",
  "Date d'arrivée du technicien",
  "Heure d'arrivée du technicien",
  "Date de remise en service",
  "Heure de remise en service",
  "Laissez ces champs vides pour connaître seulement les heures limites.",
  "Vos pénalités",
  "Pénalité par heure de retard sur la GTI (€ HT)",
  "Pénalité par heure de retard sur la GTR (€ HT)",
  "Calcul du retard",
  "Redevance mensuelle du contrat (€ HT)",
  "Plafond mensuel des pénalités (% de la redevance, 0 = aucun)",
  "Pénalités déjà retenues ce mois-ci (€ HT)",
  "La clause proposée par le client",
  "Pénalité GTI du client (€ HT par heure)",
  "Pénalité GTR du client (€ HT par heure)",
  "Plafond du client (% de la redevance mensuelle, 0 = aucun)",
  "Le résultat",
  "Heure limite d'intervention (GTI)",
  "Retard sur la GTI",
  "Heure limite de remise en service (GTR)",
  "Retard sur la GTR",
  "Pénalités avant plafond (HT)",
  "Plafond disponible ce mois-ci (HT)",
  "Pénalités retenues (HT)",
  "Part de la redevance mensuelle",
  "Même panne avec la clause du client (HT)",
  "Part de la redevance annuelle, clause du client",
  "Le contrôle point par point",
  "La clause à écrire dans votre devis",
  "Ce qu'il faut faire",
  "Le courriel au client",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 22);
assert.equal(POINTS.length, 9);
assert.equal(Object.keys(LABEL_SETS).length, 3);
assert.deepEqual([...NUM_IDS], [
  "debutPlage",
  "finPlage",
  "gtiHeures",
  "gtrHeures",
  "suspensionHeures",
  "penaliteGti",
  "penaliteGtr",
  "redevance",
  "plafondPct",
  "dejaMois",
  "penaliteGtiClient",
  "penaliteGtrClient",
  "plafondClientPct",
]);
assert.deepEqual(NUM_BOUNDS.debutPlage, [0, 23, 7]);
assert.deepEqual(NUM_BOUNDS.gtiHeures, [0, 720, 4]);
assert.deepEqual(NUM_BOUNDS.redevance, [0, 10000000, 1450]);
assert.equal(fmtNum(1234567.891), "1 234 567,89");
assert.equal(fmtEur(37.5), "37,50 €");
assert.equal(fmtEur(18637.5), "18 637,50 €");
assert.equal(fmtPct(107.11), "107,11 %");
assert.equal(fmtPct(15), "15,00 %");
assert.equal(fmtQte(1.5), "1,5");
assert.equal(fmtDuree(45), "0 h 45");
assert.equal(fmtDuree(210), "3 h 30");
assert.equal(parseDay("2027-02-29"), null);
assert.ok(parseDay("2028-02-29") !== null);
assert.equal(dec("1 450,5"), 1450.5);
assert.ok(Number.isNaN(dec("abc")) && Number.isNaN(dec("")));
const say = pluriel as (n: number, word: string, plural?: string) => string;
assert.equal(say(1, "heure"), "1 heure");
assert.equal(say(4, "heure"), "4 heures");
assert.equal(round2(1.005 + 1e-9), 1.01);
assert.equal(clampNum("abc", 0, 10, 4), 4);
assert.equal(clampNum("50", 0, 10, 4), 10);

const d = run({});
assert.equal(fmtDateHeure(d.echGti), "lundi 18/01/2027 à 09:20");
assert.equal(fmtDateHeure(d.echGtr), "lundi 18/01/2027 à 13:20");
assert.equal(d.retardGti, 45);
assert.equal(d.retardGtr, 210);
assert.equal(d.penGti, 37.5);
assert.equal(d.penGtr, 280);
assert.equal(d.total, 317.5);
assert.equal(d.plafondMois, 217.5);
assert.equal(d.retenu, 217.5);
assert.equal(d.part, 15);
assert.equal(d.retenuC, 18637.5);
assert.equal(d.partAnC, 107.11);
assert.equal(d.niveau, "À cadrer");
assert.equal(d.verdict, "Clause signable après ajustements : 2 points à revoir.");
assert.deepEqual(
  d.controles.map((item) => item.statut),
  ["ok", "ok", "ok", "ok", "ok", "ok", "info", "warn", "warn"],
);
assert.equal(d.actions.length, 3);
assert.ok(d.clause.includes("hors jours fériés légaux (article L3133-1 du code du travail)"));
assert.ok(d.clause.includes("soit 217,50 € HT"));
assert.ok(d.message.includes("18 637,50 € HT") && d.message.includes("107,11 %") && d.message.includes("contre 217,50 € HT"));
assert.ok(d.recap.includes("retard 3 h 30, pénalité 280 €"));
for (const text of [d.verdict, d.clause, d.message, d.recap, ...d.actions, ...d.controles.map((item) => item.texte)]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

const hour = run({ calcul: "entamee" });
assert.equal(hour.penGti, 50);
assert.equal(hour.penGtr, 320);
assert.equal(C(hour, "calcul").statut, "warn");

const noCap = run({ plafondPct: "0" });
assert.equal(noCap.plafondMois, null);
assert.equal(noCap.retenu, 317.5);
assert.equal(C(noCap, "plafond").statut, "bad");
assert.equal(noCap.niveau, "À renégocier");
assert.ok(noCap.clause.includes("[plafond à définir]"));

const consumed = run({ dejaMois: "200" });
assert.equal(consumed.plafondMois, 17.5);
assert.equal(consumed.retenu, 17.5);

const exhausted = run({ dejaMois: "500" });
assert.equal(exhausted.plafondMois, 0);
assert.equal(exhausted.retenu, 0);

const continu = run({ plage: "continu" });
assert.equal(continu.retardGti, 3645);
assert.equal(C(continu, "plage").statut, "warn");
assert.equal(C(continu, "feries").statut, "info");
assert.ok(continu.clause.includes("24 heures sur 24") && !continu.clause.includes("ouvrée"));

const paused = run({ suspensionHeures: "1" });
assert.equal(fmtDateHeure(paused.echGti), "lundi 18/01/2027 à 10:20");
assert.equal(paused.retardGti, 0);

const inverted = run({ gtiHeures: "10" });
assert.equal(C(inverted, "gtiGtr").statut, "bad");

const zeroDelay = run({ gtiHeures: "0" });
assert.equal(C(zeroDelay, "gtiGtr").statut, "warn");

const badPlage = run({ finPlage: "7" });
assert.equal(badPlage.plageOk, false);
assert.equal(badPlage.echGti, null);
assert.equal(C(badPlage, "plage").statut, "bad");

const missingCall = run({ appelDate: "" });
assert.equal(missingCall.appel, null);
assert.equal(C(missingCall, "horodatage").statut, "bad");
assert.equal(missingCall.retenuC, 0);

const limitsOnly = run({ arriveeDate: "", arriveeHeure: "", finDate: "", finHeure: "" });
assert.equal(limitsOnly.retardGti, null);
assert.equal(limitsOnly.total, 0);
assert.equal(C(limitsOnly, "plafondAtteint").statut, "info");
assert.equal(C(limitsOnly, "clauseClient").statut, "info");
assert.equal(limitsOnly.message.includes("ordre d'idée"), false);

const earlyArrival = run({ arriveeDate: "2027-01-14" });
assert.equal(C(earlyArrival, "horodatage").statut, "bad");
assert.equal(earlyArrival.retardGti, null);

const earlyFinish = run({ finHeure: "09:00" });
assert.equal(C(earlyFinish, "horodatage").statut, "bad");

const onTime = run({ arriveeHeure: "09:00", finHeure: "13:00" });
assert.equal(onTime.total, 0);
assert.equal(C(onTime, "plafondAtteint").statut, "ok");

const clientCap = run({ plafondClientPct: "15" });
assert.equal(clientCap.retenuC, 217.5);
assert.equal(C(clientCap, "clauseClient").statut, "ok");

const ascension = run({
  appelDate: "2027-05-05",
  appelHeure: "17:00",
  arriveeDate: "",
  arriveeHeure: "",
  finDate: "",
  finHeure: "",
});
assert.equal(fmtDateHeure(ascension.echGti), "vendredi 07/05/2027 à 09:00");

const ascensionOpen = run({
  appelDate: "2027-05-05",
  appelHeure: "17:00",
  feries: "inclus",
  arriveeDate: "",
  finDate: "",
});
assert.equal(fmtDateHeure(ascensionOpen.echGti), "jeudi 06/05/2027 à 09:00");

const saturday = run({ appelDate: "2027-01-15", appelHeure: "17:20", plage: "lunsam" });
assert.equal(fmtDateHeure(saturday.echGti), "samedi 16/01/2027 à 09:20");

const junk = run({ penaliteGti: "abc", gtiHeures: "-3", plage: "nimporte" });
assert.equal(junk.x.penaliteGti, 50);
assert.equal(junk.x.gtiHeures, 0);
assert.equal(junk.x.plage, "ouvre");

const emptyNorm = normalize({}) as { plage: string; gtiHeures: number; appelDate: string };
assert.equal(emptyNorm.plage, "ouvre");
assert.equal(emptyNorm.gtiHeures, 4);
assert.equal(emptyNorm.appelDate, "");
