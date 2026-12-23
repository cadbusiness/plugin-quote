import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_AVIS_PENALITE_LOGISTIQUE,
  BLOG_TOOL_PLAN_PAIEMENT_ECHELONNE,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  DATE_IDS,
  DEFAULTS,
  LABEL_SETS,
  NUM_BOUNDS,
  NUM_IDS,
  SEL_IDS,
  SLUG,
  STATUT_LABELS,
  compute,
  fmtC,
  fmtDate,
  fmtPct,
  toDay,
  unAnAvant,
} from "./verificateur-avis-penalite-logistique-distributeur";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_PENALITES = "penalites-logistiques-distributeur-article-l441-17-plafond-deduction-d-office-fournisseur-devis-b2b";
const BLOG_IMPAYE = "facture-impayee-entre-commercants-recouvrement-creances-commerciales-incontestees-ou-injonction-de-payer-devis-b2b";
const BLOG_PENALITES_PATH = "/blog/penalites-logistiques-distributeur-article-l441-17-plafond-deduction-d-office-fournisseur-devis-b2b";
const BLOG_IMPAYE_PATH = "/blog/facture-impayee-entre-commercants-recouvrement-creances-commerciales-incontestees-ou-injonction-de-payer-devis-b2b";
const TOOL_PATH = "/outils/verificateur-avis-penalite-logistique-distributeur";
const PRIOR_TOOL = "/outils/simulateur-plan-paiement-echelonne-client-en-retard";
const DAY = "2026-12-16";
const DAY_PATHS = [BLOG_PENALITES_PATH, BLOG_IMPAYE_PATH, TOOL_PATH];
const TOOL_TITLE =
  "Vérificateur d'avis de pénalité logistique : plafond de 2 %, délai d'un an, preuves, rupture de stock, déduction d'office et réponse au distributeur";
const TOOL_TEXT =
  "Valeur commandée, manquants, retards, dates et contenu de l'avis : plafond de 2 %, délai d'un an, montant défendable et dix contrôles.";
const HUB_125 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_124 = "Cent vingt-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { label: string; statut: string; texte: string };
type Resultat = {
  ok: boolean;
  valeurC?: number;
  plafondC?: number;
  avisC?: number;
  depassementC?: number;
  partManqDeclC?: number;
  retardsTotalC?: number;
  ancienC?: number;
  partManqReelC?: number;
  retardsRetenusC?: number;
  limiteAn?: number;
  tropAncien?: boolean;
  maxC?: number;
  justifieC?: number;
  restitutionC?: number;
  apresAccordC?: number;
  nbPoints?: number;
  controles: Controle[];
  verdict: { niveau: string; texte: string };
  reponse?: string;
  clause?: string;
  recap?: string;
  v?: { client: string };
};

const run = (overrides: Record<string, string> = {}) => compute({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
function C(result: Resultat, label: string) {
  const item = result.controles.find((row) => row.label === label);
  assert.ok(item, label);
  return item;
}

assert.equal(SLUG, "verificateur-avis-penalite-logistique-distributeur");
assert.equal(BLOG_TOOL_AVIS_PENALITE_LOGISTIQUE, TOOL_PATH);
assert.equal(BLOG_TOOL_PLAN_PAIEMENT_ECHELONNE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[13]?.slug, BLOG_PENALITES);
assert.equal(BLOG_POSTS[14]?.slug, BLOG_IMPAYE);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_PENALITES)?.tags, ["catalogue", "relances"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.tags, ["funnel", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PENALITES)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PENALITES)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.cover, BLOG_DEMO_SHOTS.devisListe);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PENALITES)?.readingMinutes, 34);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.readingMinutes, 32);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PENALITES)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PENALITES)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PENALITES)?.path, BLOG_PENALITES_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.path, BLOG_IMPAYE_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_PENALITES)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_PENALITES]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_IMPAYE]?.length, 10);
assert.ok(BLOG_TOOLS.some((item) => item.href === TOOL_PATH));
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.title, TOOL_TITLE);
assert.deepEqual(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags, ["catalogue", "relances"]);
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.text, TOOL_TEXT);
assert.ok(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_TOOLS.findIndex((item) => item.href === TOOL_PATH) > BLOG_TOOLS.findIndex((item) => item.href === PRIOR_TOOL));

