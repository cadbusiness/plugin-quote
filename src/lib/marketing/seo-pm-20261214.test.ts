import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_COUT_ESSAI_PRET_MATERIEL,
  BLOG_TOOL_GARANTIE_RESTITUTION_ACOMPTE,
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
  MARGE_BAD,
  MARGE_WARN,
  NUM_BOUNDS,
  NUM_IDS,
  SEL_IDS,
  SLUG,
  STATUT_LABELS,
  computeEssai,
  fmtDate,
  fmtEur,
  fmtJours,
  fmtPct,
  fmtSem,
  normalize,
  semainesEntamees,
  toDay,
} from "./calculateur-cout-essai-pret-materiel-demonstration";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "pret-materiel-essai-demonstration-vente-a-l-essai-pret-a-usage-devis-b2b";
const BLOG_PATH = "/blog/pret-materiel-essai-demonstration-vente-a-l-essai-pret-a-usage-devis-b2b";
const TOOL_PATH = "/outils/calculateur-cout-essai-pret-materiel-demonstration";
const PRIOR_TOOL = "/outils/calculateur-garantie-restitution-acompte-bonne-execution";
const DAY = "2026-12-14";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE =
  "Calculateur du coût d'un essai de matériel avant commande : prêt, location d'essai ou vente à l'essai, coût par commande gagnée et points à écrire";
const TOOL_TEXT =
  "Prix, marge, machine de démonstration, transport, heures, usure, loyer et transformation : coût par commande gagnée, dates, régime, casse, assurance et clause du devis.";
const HUB_122 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_121 = "Cent vingt et un outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { label: string; statut: string; texte: string };
type Resultat = {
  ok: boolean;
  errs?: string[];
  joursPrevus?: number;
  semPrevues?: number;
  joursDep?: number;
  semDep?: number;
  heuresCout?: number;
  decote?: number;
  coutDirect?: number;
  partPrevue?: number;
  partDep?: number;
  participation?: number;
  netGagne?: number;
  netPerdu?: number;
  attendu?: number;
  parCommande?: number;
  parCommandeGratuit?: number;
  ca?: number;
  margeEur?: number;
  pctCa: number | null;
  pctCaGratuit: number | null;
  pctMarge: number | null;
  pctMargeGratuit: number | null;
  risque?: string;
  jours?: Record<string, string>;
  controles: Controle[];
  verdict: { niveau: string; texte: string };
  clause?: string;
  message?: string;
  recap?: string;
  v?: { regime: string };
};

