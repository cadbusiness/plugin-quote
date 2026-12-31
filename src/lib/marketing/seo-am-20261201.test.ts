import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_GARANTIE_PAIEMENT_NOUVEAU_CLIENT,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import {
  COUV_LABELS,
  DEFAULTS,
  LABEL_SETS,
  POINTS,
  RISQUE_LABELS,
  SLUG,
  STATUT_LABELS,
  ceil100,
  computeGarantie,
  dec,
  fmtEur,
  fmtNum,
  fmtPct,
  fmtTtc,
  normalize,
  pluriel,
  round2,
} from "./verificateur-garantie-paiement-nouveau-client";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "garantie-paiement-nouveau-client-cautionnement-garantie-autonome-devis-b2b";
const BLOG_PATH = "/blog/garantie-paiement-nouveau-client-cautionnement-garantie-autonome-devis-b2b";
const SECTOR_SLUG = "funnel-devis-agencement-magasin-boutique";
const SECTOR_PATH = "/secteurs/funnel-devis-agencement-magasin-boutique";
const TOOL_PATH = "/outils/verificateur-garantie-paiement-nouveau-client";
const DAY = "2026-12-01";
const DAY_PATHS = [BLOG_PATH, SECTOR_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur garantie de paiement d'un nouveau client";
const TOOL_TEXT =
  "Un client sans historique commande : solde exposé, plafond à écrire, exposition avec et sans la sûreté, dix points, la clause et le courrier.";
const PRIOR_TOOL = "/outils/verificateur-reclamation-livraison-non-conforme";
const HUB_AFTER = "/outils/verificateur-obligation-moyens-resultat";
const PRIOR_SECTOR = "/secteurs/funnel-devis-escalier-sur-mesure";
const HUB_105 = "Cent quarante-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_104 = "Cent quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; point: string; statut: string; texte: string };
type Resultat = {
  x: { P: number; A: number; T: number; M: number; K: number; L: number; profil: string; surete: string };
  incomplet: boolean;
  ttc: number;
  acompteTtc: number;
  solde: number;
  plafondConseille: number;
  indice: number;
  niveau: string;
  niveauLabel: string;
  couv: string;
  couvLabel: string;
  reductionPossible: boolean;
  garantiProbable: number;
  expoSans: number;
  expoSiTient: number;
  expoRetenue: number;
  soldeLabel: string;
  plafondConseilleLabel: string;
  garantiProbableLabel: string;
  expoSansLabel: string;
  expoSiTientLabel: string;
  expoRetenueLabel: string;
  preuveCharge: string;
  controles: Controle[];
  nbOk: number;
  nbWarn: number;
  nbBad: number;
  nbInfo: number;
  etat: string;
  verdict: string;
  actions: string[];
  clause: string;
  message: string;
  recap: string;
};