const paths = MARKETING_ROUTES.map((route) => route.path);
for (const path of DAY_PATHS) assert.ok(paths.includes(path), path);
for (const path of DAY_PATHS) {
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.lastModified, DAY);
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.changeFrequency, "monthly");
}
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_PENALITES_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_IMPAYE_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_PENALITES_PATH) > paths.indexOf("/outils/simulateur-plan-paiement-echelonne-client-en-retard"));
assert.ok(paths.indexOf(BLOG_IMPAYE_PATH) > paths.indexOf(BLOG_PENALITES_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_IMPAYE_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const penalitesTitle = BLOG_POSTS.find((post) => post.slug === BLOG_PENALITES)?.title ?? "";
const impayeTitle = BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.title ?? "";
assert.ok(llms.includes(`${penalitesTitle} : https://www.quotebuilder.co${BLOG_PENALITES_PATH}`));
assert.ok(llms.includes(`${impayeTitle} : https://www.quotebuilder.co${BLOG_IMPAYE_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PENALITES_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/simulateur-plan-paiement-echelonne-client-en-retard"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_IMPAYE_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PENALITES_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_IMPAYE_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-avis-penalite-logistique-distributeur"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur d'avis de pénalité logistique"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-avis-penalite-logistique-distributeur"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/simulateur-plan-paiement-echelonne-client-en-retard"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_125);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(124), HUB_124);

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

assertBlog(BLOG_PENALITES, [
  "L441-17",
  "L441-3",
  "2024-1087",
  "1 728,00",
  "2 270",
  "1 110,00",
  "86 400",
  "hypothèses d'exemple",
  "/outils/verificateur-avis-penalite-logistique-distributeur",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);
assertBlog(BLOG_IMPAYE, [
  "L126-1",
  "2026-307",
  "7 344,00",
  "7 531,28",
  "33,47",
  "hypothèses d'exemple",
  "/outils/verificateur-avis-penalite-logistique-distributeur",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_PENALITES}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_IMPAYE}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("penalites-logistiques-distributeur")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("facture-impayee-entre-commercants")).length, 1);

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
  for (const needle of ["penalite_logistique", "l441_17", "creance_incontestee", "avis_penalite"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/verificateur-avis-penalite-logistique-distributeur.ts",
  "src/components/marketing/verificateur-avis-penalite-logistique-distributeur-calculator.tsx",
  "src/app/(marketing)/outils/verificateur-avis-penalite-logistique-distributeur/page.tsx",
  "src/lib/marketing/seo-am-20261216.test.ts",
  `src/content/blog/${BLOG_PENALITES}.md`,
  `src/content/blog/${BLOG_IMPAYE}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_125, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_PENALITES)?.title ?? "", "penalites title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_IMPAYE)?.title ?? "", "impaye title");
for (const slug of [BLOG_PENALITES, BLOG_IMPAYE]) {
  for (const item of BLOG_FAQ[slug] ?? []) {
    assertNoDashes(item.q, item.q);
    assertNoDashes(item.a, item.q);
  }
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-avis-penalite-logistique-distributeur/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-avis-penalite-logistique-distributeur-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Le distributeur vous envoie un avis de pénalité"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 12);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 9);
assert.equal((componentSrc.match(/<DateField/g) ?? []).length, 2);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 8);
for (const href of [
  BLOG_PENALITES_PATH,
  BLOG_IMPAYE_PATH,
  "/blog/compensation-creances-deduction-facture-devis-b2b",
  "/blog/tolerance-quantite-livree-surplus-manquant-facturation-devis-b2b",
  "/blog/delai-livraison-penalites-retard-execution-devis-b2b",
  "/outils/calculateur-tolerance-quantite-livree",
  "/outils/verificateur-compensation-creances",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Textes lus le 16 décembre 2026"));
for (const label of [
  "Les montants de l'avis",
  "Valeur des produits commandés de la catégorie sur la période (€ HT)",
  "Manquants déclarés par le distributeur (€ HT)",
  "Manquants réels selon vos bons de livraison signés (€ HT)",
  "Pénalité sur les manquants prévue au contrat (% de leur valeur)",
  "Taux de service convenu (%)",
  "Nombre de retards facturés",
  "Pénalité par retard (€)",
  "Dont retards dus à une circonstance indépendante",
  "Montant réclamé pour l'incident le plus ancien (€)",
  "Date de cet incident",
  "Date de l'avis de pénalité",
  "Paiement et déduction",
  "Somme déjà déduite de vos factures (€)",
  "Délai de paiement de la pénalité exigé (jours)",
  "Délai de paiement que le distributeur applique à vos factures (jours)",
  "Ce que contient l'avis",
  "Votre client",
  "Convention logistique",
  "Tolérance",
  "Preuves jointes",
  "Ruptures de stock",
  "Préjudice écrit",
  "Effet des retards",
  "Force majeure",
  "Refus ou retour de marchandises",
  "Le résultat",
  "Plafond légal",
  "Total réclamé par l'avis",
  "Taux de service",
  "Délai d'un an",
  "Montant maximal défendable",
  "Montant justifié en l'état",
  "Déduction d'office à restituer",
  "Solde à reverser après accord écrit",
  "Le contrôle point par point",
  "La réponse au distributeur",
  "La clause à proposer pour la convention logistique",
  "Récapitulatif pour la note interne",
]) {
  assert.ok(componentSrc.includes(label), label);
}
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/verificateur-avis-penalite-logistique-distributeur.ts"), "utf8");
for (const label of [
  "Distributeur (enseigne, magasins, centrale d'achat de détaillants)",
  "Grossiste au sens de l'article L441-1-2",
  "Convention logistique écrite, distincte de la convention annuelle",
  "L'avis n'apporte ni la preuve du manquement ni celle du préjudice",
]) {
  assert.ok(libSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Rien à signaler", warn: "À vérifier", bad: "À contester", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 23);
assert.equal(Object.keys(LABEL_SETS).length, 9);
assert.equal(NUM_IDS.length, 12);
assert.equal(SEL_IDS.length, 9);
assert.deepEqual(DATE_IDS, ["dateAvis", "dateAncien"]);
assert.deepEqual(NUM_BOUNDS.valeur, [0.01, 100000000, "86400"]);
assert.deepEqual(NUM_BOUNDS.seuil, [0, 100, "98.5"]);
assert.deepEqual(NUM_BOUNDS.nbRetards, [0, 1000, "4"]);
assert.equal(fmtC(123456789), "1 234 567,89 €");
assert.equal(fmtC(-5), "-0,05 €");
assert.equal(fmtC(0), "0,00 €");
assert.equal(toDay("2026-02-30"), null);
assert.equal(toDay("2027-02-29"), null);
assert.equal(toDay(""), null);
assert.equal(fmtDate(toDay("2026-12-03") ?? 0), "jeudi 3 décembre 2026");
assert.equal(fmtDate(unAnAvant(toDay("2028-02-29") ?? 0)), "dimanche 28 février 2027");
assert.equal(fmtPct(8640000 - 370000, 8640000), "95,72 %");
assert.equal(fmtPct(8640000 - 430000, 8640000), "95,02 %");

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.plafondC, 172800);
assert.equal(d.avisC, 227000);
assert.equal(d.depassementC, 54200);
assert.equal(d.partManqDeclC, 129000);
assert.equal(d.retardsTotalC, 60000);
assert.equal(d.ancienC, 38000);
assert.equal(d.partManqReelC, 111000);
assert.equal(d.retardsRetenusC, 45000);
assert.equal(d.maxC, 111000);
assert.equal(d.justifieC, 0);
assert.equal(d.restitutionC, 227000);
assert.equal(d.apresAccordC, 116000);
assert.equal(fmtDate(d.limiteAn ?? 0), "mercredi 3 décembre 2025");
assert.equal(d.tropAncien, true);
assert.equal(d.nbPoints, 7);
assert.equal(d.verdict.niveau, "bad");
assert.equal(
  d.verdict.texte,
  "7 point(s) à contester ou à vérifier dans cet avis. Montant maximal défendable : 1 110,00 € (plafond légal 1 728,00 €). Déduction d'office à restituer : 2 270,00 €.",
);
assert.ok((d.reponse ?? "").includes("95,72 %") && (d.reponse ?? "").includes("1 728,00 €") && (d.reponse ?? "").includes("mardi 30 septembre 2025"));
assert.ok((d.recap ?? "").includes("solde à reverser 1 160,00 €"));
assert.equal(d.controles.length, 10);
for (const text of [d.verdict.texte, d.reponse ?? "", d.clause ?? "", d.recap ?? "", ...d.controles.map((item) => item.texte)]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

const grossiste = run({ client: "grossiste" });
assert.equal(grossiste.maxC, 111000 + 45000 + 38000);
assert.equal(grossiste.restitutionC, 0);
assert.equal(C(grossiste, "Champ d'application").statut, "info");

assert.equal(run({ preuves: "toutes", rupture: "oui" }).justifieC, 111000);
assert.equal(run({ prejudice: "oui" }).maxC, 156000);
assert.equal(run({ forceMajeure: "oui" }).maxC, 0);
assert.equal(run({ manquantsReels: "1000" }).partManqReelC, 0);
assert.equal(run({ valeur: "10000", manquantsDeclares: "150", manquantsReels: "150" }).partManqReelC, 0);
assert.equal(run({ valeur: "10000", manquantsDeclares: "150.01", manquantsReels: "150.01" }).partManqReelC, 4500);
assert.equal(run({ dateAncien: "2025-12-03" }).tropAncien, false);
assert.equal(run({ dateAncien: "2025-12-02" }).tropAncien, true);

assert.equal(C(run({ convention: "annuelle" }), "Champ d'application et convention").statut, "warn");
assert.equal(C(run({ convention: "aucune" }), "Champ d'application et convention").statut, "bad");
assert.equal(C(run({ marge: "non" }), "Marge d'erreur").statut, "bad");
assert.equal(C(run({ preuves: "manquement" }), "Preuves jointes à l'avis").statut, "warn");
assert.equal(C(run({ preuves: "toutes" }), "Preuves jointes à l'avis").statut, "ok");
assert.equal(C(run({ rupture: "oui" }), "Rupture de stock ou préjudice écrit").statut, "ok");
assert.equal(C(run({ rupture: "non" }), "Rupture de stock ou préjudice écrit").statut, "bad");
assert.equal(C(run({ retardsExcuses: "0" }), "Circonstances indépendantes et force majeure").statut, "ok");
assert.equal(C(run({ forceMajeure: "oui" }), "Circonstances indépendantes et force majeure").statut, "bad");
assert.equal(C(run({ deduction: "0" }), "Déduction d'office").statut, "ok");
assert.equal(C(run({ delaiDemande: "45" }), "Délai de paiement exigé").statut, "ok");
assert.equal(C(run({ retour: "motif" }), "Refus ou retour de marchandises").statut, "ok");
assert.equal(C(run({ retour: "autre" }), "Refus ou retour de marchandises").statut, "bad");
assert.equal(C(run({ client: "grossiste", retour: "autre" }), "Refus ou retour de marchandises").statut, "warn");

const toutOk = run({
  preuves: "toutes",
  rupture: "oui",
  retardsRupture: "oui",
  retardsExcuses: "0",
  deduction: "0",
  delaiDemande: "45",
  dateAncien: "2026-01-15",
  ancienMontant: "0",
  manquantsDeclares: "1000",
  manquantsReels: "1000",
  nbRetards: "0",
});
assert.equal(toutOk.verdict.niveau, "ok");
assert.ok((toutOk.verdict.texte ?? "").startsWith("Rien à contester dans cet avis au vu de vos réponses."));

for (const [k, v] of [
  ["valeur", "0"],
  ["valeur", "abc"],
  ["manquantsReels", "-1"],
  ["nbRetards", "2.5"],
  ["tauxPen", "101"],
  ["seuil", ""],
  ["delaiDemande", "400"],
  ["dateAvis", "2026-02-30"],
  ["dateAncien", ""],
] as const) {
  const invalid = run({ [k]: v });
  assert.equal(invalid.ok, false, `${k}=${v}`);
  assert.equal(invalid.verdict.niveau, "bad");
  assert.equal(BAD.test(invalid.verdict.texte), false);
}
assert.equal(run({ manquantsDeclares: "90000" }).ok, false);
assert.equal(run({ retardsExcuses: "5" }).ok, false);
assert.equal(run({ client: "inconnu" }).v?.client, "distributeur");
assert.equal(run({ valeur: "86400,00" }).valeurC, 8640000);
