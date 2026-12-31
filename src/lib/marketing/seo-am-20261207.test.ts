import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_AVOIR_REPRISE,
  BLOG_TOOL_CHANGEMENT_RIB,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { getFunnelTemplate } from "../funnels/templates";
import { scoreQuote } from "../quotes/score";
import {
  DATE_IDS,
  DEFAULTS,
  LABEL_SETS,
  MOIS,
  NUM_IDS,
  POINTS,
  SLUG,
  STATUT_LABELS,
  addYears,
  clampNum,
  computeRib,
  dec,
  fmtDate,
  fmtEur,
  fmtNum,
  isoDate,
  normalize,
  parseDate,
  pluriel,
  round,
  toParts,
} from "./verificateur-changement-rib-fraude-virement";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "faux-rib-virement-detourne-facture-payee-devis-b2b";
const BLOG_PATH = "/blog/faux-rib-virement-detourne-facture-payee-devis-b2b";
const SECTOR_SLUG = "funnel-devis-sous-traitance-electronique-cablage";
const SECTOR_PATH = "/secteurs/funnel-devis-sous-traitance-electronique-cablage";
const TOOL_PATH = "/outils/verificateur-changement-rib-fraude-virement";
const PRIOR_TOOL = "/outils/calculateur-avoir-reprise-retour-marchandise";
const HUB_PRIOR_TOOL = "/outils/verificateur-reclamation-livraison-non-conforme";
const PRIOR_SECTOR = "/secteurs/funnel-devis-fonderie-pieces-moulees";
const DAY = "2026-12-07";
const DAY_PATHS = [BLOG_PATH, SECTOR_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur changement de RIB";
const TOOL_TEXT =
  "Un nouveau RIB à payer ou un virement parti sur un faux compte : dix points de contrôle, qui supporte la perte, les délais, la clause du devis et le courrier.";
const HUB_111 = "Cent quarante-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_110 = "Cent dix outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; point: string; statut: string; texte: string };
type Resultat = {
  controles: Controle[];
  nbBad: number;
  nbWarn: number;
  niveau: string;
  verdict: string;
  perte: number;
  du: number;
  delaiLabel: string;
  perteLabel: string;
  perteTexte: string;
  actionPaiement: string;
  actionCivile: string;
  actionPenale: string;
  actions: string[];
  clause: string;
  message: string;
  recap: string;
};

