import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_GARANTIE_RESTITUTION_ACOMPTE,
  BLOG_TOOL_REGIME_MACHINE_2027,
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
  MARGE_ALERTE,
  NUM_BOUNDS,
  NUM_IDS,
  SEL_IDS,
  SLUG,
  STATUT_LABELS,
  addMonths,
  computeGaranties,
  fmtDate,
  fmtEur,
  fmtJours,
  fmtPct,
  normalize,
  toDay,
  trimestres,
} from "./calculateur-garantie-restitution-acompte-bonne-execution";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_GARANTIES = "garantie-restitution-acompte-bonne-execution-premiere-demande-fournisseur-devis-b2b";
const BLOG_AVANCE = "avance-marche-public-montant-remboursement-garantie-premiere-demande-titulaire-devis-b2b";
const BLOG_GARANTIES_PATH = "/blog/garantie-restitution-acompte-bonne-execution-premiere-demande-fournisseur-devis-b2b";
const BLOG_AVANCE_PATH = "/blog/avance-marche-public-montant-remboursement-garantie-premiere-demande-titulaire-devis-b2b";
const TOOL_PATH = "/outils/calculateur-garantie-restitution-acompte-bonne-execution";
const PRIOR_TOOL = "/outils/verificateur-regime-machine-directive-reglement-2027";
const DAY = "2026-12-14";
const DAY_PATHS = [BLOG_GARANTIES_PATH, BLOG_AVANCE_PATH, TOOL_PATH];
const TOOL_TITLE =
  "Calculateur de coût des garanties de restitution d'acompte et de bonne exécution : trimestres entamés, frais d'acte, dates d'expiration demandées ou négociées";
const TOOL_TEXT =
  "Prix, acompte, bonne exécution, commission et dates d'expiration : trimestres entamés, coût demandé ou négocié, couverture du planning et clause du devis.";
const HUB_121 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_120 = "Cent vingt outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; label: string; statut: string; texte: string };
type Resultat = {
  ok: boolean;
  errs?: string[];
  graMontant?: number;
  gbeMontant?: number;
  margeEur?: number;
  graTrimDem?: number;
  graTrimNeg?: number;
  gbeTrimDem?: number;
  gbeTrimNeg?: number;
  graCoutDem?: number;
  graCoutNeg?: number;
  gbeCoutDem?: number;
  gbeCoutNeg?: number;
  totalDem?: number;
  totalNeg?: number;
  economie?: number;
  pctPrixDem: number | null;
  pctPrixNeg: number | null;
  pctMargeDem: number | null;
  pctMargeNeg: number | null;
  margeLivDem?: number;
  margeLivNeg?: number;
  gbeEcartDem?: number;
  gbeEcartNeg?: number;
  jours?: Record<string, string>;
  controles: Controle[];
  verdict: { niveau: string; texte: string };
  clause?: string;
  message?: string;
  recap?: string;
};

const run = (overrides: Record<string, string> = {}) => computeGaranties({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}

assert.equal(SLUG, "calculateur-garantie-restitution-acompte-bonne-execution");
assert.equal(BLOG_TOOL_GARANTIE_RESTITUTION_ACOMPTE, TOOL_PATH);
assert.equal(BLOG_TOOL_REGIME_MACHINE_2027, PRIOR_TOOL);
assert.equal(BLOG_POSTS[19]?.slug, BLOG_GARANTIES);
assert.equal(BLOG_POSTS[20]?.slug, BLOG_AVANCE);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_GARANTIES)?.tags, ["funnel", "relances"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_AVANCE)?.tags, ["funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_GARANTIES)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_AVANCE)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_GARANTIES)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_AVANCE)?.cover, BLOG_DEMO_SHOTS.devisListe);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_GARANTIES)?.readingMinutes, 45);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_AVANCE)?.readingMinutes, 35);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_GARANTIES)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_AVANCE)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_GARANTIES)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_AVANCE)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_GARANTIES)?.path, BLOG_GARANTIES_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_AVANCE)?.path, BLOG_AVANCE_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_GARANTIES)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_AVANCE)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_GARANTIES]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_AVANCE]?.length, 10);
assert.ok(BLOG_TOOLS.some((item) => item.href === TOOL_PATH));
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.title, TOOL_TITLE);
assert.deepEqual(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags, ["funnel", "relances"]);
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.text, TOOL_TEXT);
assert.ok(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_TOOLS.findIndex((item) => item.href === TOOL_PATH) > BLOG_TOOLS.findIndex((item) => item.href === PRIOR_TOOL));

