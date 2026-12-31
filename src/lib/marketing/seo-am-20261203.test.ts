import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_DEVIS_DEVISE,
  BLOG_TOOL_FABRICATION_PLAN_CLIENT,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { getFunnelTemplate } from "../funnels/templates";
import { scoreQuote } from "../quotes/score";
import {
  ARTICLE_DROIT,
  DATE_IDS,
  DEFAULTS,
  LABEL_SETS,
  MOIS,
  NOM_DROIT,
  NUM_IDS,
  POINTS,
  SLUG,
  STATUT_LABELS,
  addYears,
  clampNum,
  computeContrefacon,
  dec,
  dureeTitre,
  fmtDate,
  fmtEur,
  fmtNum,
  fmtPct,
  isoDate,
  normalize,
  parseDate,
  pluriel,
  round,
  toParts,
} from "./verificateur-fabrication-plan-client-contrefacon";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "fabrication-plan-client-contrefacon-garantie-devis-b2b";
const BLOG_PATH = "/blog/fabrication-plan-client-contrefacon-garantie-devis-b2b";
const SECTOR_SLUG = "funnel-devis-fonderie-pieces-moulees";
const SECTOR_PATH = "/secteurs/funnel-devis-fonderie-pieces-moulees";
const TOOL_PATH = "/outils/verificateur-fabrication-plan-client-contrefacon";
const PRIOR_TOOL = "/outils/verificateur-devis-devise-etrangere";
const PRIOR_SECTOR = "/secteurs/funnel-devis-chaudronnerie-tuyauterie-industrielle";
const DAY = "2026-12-03";
const DAY_PATHS = [BLOG_PATH, SECTOR_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur fabrication sur plan client";
const TOOL_TEXT =
  "Une pièce à fabriquer sur le plan du client : origine de la forme, droit en jeu, durée du titre, délai d'action, dix points, la clause et le courrier.";
const HUB_109 = "Cent quarante-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_108 = "Cent huit outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;

type Controle = { id: string; point: string; statut: string; texte: string };
type Titre = { applicable: boolean; finMax: number; periode: number; expire: boolean; connu: boolean };
type Resultat = {
  x: {
    origine: string;
    droit: string;
    titulaire: string;
    identifie: boolean;
    alerte: string;
    Q: number;
    P: number;
    T: number;
  };
  controles: Controle[];
  nbOk: number;
  nbWarn: number;
  nbBad: number;
  nbInfo: number;
  etat: string;
  verdict: string;
  niveau: string;
  ca: number;
  redevance: number;
  prescriptionLabel: string;
  roleLabel: string;
  titreLabel: string;
  titre: Titre;
  clause: string;
  actions: string[];
  message: string;
  recap: string;
};

const run = (overrides: Record<string, string> = {}) =>
  computeContrefacon({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const S = (result: Resultat) => result.controles.map((item) => item.statut).join(",");
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}

assert.equal(SLUG, "verificateur-fabrication-plan-client-contrefacon");
assert.equal(BLOG_TOOL_FABRICATION_PLAN_CLIENT, TOOL_PATH);
assert.equal(BLOG_TOOL_DEVIS_DEVISE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[51]?.slug, BLOG_SLUG);
assert.equal(BLOG_POSTS.some((post) => post.slug === SECTOR_SLUG), false);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisListe);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 48);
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
assert.ok(llms.includes(`Funnel de devis fonderie et pièces moulées : https://www.quotebuilder.co${SECTOR_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_TOOL}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${SECTOR_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_SECTOR}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-fabrication-plan-client-contrefacon"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur fabrication sur plan client"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-fabrication-plan-client-contrefacon"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-devis-devise-etrangere"'));
  assert.match(outilsHub.slice(start, start + 600), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

const secteursHub = readFileSync(join(process.cwd(), "src/app/(marketing)/secteurs/page.tsx"), "utf8");
assert.ok(secteursHub.includes(SECTOR_PATH));
assert.ok(secteursHub.includes("Fonderie et pièces moulées"));
assert.ok(secteursHub.indexOf(SECTOR_PATH) > secteursHub.indexOf(PRIOR_SECTOR));

assert.equal(BLOG_TOOLS.length, 144);
assert.equal(BLOG_POSTS.length, 170);
assert.equal(outilsHubIntro(), HUB_109);
assert.equal(outilsHubIntro(144), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(108), HUB_108);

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
    "L615-1",
    "L613-3",
    "L615-7-1",
    "L615-8",
    "L615-14",
    "L513-1",
    "L521-1",
    "L712-1",
    "L716-4",
    "1626",
    "608/2013",
    "36 800",
    "26 640",
    "1 472",
    "9 600",
    "hypothèses d'exemple",
    "Gagné",
    "Compléter la demande",
    "/outils/verificateur-fabrication-plan-client-contrefacon",
    "/fonctionnalites/espace-prospect",
  ]) {
    assert.ok(norm.includes(needle), `blog missing ${needle}`);
  }
  assert.doesNotMatch(blogBody, /\/blog\/espace-prospect-devis-en-ligne/);
  const html = articleHtml(blogBody);
  assert.ok((html.match(/<table/g) ?? []).length >= 1, "markdown tables");
  assert.ok((blogBody.match(/^\d+\. /gm) ?? []).length >= 4, "numbered lists");
  assert.ok((html.match(/<blockquote/g) ?? []).length >= 1, "citations");
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, "bullet lists");
}

{
  const sectorRaw = readFileSync(join(blogDir, `${SECTOR_SLUG}.md`), "utf8");
  const sectorBody = stripFrontmatter(sectorRaw);
  const sectorPage = readFileSync(
    join(process.cwd(), "src/app/(marketing)/secteurs/funnel-devis-fonderie-pieces-moulees/page.tsx"),
    "utf8",
  );
  assert.equal(faqQuestionCount(sectorBody), 10);
  assert.equal(sectorPage.includes("export const FAQ"), true);
  const pageFaq = sectorPage.slice(sectorPage.indexOf("export const FAQ"), sectorPage.indexOf("export default function"));
  for (const item of faqFromMarkdown(sectorBody)) {
    assert.ok(pageFaq.includes(item.q), item.q);
    assert.ok(pageFaq.includes(item.a), item.a.slice(0, 80));
  }
  assert.deepEqual(faqFromMarkdown(sectorBody).map((item) => item.q).length, 10);
  assertNoDashes(sectorRaw, "sector md");
  assertNoDashes(sectorPage, "sector page");
  assertInternalLinks(sectorBody, "sector");
  const norm = sectorBody.replace(/[\u00a0\u202f]/g, " ");
  for (const needle of [
    "Pièces & sous-traitance",
    "Funnel pièces",
    "Plan (PDF ou image)",
    "Compléter la demande",
    "Cold",
    "30 points",
    "ISO 8062-3",
    "NF EN 1706",
    "36 800",
    "44 160",
    "9 600",
    "/fonctionnalites/espace-prospect",
    "/blog/fabrication-plan-client-contrefacon-garantie-devis-b2b",
    "/outils/verificateur-fabrication-plan-client-contrefacon",
  ]) {
    assert.ok(norm.includes(needle), `sector missing ${needle}`);
  }
  assert.ok(sectorPage.includes("Fonderie et pièces moulées"));
  assert.ok(sectorPage.includes("Secteur · Fonderie et pièces moulées"));
  assert.ok(sectorPage.includes("QuoteBuilder n'a pas de template fonderie : partez de Pièces & sous-traitance."));
  const sectorHtml = articleHtml(sectorBody);
  assert.ok((sectorHtml.match(/<table/g) ?? []).length >= 1, "sector tables");
}

const templatesSrc = readFileSync(join(process.cwd(), "src/lib/funnels/templates.ts"), "utf8");
assert.ok(templatesSrc.includes('"industry_parts"'));
assert.ok(templatesSrc.includes("Pièces & sous-traitance"));
assert.ok(templatesSrc.includes("Funnel pièces"));
for (const value of ["proto", "series", "repair", "other", "steel", "alu", "plastic", "open"]) {
  assert.ok(templatesSrc.includes(`value: "${value}"`), value);
}
const parts = getFunnelTemplate("industry_parts");
assert.equal(parts.id, "industry_parts");
assert.equal(parts.label, "Pièces & sous-traitance");
assert.equal(parts.defaultName, "Funnel pièces");
assert.equal(parts.family, "industry");
const questions = parts.steps[0]?.questions ?? [];
const byKey = new Map(questions.map((question) => [question.key, question]));
for (const key of ["project_type", "material", "quantity", "timeline"]) assert.ok(byKey.has(key), key);
function choiceValues(key: string) {
  const options = byKey.get(key)?.options as { choices?: { value: string }[] } | undefined;
  return (options?.choices ?? []).map((choice) => choice.value);
}
assert.deepEqual(choiceValues("project_type"), ["proto", "series", "repair", "other"]);
assert.deepEqual(choiceValues("material"), ["steel", "alu", "plastic", "open"]);
assert.ok(readFileSync(join(process.cwd(), "src/lib/funnels/families.ts"), "utf8").includes("Industrie & fabrication"));
const scoreSrc = readFileSync(join(process.cwd(), "src/lib/quotes/score.ts"), "utf8");
assert.ok(scoreSrc.includes('["entrepot", "cuisine_pro", "commerce"]'));
for (const absent of ["proto", "series", "repair", "material", "quantity", "timeline"]) {
  assert.equal(scoreSrc.includes(absent), false, absent);
}
for (const value of ["proto", "series", "repair", "other"] as const) {
  const scored = scoreQuote({ project_type: value, material: "alu", quantity: "2000", timeline: "asap" });
  assert.equal(scored.score, 30, value);
  assert.equal(scored.label, "cold", value);
}
const builder = readFileSync(join(process.cwd(), "src/lib/funnels/builder.ts"), "utf8");
assert.ok(builder.includes("export function newKey"));
assert.equal(builder.includes('type: "date"'), false);
assert.equal(builder.includes('"date"'), false);
assert.ok(builder.includes("min: 0, max: 10000, step: 1"));
assert.ok(readFileSync(join(process.cwd(), "src/lib/wizard/suggestions.ts"), "utf8").includes("limit = 3"));
const seed = readFileSync(join(process.cwd(), "src/lib/crm/seed.ts"), "utf8");
assert.ok(seed.includes("Gagné"));
assert.ok(seed.includes("Perdu"));
assert.ok(seed.includes("En attente"));
assert.ok(readFileSync(join(process.cwd(), "src/components/configurator/configurator-app.tsx"), "utf8").includes("Plan (PDF ou image)"));
const prospectSpace = readFileSync(join(process.cwd(), "src/app/(public)/suivi/[token]/prospect-space.tsx"), "utf8");
assert.ok(prospectSpace.includes("Compléter la demande"));
assert.ok(prospectSpace.includes("Valider le dossier"));
assert.ok(prospectSpace.includes("Demander des modifications"));

const added = [
  "src/lib/marketing/verificateur-fabrication-plan-client-contrefacon.ts",
  "src/components/marketing/verificateur-fabrication-plan-client-contrefacon-calculator.tsx",
  "src/app/(marketing)/outils/verificateur-fabrication-plan-client-contrefacon/page.tsx",
  "src/app/(marketing)/secteurs/funnel-devis-fonderie-pieces-moulees/page.tsx",
  "src/lib/marketing/seo-am-20261203.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
  `src/content/blog/${SECTOR_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);

const pageSrc = readFileSync(
  join(process.cwd(), "src/app/(marketing)/outils/verificateur-fabrication-plan-client-contrefacon/page.tsx"),
  "utf8",
);
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-fabrication-plan-client-contrefacon-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Un client vous envoie un plan, un fichier ou une pièce à reproduire."));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal(componentSrc.includes("new Date("), false);
assert.ok(componentSrc.includes('type="date"'));
assert.ok(componentSrc.includes("2026-12-03") === false);
assert.ok(readFileSync(join(process.cwd(), "src/lib/marketing/verificateur-fabrication-plan-client-contrefacon.ts"), "utf8").includes('dateCalcul: "2026-12-03"'));
for (const href of [
  BLOG_PATH,
  "/blog/outillage-specifique-moule-propriete-amortissement-devis-b2b",
  "/blog/cession-droits-auteur-devis-b2b",
  "/blog/clause-limitation-responsabilite-devis-b2b",
  "/blog/accord-confidentialite-nda-avant-devis-b2b",
  "/blog/pieces-jointes-plans-photos-devis-b2b",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/fonctionnalites")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("lus sur Légifrance le 3 décembre 2026"));
assert.ok(componentSrc.includes("Non traités : brevet européen à effet unitaire"));
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const label of [
  "La pièce et ses droits",
  "D'où vient la forme de la pièce ?",
  "Droit de propriété intellectuelle connu",
  "Qui est titulaire de ce droit ?",
  "Vérification faite",
  "Le devis et le contexte",
  "Clause sur les plans et les droits dans le devis",
  "Assurance responsabilité civile",
  "Où les pièces seront vendues",
  "Volume",
  "Réclamation ou signal reçu",
  "Les dates",
  "Date de dépôt du titre (si connue)",
  "Date de la dernière livraison",
  "Date de calcul",
  "Les montants",
  "Nombre de pièces",
  "Prix unitaire (€ HT)",
  "Taux de redevance hypothétique (%)",
  "Le résultat",
  "Niveau de risque",
  "Votre position",
  "Durée du titre",
  "Action du titulaire possible jusqu'au",
  "Valeur des pièces (HT)",
  "Redevance hypothétique",
  "Points bloquants / à revoir",
  "Le contrôle point par point",
  "La clause à écrire dans vos devis",
  "Ce qu'il faut faire",
  "Le courrier au client",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}
for (const hint of [
  "Un brevet protège une solution technique, un modèle protège l'apparence, une marque protège un signe.",
  "Ignoré si aucun droit n'est identifié.",
  "Brevet, modèle ou marque. Ignorée pour le droit d'auteur.",
  "Livrée ou prévue.",
  "Aujourd'hui, en général.",
  "Ordre de grandeur seulement : le juge fixe le préjudice au cas par cas.",
]) {
  assert.ok(componentSrc.includes(hint), hint);
}
for (const id of ["risqueOut", "roleOut", "titreOut", "prescriptionOut", "caOut", "redevanceOut", "compteurs", "verdict", "controles", "clauseOut", "actions", "message", "recapOut"]) {
  assert.ok(componentSrc.includes(`id="${id}"`) || componentSrc.includes(`id={${JSON.stringify(id)}}`) || componentSrc.includes(`"${id}"`), id);
}

assert.equal(Object.keys(DEFAULTS).length, 15);
assert.equal(POINTS.length, 10);
assert.deepEqual(POINTS.map((point: { id: string }) => point.id), ["origine", "droit", "autorisation", "verification", "clause", "role", "destination", "titre", "alerte", "assurance"]);
assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.deepEqual(Object.keys(LABEL_SETS), ["origine", "droit", "titulaire", "verification", "clause", "assurance", "destination", "volume", "alerte"]);
assert.deepEqual(DATE_IDS, ["dateDepot", "dateLivraison", "dateCalcul"]);
assert.deepEqual(NUM_IDS, ["quantite", "prixUnitaire", "tauxRedevance"]);
assert.equal(MOIS.length, 12);
assert.equal(NOM_DROIT.brevet, "un brevet");
assert.ok(String(ARTICLE_DROIT.brevet).includes("L615-1"));
assert.equal(fmtNum(1234.5), "1 234,50");
assert.equal(fmtNum(36800), "36 800");
assert.equal(fmtEur(1840), "1 840 €");
assert.equal(fmtPct(5), "5 %");
assert.equal(dec("18,40"), 18.4);
assert.equal(dec("2 000"), 2000);
assert.equal(Number.isNaN(dec("abc")), true);
assert.equal(pluriel(1, "pièce", "pièces"), "1 pièce");
assert.equal(pluriel(2, "point bloquant", "points bloquants"), "2 points bloquants");
assert.equal(round(18.4), 18.4);
assert.equal(clampNum("abc", 0, 10, 4), 4);
assert.equal(Number.isNaN(parseDate("2026-02-30")), true);
assert.equal(Number.isNaN(parseDate("")), true);
assert.equal(Number.isNaN(parseDate("15/03/2022")), true);
assert.equal(isoDate(parseDate("2022-03-15")), "2022-03-15");
assert.equal(fmtDate(parseDate("2035-06-01")), "1er juin 2035");
assert.equal(fmtDate(Number.NaN), "date à saisir");
assert.equal(isoDate(addYears(parseDate("2024-02-29"), 5)), "2029-02-28");
assert.equal(isoDate(addYears(parseDate("2026-11-27"), 5)), "2031-11-27");
assert.equal(toParts(parseDate("2022-03-15")).d, 15);

function refAddYears(iso: string, k: number) {
  const parts = iso.split("-").map(Number);
  let y = parts[0] ?? 0;
  const mo = parts[1] ?? 1;
  const d = parts[2] ?? 1;
  for (let i = 0; i < k; i += 1) y += 1;
  const last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  return `${y}-${String(mo).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}
function refDuree(droit: string, depot: string, calcul: string) {
  if (droit === "brevet") {
    const fin = refAddYears(depot, 20);
    return { fin, periode: fin, expire: calcul >= fin };
  }
  if (droit === "modele") {
    const fin = refAddYears(depot, 25);
    let k = 1;
    while (k < 5 && refAddYears(depot, 5 * k) <= calcul) k += 1;
    return { fin, periode: refAddYears(depot, 5 * k), expire: calcul >= fin };
  }
  let j = 1;
  while (refAddYears(depot, 10 * j) <= calcul) j += 1;
  return { fin: null as string | null, periode: refAddYears(depot, 10 * j), expire: false };
}
let dateCases = 0;
const base = parseDate("1998-01-01") as number;
const calculs = ["2026-12-03", "2047-03-15"];
for (let i = 0; i < 6000; i += 6) {
  const depot = isoDate(base + i) as string;
  for (const droit of ["brevet", "modele", "marque"]) {
    for (const calcul of calculs) {
      const x = normalize({ ...DEFAULTS, droit, dateDepot: depot, dateCalcul: calcul });
      const d = dureeTitre(x) as Titre;
      const ref = refDuree(droit, depot, calcul);
      assert.equal(isoDate(d.periode), ref.periode, `période ${droit} ${depot} ${calcul}`);
      if (droit !== "marque") {
        assert.equal(isoDate(d.finMax), ref.fin, `fin ${droit} ${depot}`);
        assert.equal(d.expire, ref.expire, `expiré ${droit} ${depot} ${calcul}`);
      }
      const livraison = isoDate(base + i + 40) as string;
      const prescrit = run({ droit, dateDepot: depot, dateCalcul: calcul, dateLivraison: livraison });
      assert.equal(prescrit.prescriptionLabel, `${fmtDate(addYears(parseDate(livraison), 5))} au plus tôt`);
      dateCases += 1;
    }
  }
}
assert.ok(dateCases >= 1000, `dates ${dateCases}`);

const d = run({});
assert.equal(S(d), "info,warn,info,info,warn,info,ok,info,ok,warn");
assert.equal(d.nbBad, 0);
assert.equal(d.nbWarn, 3);
assert.equal(d.niveau, "À réduire");
assert.equal(d.verdict, "Risque à réduire : 3 points à revoir.");
assert.equal(d.roleLabel, "Fabricant : à vérifier avant de produire");
assert.equal(d.titreLabel, "Sans objet");
assert.equal(d.prescriptionLabel, "27 novembre 2031 au plus tôt");
assert.equal(d.ca, 36800);
assert.equal(d.redevance, 1840);
assert.ok(d.clause.startsWith("Plans, modèles et droits de propriété intellectuelle. Les pièces sont fabriquées d'après les plans"));
assert.equal(d.clause.includes("les exporter"), false);
assert.ok(d.recap.includes("36 800 € HT (2 000 pièces à 18,40 €)"));
assert.ok(d.message.startsWith("Objet : devis n° [numéro], plans fournis et droits de propriété intellectuelle"));
assert.ok(d.message.includes("2 000 pièces"));
assert.equal(d.actions.length, 3);
assert.equal(d.x.titulaire, "sans_objet");

const article = run({ droit: "modele", titulaire: "tiers_sans", alerte: "mise_en_garde" });
assert.equal(S(article), "info,info,bad,info,warn,info,ok,info,bad,warn");
assert.equal(article.verdict, "Risque élevé : 2 points bloquants à traiter avant de fabriquer ou de livrer.");
assert.equal(article.titreLabel, "Période jusqu'au 15 mars 2027, 25 ans au plus le 15 mars 2047");
assert.equal(article.roleLabel, "Fabricant : acte interdit sans accord du titulaire");
assert.ok(article.message.startsWith("Objet : commande n° [numéro], réclamation d'un tiers pour contrefaçon"));
assert.ok(article.message.includes("un dessin ou modèle enregistré"));
assert.ok(article.message.includes("Conformément à la clause"));
assert.ok(article.actions[0]?.startsWith("Ne répondez pas sur le fond"));
const delivered = run({ droit: "modele", titulaire: "tiers_sans", alerte: "mise_en_garde", quantite: "1000" });
assert.equal(delivered.ca, 18400);
assert.equal(delivered.redevance, 920);
assert.ok(run({ alerte: "mise_en_garde", clause: "aucune" }).message.includes("ne contient pas de clause"));

const brevet = run({ droit: "brevet", titulaire: "client", dateDepot: "2015-06-01" });
assert.equal(brevet.titreLabel, "Au plus tard le 1er juin 2035");
assert.equal(brevet.roleLabel, "Fabricant : responsable même de bonne foi");
assert.ok(C(brevet, "role").texte.includes("L615-1"));
assert.equal(C(brevet, "autorisation").statut, "warn");
assert.equal(C(run({ droit: "brevet", titulaire: "client", verification: "recherche_inpi" }), "autorisation").statut, "ok");
const expired = run({ droit: "brevet", titulaire: "tiers_sans", dateDepot: "2005-01-10" });
assert.equal(expired.titreLabel, "Expiré, fin le 10 janvier 2025");
assert.equal(C(expired, "titre").statut, "ok");
assert.equal(C(expired, "autorisation").statut, "ok");
const modeleExpire = run({ droit: "modele", titulaire: "tiers_sans", dateDepot: "2001-10-01" });
assert.equal(C(modeleExpire, "titre").statut, "ok");
assert.equal(modeleExpire.titreLabel, "Expiré, fin le 1er octobre 2026");
const marque = run({ droit: "marque", titulaire: "client", dateDepot: "2012-05-04" });
assert.equal(marque.titreLabel, "Renouvellement le 4 mai 2032");
assert.ok(marque.clause.includes("marques et logos"));
assert.equal(run({ droit: "droit_auteur", titulaire: "client" }).titreLabel, "Vie de l'auteur et 70 ans");
assert.equal(C(run({ droit: "brevet", titulaire: "client", dateDepot: "" }), "titre").statut, "warn");
assert.equal(C(run({ origine: "copie", verification: "aucune" }), "verification").statut, "bad");
assert.equal(C(run({ origine: "copie" }), "origine").statut, "warn");
const atelier = run({ origine: "atelier" });
assert.ok(atelier.clause.startsWith("Conception et droits de propriété intellectuelle."));
assert.equal(C(run({ origine: "atelier", clause: "aucune" }), "clause").statut, "warn");
assert.equal(C(run({ origine: "client", clause: "aucune" }), "clause").statut, "bad");
const exported = run({ destination: "export_hors_ue" });
assert.equal(C(exported, "destination").statut, "warn");
assert.ok(exported.clause.includes("les exporter"));
const ok = run({ droit: "aucun_connu", verification: "avis_conseil", clause: "complete", assurance: "oui" });
assert.equal(ok.verdict, "Risque maîtrisé : aucun point bloquant ni à revoir.");
assert.equal(ok.actions.length, 1);
assert.equal((normalize({ ...DEFAULTS, droit: "aucun_connu", titulaire: "tiers_sans" }) as { titulaire: string }).titulaire, "sans_objet");
assert.equal((normalize({ ...DEFAULTS, droit: "brevet", titulaire: "sans_objet" }) as { titulaire: string }).titulaire, "inconnu");

const sets = LABEL_SETS as unknown as Record<string, Record<string, string>>;
const keys = Object.keys(sets);
const lists = keys.map((key) => Object.keys(sets[key] ?? {}));
const variants: Record<string, string>[] = [
  {},
  { dateDepot: "2001-01-01", dateLivraison: "", quantite: "0" },
  { dateDepot: "", prixUnitaire: "abc", tauxRedevance: "-3" },
  { dateDepot: "2030-01-01", dateCalcul: "", quantite: "99999999", prixUnitaire: "1,5" },
];
let combos = 0;
const idx = new Array<number>(keys.length).fill(0);
let ordinal = 0;
for (;;) {
  if (ordinal % 4 === 0) {
    const picked: Record<string, string> = {};
    keys.forEach((key, n) => {
      picked[key] = lists[n]?.[idx[n] ?? 0] ?? "";
    });
    for (const variant of variants) {
      const result = run({ ...picked, ...variant });
      combos += 1;
      assert.equal(result.controles.length, 10);
      assert.equal(result.nbOk + result.nbWarn + result.nbBad + result.nbInfo, 10);
      assert.deepEqual(result.controles.map((item) => item.id), POINTS.map((point: { id: string }) => point.id));
      for (const item of result.controles) {
        assert.ok(STATUT_LABELS[item.statut as keyof typeof STATUT_LABELS], "statut");
        assert.ok(item.texte.length > 40 && !BAD.test(item.texte) && !FORBIDDEN.test(item.texte), item.id);
      }
      const blob = result.clause + result.message + result.recap + result.verdict + result.titreLabel + result.actions.join("");
      assert.equal(BAD.test(blob), false);
      assert.equal(FORBIDDEN.test(blob), false);
      assert.ok(result.actions.length >= 1);
      assert.equal(Number.isFinite(result.ca) && result.ca >= 0, true);
      assert.equal(Number.isFinite(result.redevance) && result.redevance >= 0 && result.redevance <= result.ca, true);
      assert.equal(result.etat, result.nbBad > 0 ? "bad" : result.nbWarn > 0 ? "warn" : "ok");
      if (result.x.alerte === "mise_en_garde" || result.x.alerte === "saisie") {
        assert.equal(C(result, "alerte").statut, "bad");
        assert.ok(result.message.startsWith("Objet : commande"));
      }
      if (!result.x.identifie) assert.equal(result.x.titulaire, "sans_objet");
      if (result.x.titulaire === "tiers_sans" && !(result.titre.expire && result.x.droit !== "marque")) {
        assert.equal(C(result, "autorisation").statut, "bad");
      }
      if (result.x.droit === "brevet") assert.ok(C(result, "role").texte.includes("bonne foi"));
    }
  }
  ordinal += 1;
  let cursor = keys.length - 1;
  while (cursor >= 0 && (idx[cursor] = (idx[cursor] ?? 0) + 1) === (lists[cursor]?.length ?? 0)) {
    idx[cursor] = 0;
    cursor -= 1;
  }
  if (cursor < 0) break;
}
assert.ok(combos >= 20000, `combos ${combos}`);

console.log(`seo-am-20261203 ok (combos=${combos}, dates=${dateCases})`);