const run = (overrides: Record<string, string> = {}) => computeGarantie({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const S = (result: Resultat) => result.controles.map((item) => item.statut).join(",");
const C = (result: Resultat, id: string) => result.controles.find((item) => item.id === id);

assert.equal(SLUG, "verificateur-garantie-paiement-nouveau-client");
assert.equal(BLOG_TOOL_GARANTIE_PAIEMENT_NOUVEAU_CLIENT, TOOL_PATH);
assert.equal(BLOG_POSTS.some((post) => post.slug === SECTOR_SLUG), false);
assert.equal(BLOG_POSTS[55]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisListe);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 40);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.path, BLOG_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_SLUG]?.length, 10);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === SECTOR_PATH)?.priority, 0.7);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf(PRIOR_TOOL));
assert.ok(paths.indexOf(SECTOR_PATH) > paths.indexOf(BLOG_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(SECTOR_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const blogTitle = BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "";
assert.ok(llms.includes(`${blogTitle} : https://www.quotebuilder.co${BLOG_PATH}`));
assert.ok(llms.includes(`Funnel de devis agencement de magasin et de boutique : https://www.quotebuilder.co${SECTOR_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${HUB_AFTER}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${SECTOR_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_SECTOR}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-garantie-paiement-nouveau-client"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur garantie de paiement d'un nouveau client"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-garantie-paiement-nouveau-client"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-obligation-moyens-resultat"'));
  assert.ok(start < outilsHub.indexOf('href: "/outils/verificateur-reclamation-livraison-non-conforme"'));
  assert.match(outilsHub.slice(start, start + 500), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

const secteursHub = readFileSync(join(process.cwd(), "src/app/(marketing)/secteurs/page.tsx"), "utf8");
assert.ok(secteursHub.includes(SECTOR_PATH));
assert.ok(secteursHub.includes("Agencement de magasin et boutique"));
assert.ok(secteursHub.indexOf(SECTOR_PATH) > secteursHub.indexOf(PRIOR_SECTOR));

assert.equal(BLOG_TOOLS.length, 144);
assert.equal(BLOG_POSTS.length, 170);
assert.equal(outilsHubIntro(), HUB_105);
assert.equal(outilsHubIntro(144), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(104), HUB_104);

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

{
  const blogRaw = readFileSync(join(blogDir, `${BLOG_SLUG}.md`), "utf8");
  const blogBody = stripFrontmatter(blogRaw);
  const title = blogRaw.match(/^title: "([\s\S]*?)"$/m)?.[1];
  const description = blogRaw.match(/^description: "([\s\S]*?)"$/m)?.[1];
  assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title, title);
  assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.description, description);
  assert.equal(faqQuestionCount(blogBody), 10);
  assert.deepEqual(faqFromMarkdown(blogBody), BLOG_FAQ[BLOG_SLUG]);
  assertNoDashes(blogRaw, "blog md");
  assertInternalLinks(blogBody, "blog");
  const norm = blogBody.replace(/[\u00a0\u202f]/g, " ");
  for (const needle of [
    "2288",
    "2297",
    "2299",
    "2300",
    "2302",
    "2303",
    "2321",
    "2322",
    "1336",
    "22-15.438",
    "24-13.364",
    "18-12.287",
    "48 000",
    "17 280",
    "46 400",
    "hypothèses d'exemple",
    "Gagné",
    "Compléter la demande",
    "/outils/verificateur-garantie-paiement-nouveau-client",
    "/fonctionnalites/espace-prospect",
  ]) {
    assert.ok(norm.includes(needle), `blog missing ${needle}`);
  }
  assert.doesNotMatch(blogBody, /\/blog\/espace-prospect-devis-en-ligne/);
  const html = articleHtml(blogBody);
  assert.ok((html.match(/<table/g) ?? []).length >= 1, "markdown tables");
  assert.ok((blogBody.match(/^\d+\. /gm) ?? []).length >= 4, "numbered lists");
  assert.ok((html.match(/<blockquote/g) ?? []).length >= 1, "citations");
}

{
  const sectorRaw = readFileSync(join(blogDir, `${SECTOR_SLUG}.md`), "utf8");
  const sectorBody = stripFrontmatter(sectorRaw);
  const pageSrc = readFileSync(join(process.cwd(), `src/app/(marketing)/secteurs/${SECTOR_SLUG}/page.tsx`), "utf8");
  assert.equal(faqQuestionCount(sectorBody), 10);
  const fromMd = faqFromMarkdown(sectorBody);
  const questions = [...pageSrc.matchAll(/\bq: "([^"]*)"/g)].map((match) => match[1]);
  const answers = [...pageSrc.matchAll(/\ba: "([^"]*)"/g)].map((match) => match[1]);
  assert.equal(questions.length, 10);
  assert.deepEqual(fromMd, questions.map((q, index) => ({ q, a: answers[index] })));
  assertNoDashes(sectorRaw, "sector md");
  assertNoDashes(pageSrc, "sector page");
  assertInternalLinks(sectorBody, "sector");
  assert.ok(pageSrc.includes('about: "Agencement de magasin et de boutique"'));
  assert.ok(pageSrc.includes("Secteur · Agencement de magasin et de boutique"));
  assert.ok(pageSrc.includes('title="Essayer gratuitement"'));
  assert.ok(pageSrc.includes("QuoteBuilder n'a pas de template agencement de magasin : partez de Menuisier."));
  for (const href of [
    "/blog/garantie-paiement-nouveau-client-cautionnement-garantie-autonome-devis-b2b",
    "/outils/verificateur-garantie-paiement-nouveau-client",
    "/secteurs/funnel-devis-agencement-bureau",
    "/fonctionnalites/espace-prospect",
  ]) {
    assert.ok(pageSrc.includes(href), href);
  }
  const norm = sectorBody.replace(/[\u00a0\u202f]/g, " ");
  for (const needle of [
    "Menuisier",
    "Funnel menuiserie",
    "Agencement",
    "Plan (PDF ou image)",
    "Compléter la demande",
    "Cold",
    "30 points",
    "L122-3",
    "300 mètres carrés",
    "48 000",
    "/fonctionnalites/espace-prospect",
    "/blog/garantie-paiement-nouveau-client-cautionnement-garantie-autonome-devis-b2b",
    "/outils/verificateur-garantie-paiement-nouveau-client",
  ]) {
    assert.ok(norm.includes(needle), `sector missing ${needle}`);
  }
}

const templates = readFileSync(join(process.cwd(), "src/lib/funnels/templates.ts"), "utf8");
{
  const start = templates.indexOf('id: "wood"');
  const next = templates.indexOf('\n    id: "', start + 1);
  const wood = templates.slice(start, next);
  assert.ok(start >= 0 && next > start);
  assert.ok(wood.includes('label: "Menuisier"'));
  assert.ok(wood.includes('label: "Agencement"'));
  assert.ok(wood.includes('key: "usage"'));
  assert.ok(wood.includes('key: "essence"'));
  assert.ok(wood.includes('key: "notes"'));
}
const score = readFileSync(join(process.cwd(), "src/lib/quotes/score.ts"), "utf8");
assert.equal(score.includes("answers.usage"), false);
assert.equal(score.includes("answers.essence"), false);
assert.equal(score.includes("answers.notes"), false);
assert.ok(score.includes("answers.need"));
const builder = readFileSync(join(process.cwd(), "src/lib/funnels/builder.ts"), "utf8");
assert.ok(builder.includes("function newKey"));
assert.ok(builder.includes("newKey("));
assert.equal(builder.includes('type: "date"'), false);
assert.equal(builder.includes('"date"'), false);
const seed = readFileSync(join(process.cwd(), "src/lib/crm/seed.ts"), "utf8");
assert.ok(seed.includes("Gagné"));
assert.ok(seed.includes("Perdu"));
assert.ok(seed.includes("En attente"));
assert.ok(readFileSync(join(process.cwd(), "src/components/configurator/configurator-app.tsx"), "utf8").includes("Plan (PDF ou image)"));

function walk(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.(ts|tsx|md)$/.test(entry.name)) acc.push(full);
  }
  return acc;
}
for (const file of walk(join(process.cwd(), "src"))) {
  if (file.endsWith("seo-am-20261201.test.ts")) continue;
  if (file.includes("funnel-devis-escalier-sur-mesure") || file.endsWith(".test.ts") || file.endsWith("blog-faq.ts")) {
    const text = readFileSync(file, "utf8");
    assert.equal(text.includes("59,67"), false, file);
    assert.equal(text.includes("60,67"), false, file);
  }
}
assert.equal(readFileSync(join(blogDir, "funnel-devis-escalier-sur-mesure.md"), "utf8").includes("59,66"), true);
assert.equal(readFileSync(join(blogDir, "funnel-devis-escalier-sur-mesure.md"), "utf8").includes("60,66"), true);

const added = [
  "src/lib/marketing/verificateur-garantie-paiement-nouveau-client.ts",
  "src/components/marketing/verificateur-garantie-paiement-nouveau-client-calculator.tsx",
  "src/app/(marketing)/outils/verificateur-garantie-paiement-nouveau-client/page.tsx",
  `src/app/(marketing)/secteurs/${SECTOR_SLUG}/page.tsx`,
  "src/lib/marketing/seo-am-20261201.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
  `src/content/blog/${SECTOR_SLUG}.md`,
  "src/content/blog/funnel-devis-escalier-sur-mesure.md",
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-garantie-paiement-nouveau-client/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-garantie-paiement-nouveau-client-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Vous allez lancer une commande importante pour un client que vous ne connaissez pas"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(BLOG_PATH));
assert.ok(pageSrc.includes("/blog/acomptes-echeances-devis-b2b"));
assert.ok(pageSrc.includes("/blog/clause-reserve-propriete-devis-b2b"));
assert.ok(pageSrc.includes("/blog/garantie-paiement-1799-1-devis-travaux-b2b"));
assert.ok(pageSrc.includes("/blog/retenue-garantie-caution-devis-travaux-b2b"));
assert.ok(pageSrc.includes("/outils/calculateur-acompte-devis"));
assert.ok(pageSrc.includes("/signup?plan=free"));
assert.ok(pageSrc.includes("/c/demo/rayonnage"));
assert.ok(pageSrc.includes("/tarifs"));
assert.equal(pageSrc.includes('type="date"'), false);
assert.equal(componentSrc.includes('type="date"'), false);
assert.ok(componentSrc.includes("lus sur Légifrance le 1er décembre 2026"));
assert.ok(componentSrc.includes("22-15.438"));
assert.ok(componentSrc.includes("24-13.364"));
assert.ok(componentSrc.includes("18-12.287"));
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const label of [
  "Le client et la commande",
  "Votre protection",
  "Les montants",
  "Profil du client",
  "Historique avec vous",
  "Information financière dont vous disposez",
  "Nature de la commande",
  "Clause de réserve de propriété",
  "Sûreté envisagée",
  "Forme de l'engagement du garant",
  "Pour une assurance-crédit : l'agrément écrit de l'assureur sur ce client.",
  "Mention de la caution personne physique",
  "Article 2297 : la caution l'écrit elle-même, avec le montant maximal en lettres et en chiffres.",
  "Mise en garde de la caution",
  "Durée de la garantie",
  "Suivi après la signature",
  "Prix de la commande (€ HT)",
  "Acompte (% du prix TTC)",
  "TVA (%)",
  "Marge pour les accessoires (%)",
  "Intérêts de retard, pénalités et frais, en plus du solde. Choix de l'outil, pas un seuil légal.",
  "Revenus et patrimoine déclarés par la caution (€, 0 si inconnu)",
  "Sert à comparer le plafond à la capacité de la caution personne physique.",
  "Plafond écrit dans l'acte (€, 0 si aucun)",
  "En principal et accessoires, TTC.",
  "Le résultat",
  "Niveau de risque du client",
  "Solde TTC exposé",
  "Plafond conseillé",
  "Qualité de la sûreté",
  "Montant garanti probable",
  "Exposition sans sûreté",
  "Exposition si la sûreté tient",
  "Exposition retenue",
  "Points bloquants / à revoir",
  "Qui doit prouver quoi.",
  "Le contrôle point par point",
  "La clause à écrire dans vos devis",
  "Ce qu'il faut faire",
  "Le courrier au client",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.equal(Object.keys(DEFAULTS).length, 17);
assert.equal(POINTS.length, 10);
assert.equal(Object.keys(LABEL_SETS).length, 11);
assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.deepEqual(Object.keys(RISQUE_LABELS), ["faible", "moyen", "eleve"]);
assert.deepEqual(Object.keys(COUV_LABELS), ["aucune", "solide", "fragile", "nulle", "incertaine", "aconfirmer"]);
assert.equal(fmtNum(1234.5), "1 234,50");
assert.equal(fmtNum(48000), "48 000");
assert.equal(fmtNum(0), "0");
assert.equal(fmtEur(46400), "46 400 €");
assert.equal(fmtTtc(40320), "40 320 € TTC");
assert.equal(fmtPct(30), "30 %");
assert.equal(dec("48 000,5"), 48000.5);
assert.ok(Number.isNaN(dec("abc")));
assert.ok(Number.isNaN(dec("")));
const plural = pluriel as (n: number, singular: string, pluralForm?: string) => string;
assert.equal(plural(1, "point"), "1 point");
assert.equal(plural(3, "point à revoir", "points à revoir"), "3 points à revoir");
assert.equal(round2(1.005 + 1e-9), 1.01);
assert.equal(ceil100(46368), 46400);
assert.equal(ceil100(46400), 46400);
assert.equal(ceil100(0), 0);
assert.equal(ceil100(100.01), 200);

const empty = normalize({}) as Resultat["x"];
assert.equal(empty.profil, DEFAULTS.profil);
assert.equal(empty.P, 48000);
const bad = normalize({ profil: "zzz", surete: "?", prix: "abc", acompte: "250", tva: "-3", marge: "9999", capacite: "x", plafond: "-1" }) as Resultat["x"];
assert.equal(bad.profil, DEFAULTS.profil);
assert.equal(bad.surete, DEFAULTS.surete);
assert.equal(bad.P, 0);
assert.equal(bad.A, 100);
assert.equal(bad.T, 0);
assert.equal(bad.M, 200);
assert.equal(bad.K, 0);
assert.equal(bad.L, 0);
assert.equal((normalize({ prix: "10 000,50", acompte: "12,5" }) as Resultat["x"]).P, 10000.5);
assert.equal((normalize({ prix: "10 000,50", acompte: "12,5" }) as Resultat["x"]).A, 12.5);

const d = run();
assert.equal(d.ttc, 57600);
assert.equal(d.acompteTtc, 17280);
assert.equal(d.solde, 40320);
assert.equal(d.plafondConseille, 46400);
assert.equal(d.indice, 9);
assert.equal(d.niveau, "eleve");
assert.equal(d.niveauLabel, "Risque élevé");
assert.equal(d.couv, "solide");
assert.equal(d.reductionPossible, false);
assert.equal(d.garantiProbable, 46400);
assert.equal(d.expoSans, 40320);
assert.equal(d.expoSiTient, 0);
assert.equal(d.expoRetenue, 0);
assert.equal(d.soldeLabel, "40 320 € TTC");
assert.equal(d.plafondConseilleLabel, "46 400 € TTC");
assert.equal(S(d), "warn,ok,ok,ok,ok,ok,warn,ok,warn,info");
assert.equal(d.nbBad, 0);
assert.equal(d.nbWarn, 3);
assert.equal(d.etat, "warn");
assert.equal(d.verdict, "Défendable, avec 3 points à revoir.");
assert.ok(C(d, "plafond")?.texte.includes("15 %"));
assert.ok(C(d, "proportion")?.texte.includes("77,33 %"));
assert.ok(C(d, "proportion")?.texte.includes("2299"));
assert.ok(C(d, "suivi")?.texte.includes("31 mars"));
assert.ok(d.clause.startsWith("Garantie de paiement. La commande est lancée à réception de l'acompte de 30 % du prix TTC (soit 17 280 €)"));
assert.ok(d.clause.includes("dans la limite de 46 400 € en principal et accessoires"));
assert.ok(d.clause.includes("article 2297"));
assert.ok(d.message.startsWith("Objet : devis n° [numéro], garantie de paiement"));
assert.ok(d.message.includes("cautionnement solidaire du dirigeant, dans la limite de 46 400 €"));
assert.ok(d.recap.includes("Exposition sans sûreté : 40 320 € TTC ; si la sûreté tient : 0 € TTC ; retenue : 0 € TTC"));
assert.ok(d.recap.includes("pas un conseil juridique"));
assert.ok(d.preuveCharge.startsWith("Vous, créancier, produisez l'acte de cautionnement"));

const reduit = run({ capacite: "30000" });
assert.equal(reduit.reductionPossible, true);
assert.equal(reduit.garantiProbable, 30000);
assert.equal(reduit.expoRetenue, 10320);
assert.equal(reduit.expoSiTient, 0);
assert.equal(C(reduit, "proportion")?.statut, "warn");
assert.ok(C(reduit, "proportion")?.texte.includes("2300"));
assert.equal(C(run({ capacite: "0" }), "proportion")?.statut, "warn");
assert.ok(C(run({ capacite: "0" }), "proportion")?.texte.includes("Capacité inconnue"));
assert.equal(run({ capacite: "0" }).garantiProbable, 46400);
assert.equal(C(run({ capacite: "60000", miseEnGarde: "oui" }), "proportion")?.statut, "ok");
assert.equal(run({ capacite: "60000", miseEnGarde: "non", profil: "etabli", historique: "bon", info: "bilans", commande: "stock", prix: "5000" }).niveau, "faible");

const mention = run({ mention: "absente" });
assert.equal(mention.couv, "nulle");
assert.equal(C(mention, "mention")?.statut, "bad");
assert.equal(mention.etat, "bad");
assert.equal(mention.garantiProbable, 0);
assert.equal(mention.expoRetenue, 40320);
assert.ok(mention.verdict.startsWith("À reprendre avant d'accepter la commande : 1 point bloquant"));
assert.ok(mention.actions.some((item) => item.includes("acte séparé")));
assert.equal(run({ acte: "devis" }).couv, "nulle");
assert.equal(C(run({ acte: "devis" }), "ecrit")?.statut, "bad");
assert.ok(C(run({ acte: "devis" }), "ecrit")?.texte.includes("2294"));
assert.equal(run({ acte: "echange" }).couv, "nulle");
assert.equal(run({ acte: "aucun" }).couv, "nulle");

const pm = run({ surete: "caution_pm", mention: "sansobjet", miseEnGarde: "sansobjet", acte: "separe" });
assert.equal(pm.couv, "solide");
assert.equal(C(pm, "mention")?.statut, "info");
assert.equal(C(pm, "proportion")?.statut, "info");
assert.equal(C(pm, "suivi")?.statut, "info");
assert.equal(pm.garantiProbable, 46400);
assert.equal(run({ surete: "caution_pm", acte: "devis" }).couv, "fragile");
const banque = run({ surete: "garantie_bancaire", acte: "separe" });
assert.equal(banque.couv, "solide");
assert.ok(C(banque, "choix")?.texte.includes("22-15.438"));
assert.ok(banque.preuveCharge.includes("24-13.364"));
assert.ok(banque.clause.includes("Objet. La garantie a pour objet le paiement des factures échues"));
const lettre = run({ surete: "lettre", acte: "separe" });
assert.equal(lettre.couv, "incertaine");
assert.equal(lettre.garantiProbable, 0);
assert.equal(C(lettre, "choix")?.statut, "warn");
assert.ok(C(lettre, "choix")?.texte.includes("18-12.287"));
assert.equal(run({ surete: "assurance", acte: "separe" }).couv, "aconfirmer");
assert.equal(run({ surete: "assurance", acte: "echange" }).couv, "nulle");
const delegation = run({ surete: "delegation", acte: "separe" });
assert.equal(delegation.couv, "solide");
assert.ok(C(delegation, "choix")?.texte.includes("1337"));
assert.ok(delegation.clause.includes("Le fournisseur ne décharge pas la société cliente."));
assert.ok(delegation.preuveCharge.includes("1336"));

const aucune = run({ surete: "aucune" });
assert.equal(aucune.couv, "aucune");
assert.equal(aucune.expoSiTient, aucune.solde);
assert.equal(C(aucune, "choix")?.statut, "warn");
assert.ok(aucune.clause.startsWith("Acompte. La commande est lancée à réception d'un acompte de 30 % du prix TTC (soit 17 280 €)."));
assert.ok(aucune.message.startsWith("Objet : devis n° [numéro], acompte et conditions de paiement"));
assert.ok(aucune.actions.some((item) => item.includes("Ne lancez pas une commande à risque élevé")));
assert.equal(C(run({ surete: "aucune", profil: "etabli", historique: "bon", info: "bilans", commande: "stock", prix: "5000" }), "choix")?.statut, "ok");

assert.equal(C(run({ plafond: "0" }), "plafond")?.statut, "bad");
assert.equal(run({ plafond: "0" }).expoSiTient, 40320);
assert.equal(run({ plafond: "0" }).garantiProbable, 0);
assert.equal(C(run({ plafond: "42000" }), "plafond")?.statut, "warn");
assert.ok(C(run({ plafond: "42000" }), "plafond")?.texte.includes("marge"));
assert.equal(C(run({ plafond: "30000", capacite: "60000" }), "plafond")?.statut, "warn");
assert.ok(C(run({ plafond: "30000", capacite: "60000" }), "plafond")?.texte.includes("10 320 €"));
assert.equal(run({ plafond: "30000", capacite: "60000" }).expoSiTient, 10320);
assert.equal(run({ marge: "0" }).plafondConseille, 40400);
assert.equal(run({ marge: "20" }).plafondConseille, 48400);
assert.equal(run({ tva: "0" }).solde, 33600);
assert.equal(run({ acompte: "0" }).solde, 57600);
assert.equal(run({ acompte: "100" }).solde, 0);
assert.equal(run({ acompte: "100" }).plafondConseille, 0);
assert.equal(C(run({ acompte: "5", profil: "recente" }), "montant")?.statut, "warn");
assert.equal(C(run({ acompte: "20" }), "montant")?.statut, "info");

assert.equal(C(run({ duree: "indeterminee" }), "duree")?.statut, "warn");
assert.ok(C(run({ duree: "indeterminee" }), "duree")?.texte.includes("2315"));
assert.equal(C(run({ duree: "nonprecisee" }), "duree")?.statut, "warn");
assert.equal(C(run({ suivi: "prevu" }), "suivi")?.statut, "ok");
assert.equal(run({ suivi: "prevu" }).nbWarn, 2);
assert.equal(C(run({ reserve: "oui" }), "reserve")?.statut, "ok");
assert.ok(C(run({ reserve: "oui" }), "reserve")?.texte.includes("2314"));
assert.equal(C(run({ reserve: "non", commande: "stock" }), "reserve")?.statut, "warn");
assert.equal(C(run({ reserve: "sansobjet" }), "reserve")?.statut, "info");

assert.equal(run({ profil: "etabli", historique: "bon", info: "bilans", commande: "stock", prix: "5000" }).indice, 0);
assert.equal(run({ profil: "creation", historique: "retards", info: "aucune", commande: "mesure", prix: "100000" }).indice, 12);
assert.equal(run({ profil: "recente", historique: "aucun", info: "partielle", commande: "pose", prix: "10000" }).niveau, "moyen");
assert.equal(run({ prix: "" }).incomplet, true);
assert.ok(run({ prix: "" }).verdict.startsWith("Indiquez le prix"));
assert.equal(run({ prix: "abc" }).incomplet, true);

const propre = run({
  profil: "groupe",
  historique: "bon",
  info: "bilans",
  commande: "stock",
  prix: "20000",
  reserve: "oui",
  surete: "garantie_bancaire",
  acte: "separe",
  mention: "sansobjet",
  miseEnGarde: "sansobjet",
  duree: "determinee",
  suivi: "prevu",
  plafond: "30000",
  acompte: "30",
  marge: "15",
});
assert.equal(propre.nbBad, 0);
assert.equal(propre.nbWarn, 0);
assert.equal(propre.etat, "ok");
assert.equal(propre.verdict, "Solide sur les points contrôlés.");
const pire = run({ surete: "caution_pp", acte: "devis", mention: "absente", plafond: "0", suivi: "nonprevu", duree: "nonprecisee" });
assert.ok(pire.nbBad >= 3);
assert.equal(pire.etat, "bad");

const selectKeys = Object.keys(LABEL_SETS);
const sizes = selectKeys.map((key) => Object.keys(LABEL_SETS[key as keyof typeof LABEL_SETS]));
const total = sizes.reduce((acc, values) => acc * values.length, 1);
const amounts = [
  {},
  { prix: "0" },
  { acompte: "0" },
  { acompte: "100" },
  { plafond: "0" },
  { plafond: "10000", capacite: "5000" },
  { capacite: "0" },
  { tva: "5.5", marge: "0" },
  { prix: "abc", plafond: "x" },
  { prix: "1000000000", capacite: "1000000000", plafond: "1000000000" },
];
const BADVAL = /undefined|NaN|Infinity|\bnull\b|\[object/;
const metrics = ["solde", "plafondConseille", "garantiProbable", "expoSans", "expoSiTient", "expoRetenue", "ttc", "acompteTtc"] as const;
let combos = 0;
let fullPass = 0;
for (let rep = 0; rep < amounts.length; rep += 1) {
  const step = rep === 0 ? 1 : 17;
  for (let i = 0; i < total; i += step) {
    let rest = i;
    const overrides: Record<string, string> = {};
    for (let j = 0; j < selectKeys.length; j += 1) {
      const values = sizes[j] ?? [];
      const key = selectKeys[j] ?? "";
      overrides[key] = values[rest % values.length] ?? "";
      rest = Math.floor(rest / values.length);
    }
    const res = computeGarantie({ ...DEFAULTS, ...overrides, ...amounts[rep] }) as unknown as Resultat;
    combos += 1;
    if (rep === 0) fullPass += 1;
    assert.equal(res.controles.length, 10);
    assert.equal(res.nbOk + res.nbWarn + res.nbBad + res.nbInfo, 10);
    assert.equal(res.etat, res.nbBad > 0 ? "bad" : res.nbWarn > 0 ? "warn" : "ok");
    assert.ok(["faible", "moyen", "eleve"].includes(res.niveau));
    assert.ok(res.indice >= 0 && res.indice <= 12);
    assert.ok(["aucune", "solide", "fragile", "nulle", "incertaine", "aconfirmer"].includes(res.couv));
    for (const key of metrics) assert.ok(Number.isFinite(res[key]) && res[key] >= 0, key);
    assert.ok(res.expoSiTient <= res.expoSans + 0.001 && res.expoRetenue <= res.expoSans + 0.001);
    assert.ok(res.garantiProbable === 0 || res.couv === "solide");
    assert.ok(Math.abs(res.solde - (res.ttc - res.acompteTtc)) < 0.011);
    assert.ok(res.actions.length >= 2);
    assert.equal(res.clause.split("\n\n").length, 4);
    assert.ok(res.message.startsWith("Objet : "));
    assert.ok(res.recap.includes("pas un conseil juridique"));
    const all =
      res.controles.map((item) => item.texte).join(" ") +
      res.actions.join(" ") +
      res.clause +
      res.message +
      res.recap +
      res.verdict +
      res.preuveCharge +
      res.soldeLabel +
      res.plafondConseilleLabel +
      res.garantiProbableLabel +
      res.expoSansLabel +
      res.expoSiTientLabel +
      res.expoRetenueLabel;
    assert.equal(FORBIDDEN.test(all), false);
    assert.equal(BADVAL.test(all), false);
    for (let k = 0; k < 10; k += 1) {
      const row = res.controles[k];
      assert.equal(row?.id, POINTS[k]?.id);
      assert.equal(row?.point, POINTS[k]?.label);
      assert.ok(STATUT_LABELS[row?.statut as keyof typeof STATUT_LABELS]);
      assert.ok((row?.texte.length ?? 0) > 15);
    }
  }
}
assert.equal(fullPass, total);
assert.ok(combos >= 20000);
assert.ok(combos >= total);