const paths = MARKETING_ROUTES.map((route) => route.path);
for (const path of DAY_PATHS) assert.ok(paths.includes(path), path);
for (const path of DAY_PATHS) {
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.lastModified, DAY);
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.changeFrequency, "monthly");
}
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_GARANTIES_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_AVANCE_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_GARANTIES_PATH) > paths.indexOf("/outils/verificateur-regime-machine-directive-reglement-2027"));
assert.ok(paths.indexOf(BLOG_AVANCE_PATH) > paths.indexOf(BLOG_GARANTIES_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_AVANCE_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const garantiesTitle = BLOG_POSTS.find((post) => post.slug === BLOG_GARANTIES)?.title ?? "";
const avanceTitle = BLOG_POSTS.find((post) => post.slug === BLOG_AVANCE)?.title ?? "";
assert.ok(llms.includes(`${garantiesTitle} : https://www.quotebuilder.co${BLOG_GARANTIES_PATH}`));
assert.ok(llms.includes(`${avanceTitle} : https://www.quotebuilder.co${BLOG_AVANCE_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_GARANTIES_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/verificateur-regime-machine-directive-reglement-2027"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_AVANCE_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_GARANTIES_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_AVANCE_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-garantie-restitution-acompte-bonne-execution"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur de coût des garanties de restitution d'acompte et de bonne exécution"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-garantie-restitution-acompte-bonne-execution"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-regime-machine-directive-reglement-2027"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_121);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(120), HUB_120);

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

assertBlog(BLOG_GARANTIES, [
  "2321",
  "85-14.898",
  "89-19.637",
  "12-26.580",
  "24-13.364",
  "184 000 € HT",
  "55 200",
  "1 602",
  "1 270,80",
  "hypothèses d'exemple",
  "/outils/calculateur-garantie-restitution-acompte-bonne-execution",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);
assertBlog(BLOG_AVANCE, [
  "R2191-3",
  "R2191-7",
  "R2192-25",
  "420 000 € HT",
  "67 200",
  "65 %",
  "hypothèses",
  "/outils/calculateur-garantie-restitution-acompte-bonne-execution",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_GARANTIES}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_AVANCE}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("garantie-restitution-acompte-bonne-execution")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("avance-marche-public-montant-remboursement")).length, 1);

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
  for (const needle of ["garantie_restitution", "bonne_execution", "avance_marche", "precompte"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-garantie-restitution-acompte-bonne-execution.ts",
  "src/components/marketing/calculateur-garantie-restitution-acompte-bonne-execution-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-garantie-restitution-acompte-bonne-execution/page.tsx",
  "src/lib/marketing/seo-am-20261214.test.ts",
  `src/content/blog/${BLOG_GARANTIES}.md`,
  `src/content/blog/${BLOG_AVANCE}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_121, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_GARANTIES)?.title ?? "", "garanties title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_AVANCE)?.title ?? "", "avance title");
for (const slug of [BLOG_GARANTIES, BLOG_AVANCE]) {
  for (const item of BLOG_FAQ[slug] ?? []) {
    assertNoDashes(item.q, item.q);
    assertNoDashes(item.a, item.q);
  }
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-garantie-restitution-acompte-bonne-execution/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-garantie-restitution-acompte-bonne-execution-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Votre client demande une garantie bancaire de restitution d'acompte"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("Les taux de commission ne sont pas publics"));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 7);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 3);
assert.equal((componentSrc.match(/<DateField/g) ?? []).length, 7);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 13);
for (const href of [
  BLOG_GARANTIES_PATH,
  BLOG_AVANCE_PATH,
  "/blog/garantie-paiement-nouveau-client-cautionnement-garantie-autonome-devis-b2b",
  "/outils/calculateur-acompte-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Textes lus le 14 décembre 2026"));
for (const label of [
  "Les garanties",
  "Forme demandée par le client",
  "Objet de la garantie d'acompte",
  "Mainlevée prévue par le client",
  "Les montants (hypothèses d'exemple)",
  "Prix de la commande (€ HT)",
  "Acompte (% du prix)",
  "Garantie de bonne exécution (% du prix)",
  "Marge visée (% du prix)",
  "Commission de la banque (% par trimestre entamé)",
  "Frais d'acte par garantie (€)",
  "Durée de la garantie contractuelle après réception (mois)",
  "Les dates",
  "Émission de la garantie d'acompte",
  "Livraison prévue",
  "Fin de la garantie d'acompte demandée par le client",
  "Fin de la garantie d'acompte que vous proposez",
  "Réception prévue (émission de la garantie de bonne exécution)",
  "Fin de la garantie de bonne exécution demandée",
  "Fin de la garantie de bonne exécution que vous proposez",
  "Le résultat",
  "Garantie de restitution d'acompte",
  "Garantie de bonne exécution",
  "Coût de la garantie d'acompte, conditions demandées",
  "Coût de la garantie d'acompte, conditions proposées",
  "Coût de la garantie de bonne exécution, conditions demandées",
  "Coût de la garantie de bonne exécution, conditions proposées",
  "Total, conditions demandées",
  "Total, conditions proposées",
  "Écart",
  "Part du prix",
  "Part de la marge",
  "Marge entre la fin de la garantie d'acompte et la livraison",
  "Fin de la période de garantie contractuelle",
  "Le contrôle point par point",
  "La clause à reprendre dans votre devis",
  "Le message au client",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-garantie-restitution-acompte-bonne-execution.ts"), "utf8");
for (const label of [
  "Garantie autonome à première demande",
  "Garantie autonome sur demande accompagnée d'une déclaration",
  "Cautionnement (caution bancaire au sens de l'article 2288)",
]) {
  assert.ok(libSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Conforme à ce qui est négocié", warn: "À revoir", bad: "Problème", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 17);
assert.equal(Object.keys(LABEL_SETS).length, 3);
assert.equal(NUM_IDS.length, 7);
assert.equal(SEL_IDS.length, 3);
assert.deepEqual(DATE_IDS, ["graEmission", "graFinDemandee", "graFinNegociee", "livraison", "reception", "gbeFinDemandee", "gbeFinNegociee"]);
assert.deepEqual(NUM_BOUNDS.prix, [0, 100000000, "184000"]);
assert.deepEqual(NUM_BOUNDS.acompte, [0, 100, "30"]);
assert.deepEqual(NUM_BOUNDS.commission, [0, 10, "0.45"]);
assert.equal(MARGE_ALERTE, 30);
assert.equal(fmtEur(1602), "1 602,00 €");
assert.equal(fmtEur(1270.8), "1 270,80 €");
assert.equal(fmtEur(-331.2), "-331,20 €");
assert.equal(fmtPct(3.96), "3,96 %");
assert.equal(fmtJours(1), "1 jour");
assert.equal(fmtJours(15), "15 jours");
assert.equal(toDay("2028-02-30"), null);
assert.equal(toDay("2027-02-29"), null);
assert.equal(toDay(""), null);
assert.equal(fmtDate(toDay("2027-01-29") ?? 0), "vendredi 29 janvier 2027");
assert.equal(fmtDate(toDay("2027-06-29") ?? 0), "mardi 29 juin 2027");
assert.equal(fmtDate(toDay("2028-07-02") ?? 0), "dimanche 2 juillet 2028");
assert.equal(fmtDate(addMonths(toDay("2027-07-02") ?? 0, 12)), "dimanche 2 juillet 2028");
assert.equal(trimestres(toDay("2027-11-30"), toDay("2028-02-28")), 1);
assert.equal(trimestres(toDay("2027-11-30"), toDay("2028-02-29")), 2);
assert.equal(trimestres(toDay("2027-02-01"), toDay("2027-01-31")), null);

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.graMontant, 55200);
assert.equal(d.gbeMontant, 18400);
assert.equal(d.margeEur, 40480);
assert.deepEqual([d.graTrimDem, d.graTrimNeg, d.gbeTrimDem, d.gbeTrimNeg], [3, 2, 6, 5]);
assert.deepEqual([d.graCoutDem, d.graCoutNeg, d.gbeCoutDem, d.gbeCoutNeg], [925.2, 676.8, 676.8, 594]);
assert.deepEqual([d.totalDem, d.totalNeg, d.economie], [1602, 1270.8, 331.2]);
assert.deepEqual([d.pctPrixDem, d.pctPrixNeg, d.pctMargeDem, d.pctMargeNeg], [0.87, 0.69, 3.96, 3.14]);
assert.deepEqual([d.margeLivNeg, d.margeLivDem, d.gbeEcartNeg, d.gbeEcartDem], [15, 108, 31, 182]);
assert.equal(d.jours?.finGarantie, "dimanche 2 juillet 2028");
assert.equal(d.verdict.niveau, "warn");
assert.deepEqual(
  d.controles.map((item) => item.id + ":" + item.statut),
  ["montant:info", "forme:warn", "graNeg:warn", "graDem:info", "gbeNeg:ok", "gbeDem:warn", "objet:ok", "mainlevee:ok"],
);
assert.ok((d.verdict.texte ?? "").includes("1 270,80 €") && (d.verdict.texte ?? "").includes("1 602,00 €"));
assert.ok((d.clause ?? "").includes("55 200,00 €") && (d.clause ?? "").includes("mardi 29 juin 2027") && (d.clause ?? "").includes("18 400,00 €"));
assert.ok((d.recap ?? "").includes("3 + 6 trimestres, 1 602,00 € (0,87 % du prix, 3,96 % de la marge)"));
assert.ok((d.recap ?? "").includes("2 + 5 trimestres, 1 270,80 €") && (d.recap ?? "").includes("Écart : 331,20 €"));
for (const text of [d.verdict.texte, d.clause ?? "", d.message ?? "", d.recap ?? "", ...d.controles.map((item) => item.texte)]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

const delayedKeep = run({ graFinNegociee: "2027-09-30", livraison: "2027-08-09", reception: "2027-08-27" });
assert.equal(delayedKeep.graTrimNeg, 3);
assert.equal(delayedKeep.graCoutNeg, 925.2);
assert.equal(delayedKeep.margeLivNeg, 52);
assert.equal(C(delayedKeep, "graNeg").statut, "ok");

const delayed = run({ livraison: "2027-08-09", reception: "2027-08-27" });
assert.equal(C(delayed, "graNeg").statut, "bad");
assert.equal(delayed.margeLivNeg, -41);
assert.equal(delayed.verdict.niveau, "bad");

assert.equal(C(run({ forme: "cautionnement" }), "forme").statut, "ok");
assert.equal(C(run({ forme: "justifiee" }), "forme").statut, "info");
assert.equal(C(run({ objet: "large" }), "objet").statut, "warn");
assert.equal(C(run({ mainlevee: "non" }), "mainlevee").statut, "warn");
assert.equal((run({ mainlevee: "non" }).clause ?? "").includes("mainlevée"), false);
assert.ok((run({ objet: "large" }).clause ?? "").includes("les obligations du fournisseur"));

const okAll = run({ forme: "cautionnement", graFinNegociee: "2027-07-30", gbeFinDemandee: "2028-07-15", graFinDemandee: "2027-07-30" });
assert.equal(okAll.verdict.niveau, "ok");

const shortGbe = run({ gbeFinNegociee: "2028-06-30" });
assert.equal(C(shortGbe, "gbeNeg").statut, "bad");
assert.equal(shortGbe.gbeEcartNeg, -2);
assert.equal(C(run({ gbeFinNegociee: "2028-08-02" }), "gbeNeg").statut, "ok");
assert.equal(C(run({ gbeFinNegociee: "2028-08-03" }), "gbeNeg").statut, "warn");
assert.equal(C(run({ graFinNegociee: "2027-07-13" }), "graNeg").statut, "warn");
assert.equal(C(run({ graFinNegociee: "2027-07-14" }), "graNeg").statut, "ok");

assert.equal(run({ graFinNegociee: "2027-04-28" }).graTrimNeg, 1);
assert.equal(run({ graFinNegociee: "2027-04-29" }).graTrimNeg, 2);
assert.equal(run({ graFinNegociee: "2027-01-29" }).graTrimNeg, 1);

const zeroPrix = run({ prix: "0" });
assert.equal(zeroPrix.ok, true);
assert.equal(zeroPrix.pctPrixDem, null);
assert.equal(zeroPrix.totalDem, 360);
assert.equal(run({ marge: "0" }).pctMargeDem, null);

for (const [k, v] of [
  ["prix", "-1"],
  ["prix", "abc"],
  ["acompte", "101"],
  ["commission", "11"],
  ["frais", ""],
  ["dureeMois", "1.5"],
  ["dureeMois", "121"],
  ["graEmission", "2027-02-30"],
  ["livraison", "14/06/2027"],
  ["reception", ""],
] as const) {
  const invalid = run({ [k]: v });
  assert.equal(invalid.ok, false, `${k}=${v}`);
  assert.ok(invalid.errs?.includes(k), `${k}=${v}`);
  assert.equal(BAD.test(invalid.verdict.texte), false);
}
assert.equal(run({ graFinNegociee: "2027-01-28" }).ok, false);
assert.equal(run({ reception: "2027-06-13" }).ok, false);
assert.equal(run({ gbeFinDemandee: "2027-07-01" }).ok, false);
assert.equal(C(run({ forme: "inconnue" }), "forme").statut, "warn");
assert.equal(run({ prix: "184000,5" }).graMontant, 55200.15);

const emptyNorm = normalize({}) as unknown as { v: { forme: string; objet: string; prix: number | null } };
assert.equal(emptyNorm.v.forme, "premiere_demande");
assert.equal(emptyNorm.v.objet, "acompte_seul");
assert.equal(emptyNorm.v.prix, null);