const run = (overrides: Record<string, string> = {}) =>
  computeRib({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const S = (result: Resultat) => result.controles.map((item) => item.statut).join(",");
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}

assert.equal(SLUG, "verificateur-changement-rib-fraude-virement");
assert.equal(BLOG_TOOL_CHANGEMENT_RIB, TOOL_PATH);
assert.equal(BLOG_TOOL_AVOIR_REPRISE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[49]?.slug, BLOG_SLUG);
assert.equal(BLOG_POSTS.some((post) => post.slug === SECTOR_SLUG), false);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisListe);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 49);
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
assert.ok(llms.includes(`Funnel de devis sous-traitance électronique et câblage : https://www.quotebuilder.co${SECTOR_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${SECTOR_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_SECTOR}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${HUB_PRIOR_TOOL}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${HUB_PRIOR_TOOL}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-changement-rib-fraude-virement"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur changement de RIB"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-changement-rib-fraude-virement"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-reclamation-livraison-non-conforme"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

const secteursHub = readFileSync(join(process.cwd(), "src/app/(marketing)/secteurs/page.tsx"), "utf8");
assert.ok(secteursHub.includes("ALL_TEMPLATES"));
assert.ok(secteursHub.includes(SECTOR_PATH));
assert.ok(secteursHub.includes("Sous-traitance électronique et câblage"));
assert.ok(secteursHub.indexOf(SECTOR_PATH) > secteursHub.indexOf(PRIOR_SECTOR));

assert.equal(BLOG_TOOLS.length, 144);
assert.equal(BLOG_POSTS.length, 170);
assert.equal(outilsHubIntro(), HUB_111);
assert.equal(outilsHubIntro(144), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(110), HUB_110);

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
    "1342-3",
    "24-13.306",
    "2024/886",
    "L133-21",
    "L441-10",
    "D441-5",
    "313-1",
    "48 600",
    "42 400",
    "6 200",
    "10 600",
    "hypothèses d'exemple",
    "Gagné",
    "/outils/verificateur-changement-rib-fraude-virement",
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
    join(process.cwd(), "src/app/(marketing)/secteurs/funnel-devis-sous-traitance-electronique-cablage/page.tsx"),
    "utf8",
  );
  assert.equal(faqQuestionCount(sectorBody), 10);
  assert.equal(sectorPage.includes("export const FAQ"), true);
  const pageFaq = sectorPage.slice(sectorPage.indexOf("export const FAQ"), sectorPage.indexOf("export default function"));
  for (const item of faqFromMarkdown(sectorBody)) {
    assert.ok(pageFaq.includes(item.q), item.q);
    assert.ok(pageFaq.includes(item.a), item.a.slice(0, 80));
  }
  assert.equal(faqFromMarkdown(sectorBody).length, 10);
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
    "IPC-A-610",
    "IPC/WHMA-A-620",
    "2011/65/UE",
    "21 150",
    "25 380",
    "7 614",
    "/fonctionnalites/espace-prospect",
    "/blog/faux-rib-virement-detourne-facture-payee-devis-b2b",
    "/outils/verificateur-changement-rib-fraude-virement",
  ]) {
    assert.ok(norm.includes(needle), `sector missing ${needle}`);
  }
  assert.ok(sectorPage.includes("Sous-traitance électronique et câblage"));
  assert.ok(sectorPage.includes("Secteur · Sous-traitance électronique et câblage"));
  assert.ok(sectorPage.includes("QuoteBuilder n'a pas de template électronique : partez de Pièces & sous-traitance."));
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
const configurator = readFileSync(join(process.cwd(), "src/components/configurator/configurator-app.tsx"), "utf8");
assert.ok(configurator.includes("Plan (PDF ou image)"));
assert.ok(configurator.includes("application/pdf,image/jpeg,image/png,image/webp"));
const prospectSpace = readFileSync(join(process.cwd(), "src/app/(public)/suivi/[token]/prospect-space.tsx"), "utf8");
assert.ok(prospectSpace.includes("Compléter la demande"));
assert.ok(prospectSpace.includes("Valider le dossier"));
assert.ok(prospectSpace.includes("Demander des modifications"));
assert.ok(readFileSync(join(process.cwd(), "src/lib/prospect/collaborators.ts"), "utf8").includes("Responsable technique"));

const added = [
  "src/lib/marketing/verificateur-changement-rib-fraude-virement.ts",
  "src/components/marketing/verificateur-changement-rib-fraude-virement-calculator.tsx",
  "src/app/(marketing)/outils/verificateur-changement-rib-fraude-virement/page.tsx",
  "src/app/(marketing)/secteurs/funnel-devis-sous-traitance-electronique-cablage/page.tsx",
  "src/lib/marketing/seo-am-20261207.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
  `src/content/blog/${SECTOR_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);

const pageSrc = readFileSync(
  join(process.cwd(), "src/app/(marketing)/outils/verificateur-changement-rib-fraude-virement/page.tsx"),
  "utf8",
);
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-changement-rib-fraude-virement-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Une demande de changement de coordonnées bancaires arrive, ou un virement est déjà parti vers un compte inconnu."));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal(componentSrc.includes("new Date("), false);
assert.ok(componentSrc.includes('type="date"'));
assert.ok(componentSrc.includes('type="number"'));
assert.equal((componentSrc.match(/<DateField/g) ?? []).length, 5);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 4);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 11);
assert.ok(readFileSync(join(process.cwd(), "src/lib/marketing/verificateur-changement-rib-fraude-virement.ts"), "utf8").includes('dateCalcul: "2026-12-07"'));
for (const href of [
  BLOG_PATH,
  "/blog/conditions-paiement-penalites-retard-devis-b2b",
  "/blog/prescription-facture-impayee-devis-b2b",
  "/blog/cession-creance-affacturage-dailly-devis-b2b",
  "/blog/mentions-obligatoires-devis-france",
  "/blog/envoyer-devis-lien-securise-vs-pdf-email",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/fonctionnalites")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("lus sur Légifrance le 7 décembre 2026"));
assert.ok(componentSrc.includes("Non traités : clients consommateurs"));
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const label of [
  "La demande de changement",
  "Votre position",
  "Comment la demande est arrivée",
  "Le canal du message qui annonce le nouveau compte.",
  "Vérification faite par un autre canal",
  "Le numéro habituel est celui de vos devis, factures ou contrats antérieurs.",
  "Urgence ou confidentialité demandée",
  "Le compte et la banque",
  "Résultat de la vérification du bénéficiaire",
  "Depuis le 9 octobre 2025, la banque compare le nom saisi et l'IBAN avant un virement en euros dans la zone euro.",
  "Le nouveau compte est ouvert dans",
  "Par rapport au pays du fournisseur.",
  "Validation interne du paiement",
  "Pièces fournies avec la demande",
  "Le contexte",
  "Messagerie, de votre côté ou de l'autre",
  "Règles de transfert, connexions inconnues.",
  "Ce que disent vos devis et factures",
  "Situation du virement",
  "Les dates",
  "Date de la demande de changement",
  "Date du virement",
  "Ignorée si rien n'est payé.",
  "Échéance de la facture",
  "Date de découverte de la fraude",
  "Date de calcul",
  "Aujourd'hui, en général.",
  "Les montants",
  "Montant de la facture (€ TTC)",
  "Montant viré vers le nouveau compte (€)",
  "Ignoré si rien n'est payé.",
  "Montant déjà récupéré par la banque (€)",
  "Si le virement est parti.",
  "Autres paiements programmés vers ce compte (€)",
  "Échéances suivantes, factures en attente.",
  "Le résultat",
  "Niveau de risque",
  "Qui supporte la perte, en principe",
  "Somme non récupérée",
  "Facture toujours due",
  "Paiements à bloquer vers ce compte",
  "Délai entre la demande et le virement",
  "Action en paiement de la facture jusqu'au",
  "Action civile contre l'auteur ou un tiers fautif jusqu'au",
  "Plainte pénale possible jusqu'au",
  "Points bloquants / à revoir",
  "Le contrôle point par point",
  "La clause à écrire dans vos devis",
  "Ce qu'il faut faire",
  "Le courrier",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 20);
assert.equal(POINTS.length, 10);
assert.equal(Object.keys(LABEL_SETS).length, 11);
assert.deepEqual(DATE_IDS, ["dateDemande", "dateVirement", "dateEcheance", "dateDecouverte", "dateCalcul"]);
assert.deepEqual(NUM_IDS, ["montantFacture", "montantVire", "montantRecupere", "montantAVenir"]);
assert.equal(MOIS.length, 12);
assert.equal(typeof toParts, "function");
assert.equal(typeof round, "function");
assert.equal(round(1.005), Math.round(1.005 * 100) / 100);
assert.equal(fmtNum(48600), "48 600");
assert.equal(fmtNum(1234567.5), "1 234 567,50");
assert.equal(fmtNum(0.005), "0,01");
assert.equal(fmtNum(-42400), "-42 400");
assert.equal(fmtEur(42400), "42 400 €");
assert.equal(dec("1 234,5"), 1234.5);
assert.ok(Number.isNaN(dec("abc")));
assert.ok(Number.isNaN(dec("")));
assert.equal(pluriel(1, "point"), "1 point");
assert.equal(pluriel(2, "point"), "2 points");
assert.ok(Number.isNaN(parseDate("2026-02-30")));
assert.ok(Number.isNaN(parseDate("")));
assert.ok(Number.isNaN(parseDate("1949-12-31")));
assert.equal(fmtDate(parseDate("2026-12-01")), "1er décembre 2026");
assert.equal(fmtDate(addYears(parseDate("2024-02-29"), 5)), "28 février 2029");
assert.equal(fmtDate(Number.NaN), "date à saisir");
assert.equal(clampNum("-5", 0, 1000000000, 0), 0);
assert.equal(clampNum("abc", 0, 1000000000, 0), 0);

const r0 = run({});
assert.equal(S(r0), "bad,bad,warn,warn,warn,warn,warn,warn,warn,bad");
assert.equal(r0.nbBad, 3);
assert.equal(r0.nbWarn, 7);
assert.equal(r0.niveau, "Élevé");
assert.equal(r0.verdict, "Virement détourné probable : agissez aujourd'hui (3 points bloquants, 7 points à revoir).");
assert.equal(r0.perte, 42400);
assert.equal(r0.du, 48600);
assert.equal(r0.delaiLabel, "8 jours");
assert.equal(r0.perteLabel, "Votre client, en principe : sa dette n'est pas éteinte");
assert.equal(r0.actionPaiement, "30 novembre 2031");
assert.equal(r0.actionCivile, "1er décembre 2031");
assert.equal(r0.actionPenale, "20 novembre 2032 (indicatif)");
assert.equal(r0.actions.length, 6);
assert.ok(r0.clause.startsWith("Coordonnées bancaires et paiement. Les sommes dues au titre du présent devis sont payables uniquement sur le compte"));
assert.ok(r0.message.startsWith("Objet : facture n° [numéro] du [date], virement fait sur un compte qui n'est pas le nôtre"));
assert.ok(r0.message.includes("48 600 €") && r0.message.includes("6 200 €") && r0.message.includes("24-13.306"));
assert.ok(r0.perteTexte.includes("1342-3") && r0.perteTexte.includes("1240"));

const rp = run({ role: "payeur" });
assert.equal(rp.perteLabel, "Vous, en principe : votre dette n'est pas éteinte");
assert.ok(rp.clause.startsWith("Coordonnées bancaires du fournisseur."));
assert.ok(rp.message.startsWith("Objet : virement du 20 novembre 2026"));
assert.equal(rp.actions.length, 6);
const rb = run({ etat: "pas_encore", role: "payeur" });
assert.equal(S(rb), "bad,bad,warn,warn,warn,warn,warn,warn,warn,info");
assert.equal(rb.verdict, "Ne payez pas : 2 points bloquants à lever avant le virement.");
assert.equal(rb.perte, 0);
assert.equal(rb.delaiLabel, "Sans objet (pas encore payé)");
assert.equal(rb.actionCivile, "Sans objet (pas encore payé)");
assert.equal(rb.perteLabel, "Personne pour l'instant");
assert.ok(rb.message.startsWith("Objet : confirmation de vos coordonnées bancaires avant paiement"));
const rgood = run({
  etat: "pas_encore",
  canal: "portail",
  contreAppel: "numero_habituel",
  vop: "concordance",
  pays: "meme_pays",
  pression: "aucune",
  validation: "double",
  documents: "attestation",
  messagerie: "aucun_signe",
  clause: "complete",
});
assert.equal(S(rgood), "ok,ok,ok,ok,ok,ok,ok,ok,ok,info");
assert.equal(rgood.verdict, "Procédure solide : aucun point à revoir.");
assert.equal(rgood.niveau, "Maîtrisé");
const rrec = run({ etat: "recupere" });
assert.equal(rrec.perte, 0);
assert.equal(C(rrec, "situation").statut, "ok");
assert.equal(rrec.perteLabel, "Aucune perte à ce jour");
assert.equal(rrec.verdict, "Risque élevé : 2 points bloquants.");
assert.equal(run({ montantRecupere: "60000" }).perte, 0);
const rfast = run({ dateVirement: "2026-11-13" });
assert.ok(C(rfast, "situation").texte.includes("moins de trois jours"));
assert.equal(rfast.delaiLabel, "1 jour");
assert.equal(run({ dateVirement: "2026-11-12" }).delaiLabel, "Le jour même");
assert.equal(run({ dateVirement: "2026-11-01" }).delaiLabel, "Virement daté avant la demande : vérifiez les dates");
assert.equal(run({ dateEcheance: "" }).actionPaiement, "date à saisir");
assert.equal(
  run({ montantAVenir: "12000", role: "payeur" }).actions[4],
  "Bloquez ce RIB dans votre logiciel de paiement et les paiements programmés vers lui (12 000 €).",
);
assert.equal(
  C(run({ pays: "hors_sepa", vop: "non_faite" }), "vop").texte,
  "Hors espace SEPA, la vérification du bénéficiaire n'existe pas. Seul le contre-appel protège.",
);
assert.equal(normalize({ role: "pirate" }).role, "creancier");
assert.equal(normalize({ montantFacture: "-5" }).montantFacture, 0);
assert.equal(normalize({ montantFacture: "abc" }).montantFacture, 0);

const EXP: Record<string, Record<string, string>> = {
  canal: { portail: "ok", main_propre: "ok", email_habituel: "warn", courrier: "warn", telephone_entrant: "warn", email_proche: "bad" },
  contreAppel: { aucune: "bad", numero_message: "bad", numero_habituel: "ok", rencontre: "ok" },
  vop: { concordance: "ok", partielle: "warn", non_concordance: "bad", impossible: "warn", non_faite: "warn" },
  pays: { meme_pays: "ok", autre_zone_euro: "warn", sepa_hors_euro: "warn", hors_sepa: "bad" },
  pression: { aucune: "ok", urgence: "warn", urgence_confidentiel: "bad" },
  validation: { aucune: "bad", une_personne: "warn", double: "ok" },
  documents: { aucun: "warn", rib_seul: "warn", attestation: "ok" },
  messagerie: { aucun_signe: "ok", ne_sait_pas: "warn", redirection: "bad", piratage: "bad" },
  clause: { aucune: "warn", mention: "ok", complete: "ok" },
  situation: { pas_encore: "info", emis: "bad", recupere: "ok" },
};
const AMOUNTS = [
  { montantFacture: "48600", montantVire: "48600", montantRecupere: "6200", montantAVenir: "0" },
  { montantFacture: "0", montantVire: "0", montantRecupere: "0", montantAVenir: "0" },
  { montantFacture: "1234.56", montantVire: "999.99", montantRecupere: "1500", montantAVenir: "250.5" },
  { montantFacture: "1000000000", montantVire: "1000000000", montantRecupere: "1", montantAVenir: "1000000000" },
];
const keys = Object.keys(LABEL_SETS);
const lists = keys.map((key) => Object.keys(LABEL_SETS[key as keyof typeof LABEL_SETS]));
const idx = keys.map(() => 0);
let combos = 0;
for (;;) {
  const overrides: Record<string, string> = {};
  keys.forEach((key, i) => {
    overrides[key] = lists[i][idx[i]] ?? "";
  });
  const am = AMOUNTS[combos % AMOUNTS.length];
  const result = run({ ...overrides, ...am });
  combos += 1;
  const exp = POINTS.map((point) =>
    point.id === "situation" ? EXP.situation[overrides.etat] : EXP[point.id][overrides[point.id]],
  );
  assert.equal(S(result), exp.join(","));
  const nb = exp.filter((statut) => statut === "bad").length;
  const nw = exp.filter((statut) => statut === "warn").length;
  assert.equal(result.nbBad, nb);
  assert.equal(result.nbWarn, nw);
  const facture = Number(am.montantFacture);
  const vire = overrides.etat === "pas_encore" ? 0 : Number(am.montantVire);
  const rec =
    overrides.etat === "recupere" ? vire : overrides.etat === "emis" ? Math.min(Number(am.montantRecupere), vire) : 0;
  assert.equal(result.perte, Math.round(Math.max(0, vire - rec) * 100) / 100);
  assert.equal(result.du, facture);
  if (overrides.etat === "emis") assert.ok(result.verdict.startsWith("Virement détourné probable"));
  else if (nb > 0) assert.ok(result.verdict.startsWith(overrides.etat === "pas_encore" ? "Ne payez pas" : "Risque élevé"));
  else if (nw > 0) assert.ok(result.verdict.startsWith("Risque à réduire"));
  else assert.equal(result.verdict, "Procédure solide : aucun point à revoir.");
  assert.ok(result.actions.length >= 1);
  const blob =
    result.verdict +
    result.recap +
    result.message +
    result.clause +
    result.perteTexte +
    result.perteLabel +
    result.actions.join("") +
    result.controles.map((item) => item.texte).join("");
  assert.equal(BAD.test(blob), false, "valeur cassée");
  if (combos % 97 === 0) assert.equal(FORBIDDEN.test(blob), false, "tiret long dans une sortie");
  if (overrides.etat !== "pas_encore" && result.perte > 0) {
    assert.ok(result.perteLabel.includes(overrides.role === "creancier" ? "Votre client" : "Vous, en principe"));
  }
  let pointer = keys.length - 1;
  while (pointer >= 0 && ++idx[pointer] === lists[pointer].length) {
    idx[pointer] = 0;
    pointer -= 1;
  }
  if (pointer < 0) break;
}
assert.ok(combos >= 20000, `combos ${combos}`);

let dateCases = 0;
const base = parseDate("2020-01-01");
function yearOf(n: number) {
  return new Date(n * 86400000).getUTCFullYear();
}
for (let d = 0; d < 4000; d += 1) {
  const n = base + d;
  const iso = isoDate(n);
  assert.equal(parseDate(iso), n);
  const result = run({ dateEcheance: iso, dateDecouverte: iso, dateVirement: iso, dateDemande: "2019-12-31" });
  assert.equal(result.actionPaiement, fmtDate(addYears(n, 5)));
  assert.equal(result.actionCivile, fmtDate(addYears(n, 5)));
  assert.equal(result.actionPenale, fmtDate(addYears(n, 6)) + " (indicatif)");
  assert.equal(result.delaiLabel, d + 1 === 1 ? "1 jour" : `${d + 1} jours`);
  assert.equal(yearOf(addYears(n, 5)), yearOf(n) + 5);
  dateCases += 1;
}
assert.ok(dateCases >= 1000, `dates ${dateCases}`);