const run = (overrides: Record<string, string> = {}) => computeEssai({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
function C(result: Resultat, label: string) {
  const item = result.controles.find((row) => row.label === label);
  assert.ok(item, label);
  return item;
}

assert.equal(SLUG, "calculateur-cout-essai-pret-materiel-demonstration");
assert.equal(BLOG_TOOL_COUT_ESSAI_PRET_MATERIEL, TOOL_PATH);
assert.equal(BLOG_TOOL_GARANTIE_RESTITUTION_ACOMPTE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[18]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["funnel", "relances"]);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf("/outils/calculateur-garantie-restitution-acompte-bonne-execution"));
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
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/calculateur-garantie-restitution-acompte-bonne-execution"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-cout-essai-pret-materiel-demonstration"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur du coût d'un essai de matériel avant commande"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-cout-essai-pret-materiel-demonstration"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-garantie-restitution-acompte-bonne-execution"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_122);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(121), HUB_121);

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

assertBlog(BLOG_SLUG, [
  "1875",
  "1588",
  "96-19.611",
  "89-13.817",
  "92-17.718",
  "94-19.766",
  "10 755",
  "4 265",
  "hypothèses d'exemple",
  "/outils/calculateur-cout-essai-pret-materiel-demonstration",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("pret-materiel-essai-demonstration")).length, 1);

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
  for (const needle of ["pret_materiel", "machine_pretee", "fiche_essai", "loyer_essai"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-cout-essai-pret-materiel-demonstration.ts",
  "src/components/marketing/calculateur-cout-essai-pret-materiel-demonstration-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-cout-essai-pret-materiel-demonstration/page.tsx",
  "src/lib/marketing/seo-pm-20261214.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_122, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "", "blog title");
for (const item of BLOG_FAQ[BLOG_SLUG] ?? []) {
  assertNoDashes(item.q, item.q);
  assertNoDashes(item.a, item.q);
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-cout-essai-pret-materiel-demonstration/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-cout-essai-pret-materiel-demonstration-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Un client veut essayer votre machine avant de commander"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("Le taux de transformation, l'usure et le loyer sont à remplacer par vos propres chiffres."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 11);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 5);
assert.equal((componentSrc.match(/<DateField/g) ?? []).length, 4);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 12);
for (const href of [
  BLOG_PATH,
  "/blog/bon-a-tirer-bat-validation-avant-production-devis-b2b",
  "/blog/stock-consignation-depot-chez-client-propriete-inventaire-devis-b2b",
  "/secteurs/funnel-devis-location-materiel-btp",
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
  "Le cadre de l'essai",
  "Régime de l'essai",
  "Prix de la commande écrit avant l'essai",
  "Assurance pendant l'essai",
  "Loyer d'essai déduit si commande",
  "Réponse du client",
  "Les montants (hypothèses d'exemple)",
  "Prix unitaire de la machine (€ HT)",
  "Nombre de machines espérées",
  "Marge visée (% du prix)",
  "Valeur de la machine de démonstration écrite dans la fiche (€ HT)",
  "Transport aller et retour (€ HT)",
  "Heures de mise en service, formation et suivi",
  "Coût horaire (€)",
  "Usure et décote de la machine par semaine (€)",
  "Consommables et pièces d'usure (€)",
  "Loyer d'essai par semaine entamée (€ HT, 0 si gratuit)",
  "Part des essais qui finissent en commande (%)",
  "Les dates",
  "Livraison et début de l'essai",
  "Fin de l'essai prévue",
  "Retour effectif de la machine",
  "Date de la réponse écrite du client",
  "Le résultat",
  "Durée prévue",
  "Dépassement",
  "Coût direct de l'essai",
  "Participation facturée au client",
  "Coût net si le client commande",
  "Coût net si le client refuse",
  "Coût attendu par essai",
  "Coût par commande gagnée",
  "Part de la commande espérée",
  "Part de la marge",
  "Date limite de réponse du client",
  "Perte ou casse : la règle par défaut",
  "Le contrôle point par point",
  "La clause à reprendre dans votre devis",
  "Le message au client",
  "Récapitulatif pour la note interne",
]) {
  assert.ok(componentSrc.includes(label), label);
}
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-cout-essai-pret-materiel-demonstration.ts"), "utf8");
for (const label of [
  "Location d'essai, loyer déductible en cas de commande",
  "Prêt à usage gratuit (articles 1875 à 1891)",
  "Vente à l'essai (article 1588)",
]) {
  assert.ok(libSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Rien à signaler", warn: "À revoir", bad: "Problème", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 20);
assert.equal(Object.keys(LABEL_SETS).length, 5);
assert.equal(NUM_IDS.length, 11);
assert.equal(SEL_IDS.length, 5);
assert.deepEqual(DATE_IDS, ["debut", "fin", "retour", "dateDecision"]);
assert.deepEqual(NUM_BOUNDS.prixUnitaire, [0, 100000000, "23500"]);
assert.deepEqual(NUM_BOUNDS.quantite, [1, 100000, "4"]);
assert.deepEqual(NUM_BOUNDS.transformation, [1, 100, "40"]);
assert.equal(MARGE_WARN, 15);
assert.equal(MARGE_BAD, 30);
assert.equal(fmtEur(4265), "4 265,00 €");
assert.equal(fmtEur(10755), "10 755,00 €");
assert.equal(fmtEur(-0.001), "0,00 €");
assert.equal(fmtPct(18.91), "18,91 %");
assert.equal(fmtJours(1), "1 jour");
assert.equal(fmtJours(14), "14 jours");
assert.equal(fmtSem(1), "1 semaine entamée");
assert.equal(fmtSem(4), "4 semaines entamées");
assert.equal(semainesEntamees(26), 4);
assert.equal(semainesEntamees(28), 4);
assert.equal(semainesEntamees(29), 5);
assert.equal(toDay("2027-02-30"), null);
assert.equal(toDay("2027-02-29"), null);
assert.equal(toDay(""), null);
assert.equal(fmtDate(toDay("2027-01-11") ?? 0), "lundi 11 janvier 2027");
assert.equal(fmtDate(toDay("2027-02-05") ?? 0), "vendredi 5 février 2027");
assert.equal(fmtDate(toDay("2027-03-07") ?? 0), "dimanche 7 mars 2027");

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.joursPrevus, 26);
assert.equal(d.semPrevues, 4);
assert.equal(d.joursDep, 14);
assert.equal(d.semDep, 2);
assert.equal(d.heuresCout, 702);
assert.equal(d.decote, 2100);
assert.equal(d.coutDirect, 4302);
assert.equal(d.partPrevue, 2360);
assert.equal(d.partDep, 1180);
assert.equal(d.participation, 3540);
assert.equal(d.netGagne, 3122);
assert.equal(d.netPerdu, 762);
assert.equal(d.attendu, 1706);
assert.equal(d.parCommande, 4265);
assert.equal(d.parCommandeGratuit, 10755);
assert.equal(d.ca, 94000);
assert.equal(d.margeEur, 22560);
assert.equal(d.pctCa, 4.54);
assert.equal(d.pctCaGratuit, 11.44);
assert.equal(d.pctMarge, 18.91);
assert.equal(d.pctMargeGratuit, 47.67);
assert.equal(d.verdict.niveau, "warn");
assert.ok((d.verdict.texte ?? "").startsWith("2 point(s) à revoir"));
assert.equal(d.jours?.debut, "lundi 11 janvier 2027");
assert.equal(d.jours?.fin, "vendredi 5 février 2027");
assert.equal(d.jours?.retour, "vendredi 19 février 2027");
assert.equal(d.jours?.dateDecision, "lundi 22 février 2027");
assert.deepEqual(
  d.controles.map((item) => item.label + ":" + item.statut),
  [
    "Régime de l'essai:info",
    "Prix fixé avant l'essai:ok",
    "Gratuité et loyer:ok",
    "Durée de l'essai:ok",
    "Retour de la machine:warn",
    "Réponse du client:ok",
    "Perte ou casse:ok",
    "Usure:ok",
    "Poids sur la marge:warn",
    "Essai gratuit (comparaison):info",
  ],
);
assert.ok((d.clause ?? "").includes("dimanche 7 mars 2027"));
assert.ok((d.clause ?? "").includes("19 800,00 €") && (d.clause ?? "").includes("590,00 €"));
assert.ok((d.recap ?? "").includes("4 265,00 €") && (d.recap ?? "").includes("10 755,00 €"));
for (const text of [d.verdict.texte, d.clause ?? "", d.message ?? "", d.recap ?? "", d.risque ?? "", ...d.controles.map((item) => item.texte)]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

const pret = run({ regime: "pret_usage", loyerSemaine: "0" });
assert.equal(pret.participation, 0);
assert.equal(pret.netGagne, 4302);
assert.equal(pret.attendu, 4302);
assert.equal(pret.parCommande, 10755);
assert.equal(pret.pctMarge, 47.67);
assert.equal(pret.verdict.niveau, "bad");
assert.ok((pret.risque ?? "").includes("article 1883") && (pret.risque ?? "").includes("19 800,00 €"));
assert.ok(C(pret, "Retour de la machine").texte.includes("article 1881"));

const venteSilence = run({ regime: "vente_essai", decision: "aucune" });
assert.equal(venteSilence.verdict.niveau, "bad");
assert.ok(C(venteSilence, "Réponse du client").texte.includes("96-19.611"));
assert.equal(C(run({ regime: "vente_essai", decision: "refus", dateDecision: "2027-02-04" }), "Réponse du client").statut, "ok");
assert.equal(C(run({ regime: "vente_essai", decision: "refus", dateDecision: "2027-02-06" }), "Réponse du client").statut, "bad");
const venteAvant = run({ regime: "vente_essai", decision: "refus", dateDecision: "2027-01-08" });
assert.equal(C(venteAvant, "Réponse du client").statut, "warn");
assert.ok(C(venteAvant, "Réponse du client").texte.includes("89-13.817"));
const venteSansPrix = run({ regime: "vente_essai", prixFixe: "non" });
assert.equal(C(venteSansPrix, "Prix fixé avant l'essai").statut, "bad");
assert.ok(C(venteSansPrix, "Prix fixé avant l'essai").texte.includes("92-17.718"));
assert.ok((venteSilence.clause ?? "").includes("94 000,00 €") && (venteSilence.clause ?? "").includes("à défaut de refus écrit"));
assert.ok((venteSilence.risque ?? "").includes("1304-6"));

const retourHeure = run({ retour: "2027-02-05" });
assert.equal(retourHeure.joursDep, 0);
assert.equal(retourHeure.semDep, 0);
assert.equal(retourHeure.partDep, 0);
assert.equal(retourHeure.decote, 1400);
assert.equal(retourHeure.coutDirect, 3602);

assert.equal(run({ fin: "2027-02-07", retour: "2027-02-07" }).semPrevues, 4);
assert.equal(run({ fin: "2027-02-08", retour: "2027-02-08" }).semPrevues, 5);
assert.equal(run({ retour: "2027-02-06" }).semDep, 1);
assert.equal(run({ retour: "2027-02-12" }).semDep, 1);
assert.equal(run({ retour: "2027-02-13" }).semDep, 2);
assert.equal(run({ debut: "2027-01-11", fin: "2027-01-11", retour: "2027-01-11" }).semPrevues, 1);
assert.equal(C(run({ fin: "2027-03-08", retour: "2027-03-08" }), "Durée de l'essai").statut, "warn");
assert.equal(C(run({ fin: "2027-03-07", retour: "2027-03-07" }), "Durée de l'essai").statut, "ok");
assert.equal(run({ deductible: "non" }).netGagne, 762);

assert.equal(C(run({ regime: "location_essai", loyerSemaine: "0" }), "Gratuité et loyer").statut, "warn");
assert.equal(C(run({ regime: "pret_usage", loyerSemaine: "590" }), "Gratuité et loyer").statut, "warn");
assert.equal(C(run({ assurance: "non_prevu" }), "Perte ou casse").statut, "warn");
assert.equal(C(run({ decoteSemaine: "0" }), "Usure").statut, "warn");
assert.equal(C(run({ decision: "aucune" }), "Réponse du client").statut, "warn");
assert.equal(run({ marge: "0" }).pctMarge, null);
assert.equal(run({ prixUnitaire: "0" }).pctCa, null);

for (const [k, v] of [
  ["prixUnitaire", "abc"],
  ["quantite", "2.5"],
  ["quantite", "0"],
  ["transformation", "0"],
  ["transformation", "101"],
  ["marge", "-1"],
  ["heures", ""],
  ["debut", "2027-02-30"],
  ["fin", "05/02/2027"],
] as const) {
  const invalid = run({ [k]: v });
  assert.equal(invalid.ok, false, `${k}=${v}`);
  assert.ok(invalid.errs?.includes(k), `${k}=${v}`);
  assert.equal(BAD.test(invalid.verdict.texte), false);
}
assert.equal(run({ fin: "2027-01-10" }).ok, false);
assert.equal(run({ retour: "2027-01-10" }).ok, false);
assert.equal(run({ regime: "inconnu" }).v?.regime, "location_essai");

const emptyNorm = normalize({}) as unknown as { v: { regime: string; prixUnitaire: number | null } };
assert.equal(emptyNorm.v.regime, "location_essai");
assert.equal(emptyNorm.v.prixUnitaire, null);
