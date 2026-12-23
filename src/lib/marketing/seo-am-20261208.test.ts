import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_SOUS_TRAITANCE_RGPD,
  BLOG_TOOL_TOLERANCE_QUANTITE,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import { getFunnelTemplate } from "../funnels/templates";
import {
  DEFAULTS,
  LABEL_SETS,
  NUM_BOUNDS,
  NUM_IDS,
  POINTS,
  SLUG,
  STATUT_LABELS,
  clampNum,
  computeSousTraitance,
  dec,
  fmtEur,
  fmtNum,
  fmtPct,
  fmtQte,
  normalize,
  pluriel,
  round2,
} from "./verificateur-sous-traitance-rgpd-article-28";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_RGPD = "sous-traitance-rgpd-article-28-dpa-devis-prestation-b2b";
const BLOG_PRODUITS = "produits-defectueux-directive-2024-2853-logiciel-composant-devis-b2b";
const BLOG_RGPD_PATH = "/blog/sous-traitance-rgpd-article-28-dpa-devis-prestation-b2b";
const BLOG_PRODUITS_PATH = "/blog/produits-defectueux-directive-2024-2853-logiciel-composant-devis-b2b";
const TOOL_PATH = "/outils/verificateur-sous-traitance-rgpd-article-28";
const PRIOR_TOOL = "/outils/calculateur-tolerance-quantite-livree";
const DAY = "2026-12-08";
const DAY_PATHS = [BLOG_RGPD_PATH, TOOL_PATH, BLOG_PRODUITS_PATH];
const TOOL_TITLE = "Vérificateur de contrat de sous-traitance RGPD";
const TOOL_TEXT =
  "Le client vous envoie son DPA avant de signer : douze points de l'article 28, le délai qui reste au client sur 72 heures, le coût du cadre, la clause du devis et le courriel.";
const HUB_113 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_112 = "Cent douze outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; point: string; statut: string; texte: string; demande: string };
type Resultat = {
  controles: Controle[];
  nbOk: number;
  nbWarn: number;
  nbBad: number;
  nbInfo: number;
  etat: string;
  niveau: string;
  verdict: string;
  reste: number | null;
  coutMise: number;
  coutAudits: number;
  coutTotal: number;
  montantDuree: number;
  part: number;
  coutAnnuel: number;
  clause: string;
  actions: string[];
  message: string;
  recap: string;
};

const run = (overrides: Record<string, string> = {}) =>
  computeSousTraitance({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const S = (result: Resultat) => result.controles.map((item) => item.statut).join(",");
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}

assert.equal(SLUG, "verificateur-sous-traitance-rgpd-article-28");
assert.equal(BLOG_TOOL_SOUS_TRAITANCE_RGPD, TOOL_PATH);
assert.equal(BLOG_TOOL_TOLERANCE_QUANTITE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[31]?.slug, BLOG_RGPD);
assert.equal(BLOG_POSTS[32]?.slug, BLOG_PRODUITS);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_RGPD)?.tags, ["funnel", "relances"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_PRODUITS)?.tags, ["catalogue", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RGPD)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PRODUITS)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RGPD)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PRODUITS)?.cover, BLOG_DEMO_SHOTS.devisListe);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RGPD)?.readingMinutes, 36);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PRODUITS)?.readingMinutes, 35);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RGPD)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PRODUITS)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RGPD)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PRODUITS)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_RGPD)?.path, BLOG_RGPD_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PRODUITS)?.path, BLOG_PRODUITS_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_RGPD)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_PRODUITS)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_RGPD]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_PRODUITS]?.length, 10);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_RGPD_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_PRODUITS_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_RGPD_PATH) > paths.indexOf(PRIOR_TOOL));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_RGPD_PATH));
assert.ok(paths.indexOf(BLOG_PRODUITS_PATH) > paths.indexOf(TOOL_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const rgpdTitle = BLOG_POSTS.find((post) => post.slug === BLOG_RGPD)?.title ?? "";
const produitsTitle = BLOG_POSTS.find((post) => post.slug === BLOG_PRODUITS)?.title ?? "";
assert.ok(llms.includes(`${rgpdTitle} : https://www.quotebuilder.co${BLOG_RGPD_PATH}`));
assert.ok(llms.includes(`Vérificateur de contrat de sous-traitance RGPD (article 28) : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.includes(`${produitsTitle} : https://www.quotebuilder.co${BLOG_PRODUITS_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_RGPD_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_TOOL}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_RGPD_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PRODUITS_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-sous-traitance-rgpd-article-28"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur de contrat de sous-traitance RGPD"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-sous-traitance-rgpd-article-28"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-tolerance-quantite-livree"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_113);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(112), HUB_112);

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
  assert.ok((html.match(/<table/g) ?? []).length >= 1, `${slug} markdown tables`);
  assert.ok((blogBody.match(/^[-*] /gm) ?? []).length >= 1, `${slug} bullet lists`);
  assert.ok((html.match(/<blockquote/g) ?? []).length >= 1, `${slug} citations`);
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, `${slug} bullet lists html`);
}

assertBlog(BLOG_RGPD, [
  "article 28",
  "article 33",
  "article 82",
  "article 32",
  "article 26",
  "2021/915",
  "SAN-2022-009",
  "11 160",
  "13 392",
  "33 480",
  "930",
  "1 860",
  "2 790",
  "8,33 %",
  "48 heures",
  "hypothèses d'exemple",
  "Agence / ESN",
  "En attente",
  "Document indicatif, non contractuel.",
  "/outils/verificateur-sous-traitance-rgpd-article-28",
  "/fonctionnalites/espace-prospect",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);
assertBlog(BLOG_PRODUITS, [
  "2024/2853",
  "1245-5",
  "1245-7",
  "1245-10",
  "1245-14",
  "1245-15",
  "1245-16",
  "2005-113",
  "9 décembre 2026",
  "n° 192",
  "article 12, paragraphe 2",
  "44 400",
  "53 280",
  "46 800",
  "4,28 %",
  "15 mars 2037",
  "hypothèses d'exemple",
  "Pièces & sous-traitance",
  "Plan (PDF ou image)",
  "Volume ou quantité",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

const labels: string[] = QUOTE_STATUSES.map((status) => status.label);
assert.deepEqual(labels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);
assert.equal(QUOTE_STATUSES.find((status) => status.label === "Gagné")?.is_closed, true);
assert.equal(QUOTE_STATUSES.find((status) => status.label === "Perdu")?.is_closed, true);
assert.equal(QUOTE_STATUSES.find((status) => status.label === "En attente")?.is_closed, false);
assert.ok(readFileSync(join(process.cwd(), "src/lib/crm/seed.ts"), "utf8").includes("Commencée"));
assert.ok(readFileSync(join(process.cwd(), "src/lib/pdf/quote-pdf.tsx"), "utf8").includes("Document indicatif, non contractuel."));
const agency = getFunnelTemplate("tech_agency");
assert.equal(agency.label, "Agence / ESN");
const agencyNeeds = agency.steps[0]?.questions?.find((question) => question.key === "project_type");
assert.deepEqual(
  ((agencyNeeds?.options as { choices?: { label: string }[] } | undefined)?.choices ?? []).map((choice) => choice.label),
  ["Site / produit", "Renfort / TMA", "Data / SI", "Autre"],
);
const parts = getFunnelTemplate("industry_parts");
assert.equal(parts.label, "Pièces & sous-traitance");
const partsNeeds = parts.steps[0]?.questions?.find((question) => question.key === "project_type");
assert.ok(
  ((partsNeeds?.options as { choices?: { label: string }[] } | undefined)?.choices ?? [])
    .map((choice) => choice.label)
    .includes("Prototype"),
);
assert.ok(
  ((partsNeeds?.options as { choices?: { label: string }[] } | undefined)?.choices ?? [])
    .map((choice) => choice.label)
    .includes("Série"),
);
assert.ok(
  ((partsNeeds?.options as { choices?: { label: string }[] } | undefined)?.choices ?? [])
    .map((choice) => choice.label)
    .includes("Reprise / usinage"),
);
const archetypes = readFileSync(join(process.cwd(), "src/lib/funnels/archetypes.ts"), "utf8");
assert.ok(archetypes.includes('key: "quantity"'));
assert.ok(archetypes.includes('label: "Volume ou quantité"'));
assert.ok(archetypes.includes('key: "notes"'));
assert.ok(archetypes.includes('label: "Contexte"'));
assert.ok(archetypes.includes('key: "timeline"'));
assert.ok(archetypes.includes('label: "Échéance"'));
const configurator = readFileSync(join(process.cwd(), "src/components/configurator/configurator-app.tsx"), "utf8");
assert.ok(configurator.includes("Plan (PDF ou image)"));
assert.ok(configurator.includes('accept="application/pdf,image/jpeg,image/png,image/webp"'));
const rfq = readFileSync(join(process.cwd(), "src/components/configurator/rfq-form.tsx"), "utf8");
assert.ok(rfq.includes("consentement marketing"));
assert.ok(rfq.includes("facultatif"));
assert.equal(existsSync(join(process.cwd(), "src/lib/privacy/erase-contact.ts")), true);
assert.ok(readFileSync(join(process.cwd(), "src/app/(app)/parametres/page.tsx"), "utf8").includes("Données personnelles (RGPD)"));
const builder = readFileSync(join(process.cwd(), "src/lib/funnels/builder.ts"), "utf8");
assert.equal(builder.includes('type: "date"'), false);
assert.equal(builder.includes('"date"'), false);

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
  for (const needle of ["dpa", "sub_processor", "market_placement", "plan_version"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/verificateur-sous-traitance-rgpd-article-28.ts",
  "src/components/marketing/verificateur-sous-traitance-rgpd-article-28-checker.tsx",
  "src/app/(marketing)/outils/verificateur-sous-traitance-rgpd-article-28/page.tsx",
  "src/lib/marketing/seo-am-20261208.test.ts",
  `src/content/blog/${BLOG_RGPD}.md`,
  `src/content/blog/${BLOG_PRODUITS}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_113, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_RGPD)?.title ?? "", "rgpd title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_RGPD)?.description ?? "", "rgpd description");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_PRODUITS)?.title ?? "", "produits title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_PRODUITS)?.description ?? "", "produits description");
for (const item of [...(BLOG_FAQ[BLOG_RGPD] ?? []), ...(BLOG_FAQ[BLOG_PRODUITS] ?? [])]) {
  assertNoDashes(item.q, item.q);
  assertNoDashes(item.a, item.q);
}

const pageSrc = readFileSync(
  join(process.cwd(), "src/app/(marketing)/outils/verificateur-sous-traitance-rgpd-article-28/page.tsx"),
  "utf8",
);
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-sous-traitance-rgpd-article-28-checker.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes("Vérificateur de contrat de sous-traitance RGPD (article 28)"));
assert.ok(pageSrc.includes("Le service achats vous envoie son accord de traitement des données"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal(componentSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 6);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 13);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const href of [
  BLOG_RGPD_PATH,
  "/blog/rgpd-demande-devis-b2b-consentement-conservation",
  "/blog/clause-limitation-responsabilite-devis-b2b",
  "/blog/cgv-conditions-achat-client-devis-b2b",
  "/blog/accord-confidentialite-nda-avant-devis-b2b",
  "/outils/generateur-mention-rgpd-formulaire-devis",
  "/blog/notes-internes-dossier-devis-equipe-b2b",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/fonctionnalites")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("lus sur le site de la CNIL le 8 décembre 2026"));
assert.ok(componentSrc.includes("Non traités : transferts hors de l'Union dans le détail"));
for (const label of [
  "Votre rôle et la forme du contrat",
  "Votre rôle pour cette prestation",
  "Qui décide pourquoi et comment les données sont traitées ?",
  "Forme du contrat",
  "Description du traitement",
  "Nature des données",
  "Ce que prévoit le document",
  "Instructions du client",
  "Confidentialité du personnel",
  "Sécurité",
  "Sous-traitants ultérieurs",
  "Hébergeur, outil de tickets, envoi d'e-mails, sauvegardes.",
  "Aide au client",
  "Fin du contrat",
  "Audits",
  "Transferts hors de l'Union",
  "Notification des violations",
  "Délai demandé pour prévenir le client (heures)",
  "Compté à partir du moment où vous avez connaissance de l'incident.",
  "Ce que le cadre vous coûte",
  "Temps de mise en place (jours)",
  "Relecture, annexes, contrats de vos propres sous-traitants.",
  "Audits et questionnaires (jours par an)",
  "Tarif journalier (€ HT)",
  "Montant annuel du devis (€ HT)",
  "Durée du contrat (ans)",
  "Le résultat",
  "Niveau",
  "Points bloquants / à revoir",
  "Temps qui reste au client sur ses 72 heures",
  "Mise en place du cadre (HT)",
  "Audits sur la durée du contrat (HT)",
  "Coût total du cadre RGPD (HT)",
  "Part du contrat sur sa durée",
  "Le contrôle point par point",
  "La clause à écrire dans votre devis",
  "Ce qu'il faut faire",
  "Le courriel au client",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 19);
assert.equal(POINTS.length, 12);
assert.equal(Object.keys(LABEL_SETS).length, 13);
assert.deepEqual([...NUM_IDS], ["delaiHeures", "joursMiseEnPlace", "joursAuditAn", "tjm", "montantAnnuel", "dureeAns"]);
assert.deepEqual(NUM_BOUNDS.delaiHeures, [0, 720, 24]);
assert.equal(fmtNum(1234567.891), "1 234 567,89");
assert.equal(fmtNum(0.5), "0,50");
assert.equal(fmtNum(9.999), "10");
assert.equal(fmtQte(1.5), "1,5");
assert.equal(fmtQte(2), "2");
assert.equal(fmtEur(930), "930 €");
assert.equal(fmtEur(33480), "33 480 €");
assert.equal(fmtEur(4468.8), "4 468,80 €");
assert.equal(fmtPct(8.33), "8,33 %");
assert.equal(fmtPct(8), "8,00 %");
assert.equal(dec("1 234,5"), 1234.5);
assert.ok(Number.isNaN(dec("abc")) && Number.isNaN(dec("")) && Number.isNaN(dec(null)));
const say = pluriel as (n: number, word: string, plural?: string) => string;
assert.equal(say(1, "jour"), "1 jour");
assert.equal(say(1.5, "jour"), "1,5 jour");
assert.equal(say(2, "jour"), "2 jours");
assert.equal(say(48, "heure"), "48 heures");
assert.equal(say(0, "point"), "0 point");
assert.equal(say(3, "point bloquant", "points bloquants"), "3 points bloquants");
assert.equal(round2(1.005 + 1e-9), 1.01);
assert.equal(clampNum("abc", 0, 10, 4), 4);
assert.equal(clampNum("50", 0, 10, 4), 10);
assert.equal(clampNum("-3", 0, 10, 4), 0);

const empty = normalize({}) as { role: string; delaiHeures: number; dureeAns: number; tjm: number };
assert.equal(empty.role, "st");
assert.equal(empty.delaiHeures, 24);
assert.equal(empty.dureeAns, 1);
assert.equal(empty.tjm, 0);
const clamped = normalize({
  ...DEFAULTS,
  delaiHeures: "9999",
  dureeAns: "0",
  joursMiseEnPlace: "1.3",
  joursAuditAn: "-2",
  role: "pirate",
  tjm: "620,4",
}) as { delaiHeures: number; dureeAns: number; joursMiseEnPlace: number; joursAuditAn: number; role: string; tjm: number };
assert.equal(clamped.delaiHeures, 720);
assert.equal(clamped.dureeAns, 1);
assert.equal(clamped.joursMiseEnPlace, 1.5);
assert.equal(clamped.joursAuditAn, 0);
assert.equal(clamped.role, "st");
assert.equal(clamped.tjm, 620.4);
assert.equal((normalize(null) as { montantAnnuel: number }).montantAnnuel, 0);

const d = run({});
assert.equal(S(d), "ok,ok,warn,ok,ok,warn,ok,warn,ok,ok,warn,ok");
assert.equal(d.nbBad, 0);
assert.equal(d.nbWarn, 4);
assert.equal(d.nbOk, 8);
assert.equal(d.niveau, "À cadrer");
assert.equal(d.verdict, "Contrat signable après ajustements : 4 points à revoir.");
assert.equal(d.reste, 48);
assert.equal(d.coutMise, 930);
assert.equal(d.coutAudits, 1860);
assert.equal(d.coutTotal, 2790);
assert.equal(d.montantDuree, 33480);
assert.equal(d.part, 8.33);
assert.equal(d.coutAnnuel, 930);
assert.ok(C(d, "violation").texte.startsWith("24 heures pour prévenir le client : il lui reste 48 heures sur les 72 heures"));
assert.ok(
  d.clause.startsWith(
    "Protection des données personnelles. Pour l'exécution de la présente prestation, [Prestataire] traite des données à caractère personnel pour le compte de [Client], en qualité de sous-traitant au sens de l'article 28",
  ),
);
assert.ok(d.clause.includes("signale toute violation de données dans les 24 heures suivant sa connaissance"));
assert.ok(d.message.startsWith("Objet : votre accord de traitement des données, devis n° [numéro]"));
assert.equal(d.actions.length, 6);
assert.ok(d.recap.includes("Devis : 11 160 € HT par an sur 3 ans, soit 33 480 € HT"));
assert.ok(d.recap.includes("Cadre RGPD : mise en place 930 € HT, audits 1 860 € HT, total 2 790 € HT (8,33 % du contrat)"));

let r = run({ delaiHeures: "12" });
assert.equal(C(r, "violation").statut, "warn");
assert.equal(r.reste, 60);
r = run({ delaiHeures: "48" });
assert.equal(C(r, "violation").statut, "ok");
assert.equal(r.reste, 24);
r = run({ delaiHeures: "60" });
assert.equal(C(r, "violation").statut, "warn");
r = run({ delaiHeures: "72" });
assert.equal(C(r, "violation").statut, "bad");
assert.equal(r.reste, 0);
r = run({ sousTraitants: "silence" });
assert.equal(r.niveau, "À compléter");
assert.equal(r.verdict, "À compléter avant de signer : 1 point bloquant, 4 points à revoir.");
r = run({ securite: "generale", sensibles: "oui" });
assert.equal(C(r, "securite").statut, "bad");
r = run({ description: "complet", securite: "annexe", assistance: "oui", audits: "encadre" });
assert.equal(r.niveau, "Conforme");
assert.equal(r.verdict, "Contrat conforme à l'article 28 sur les 12 points contrôlés.");
r = run({ role: "aucun" });
assert.equal(r.niveau, "Sans objet");
assert.equal(r.nbInfo, 12);
r = run({ role: "rt" });
assert.equal(r.niveau, "Hors article 28");
r = run({ role: "conjoint" });
assert.equal(r.niveau, "Accord article 26");
assert.equal(r.nbWarn, 1);
r = run({ joursAuditAn: "0" });
assert.equal(r.coutTotal, 930);

const sweepIds = ["role", "ecrit", "securite", "sensibles", "sousTraitants", "violation", "audits", "transferts"] as const;
const sweepLists = sweepIds.map((key) => Object.keys(LABEL_SETS[key]));
const sweepCombos: Record<string, string>[] = [];
function rec(i: number, acc: Record<string, string>) {
  if (i === sweepIds.length) {
    sweepCombos.push({ ...acc });
    return;
  }
  for (const value of sweepLists[i] ?? []) {
    acc[sweepIds[i] ?? ""] = value;
    rec(i + 1, acc);
  }
}
rec(0, {});
assert.equal(sweepCombos.length, 4 * 4 * 3 * 2 * 4 * 3 * 3 * 4);
const NUMSETS = [
  { delaiHeures: "24", joursMiseEnPlace: "1.5", joursAuditAn: "1", tjm: "620", montantAnnuel: "11160", dureeAns: "3" },
  { delaiHeures: "12", joursMiseEnPlace: "0", joursAuditAn: "0", tjm: "0", montantAnnuel: "0", dureeAns: "1" },
  { delaiHeures: "72", joursMiseEnPlace: "4", joursAuditAn: "2.5", tjm: "980", montantAnnuel: "250000", dureeAns: "5" },
  { delaiHeures: "0", joursMiseEnPlace: "100", joursAuditAn: "50", tjm: "10000", montantAnnuel: "100000000", dureeAns: "20" },
];
function refStatut(x: Record<string, string | number>, h: number) {
  if (x.role !== "st") return null;
  const s: Record<string, string> = {};
  s.role = "ok";
  s.ecrit = { signe: "ok", devis: "ok", email: "warn", rien: "bad" }[String(x.ecrit)] ?? "";
  s.description = { complet: "ok", partiel: "warn", absent: "bad" }[String(x.description)] ?? "";
  s.instructions = x.instructions === "oui" ? "ok" : "bad";
  s.confidentialite = x.confidentialite === "oui" ? "ok" : "bad";
  s.securite = x.securite === "annexe" ? "ok" : x.securite === "absent" ? "bad" : x.sensibles === "oui" ? "bad" : "warn";
  s.sousTraitants = { specifique: "ok", generale: "ok", interdit: "warn", silence: "bad" }[String(x.sousTraitants)] ?? "";
  s.assistance = { oui: "ok", partiel: "warn", non: "bad" }[String(x.assistance)] ?? "";
  s.violation =
    x.violation === "meilleurs" ? "ok" : x.violation === "absent" ? "bad" : h === 0 ? "warn" : h < 24 ? "warn" : h <= 48 ? "ok" : h < 72 ? "warn" : "bad";
  s.finContrat = { choix: "ok", suppression: "warn", absent: "bad" }[String(x.finContrat)] ?? "";
  s.audits = { encadre: "ok", libre: "warn", absent: "bad" }[String(x.audits)] ?? "";
  s.transferts = { aucun: "ok", cct: "ok", nonencadre: "bad", inconnu: "warn" }[String(x.transferts)] ?? "";
  return POINTS.map((point) => s[point.id]).join(",");
}
let nCombos = 0;
for (const set of NUMSETS) {
  for (const combo of sweepCombos) {
    nCombos += 1;
    const input = { ...DEFAULTS, ...set, ...combo };
    const result = computeSousTraitance(input) as unknown as Resultat;
    const x = normalize(input) as Record<string, string | number>;
    const ref = refStatut(x, Number(x.delaiHeures));
    if (ref) assert.equal(S(result), ref);
    else {
      assert.equal(result.nbInfo + result.nbWarn, 12);
      assert.equal(result.nbBad, 0);
      assert.equal(result.nbOk, 0);
    }
    assert.equal(result.controles.length, 12);
    assert.equal(result.nbBad + result.nbWarn + result.nbOk + result.nbInfo, 12);
    for (const item of result.controles) {
      assert.ok(["ok", "warn", "bad", "info"].includes(item.statut));
      assert.equal(BAD.test(item.texte), false, item.texte);
      assert.equal(FORBIDDEN.test(item.texte), false);
    }
    assert.ok(Math.abs(result.coutTotal - (Number(x.joursMiseEnPlace) * Number(x.tjm) + Number(x.joursAuditAn) * Number(x.tjm) * Number(x.dureeAns))) < 0.011);
    if (result.montantDuree > 0) assert.ok(Math.abs(result.part - (result.coutTotal / result.montantDuree) * 100) < 0.006);
    if (x.violation === "delai") assert.equal(result.reste, Math.max(0, 72 - Number(x.delaiHeures)));
    else assert.equal(result.reste, null);
    for (const text of [result.verdict, result.niveau, result.clause, result.message, result.recap, ...result.actions]) {
      assert.equal(BAD.test(text), false, text);
      assert.equal(FORBIDDEN.test(text), false);
      assert.equal(text.includes("undefined"), false);
    }
    assert.ok(Number.isFinite(result.coutTotal) && Number.isFinite(result.part) && Number.isFinite(result.coutMise));
    assert.ok(result.actions.length >= 1);
  }
}
assert.equal(nCombos, 55296);

for (let h = 0; h <= 720; h += 1) {
  const delayed = run({ delaiHeures: String(h) });
  const exp = h === 0 ? "warn" : h < 24 ? "warn" : h <= 48 ? "ok" : h < 72 ? "warn" : "bad";
  assert.equal(C(delayed, "violation").statut, exp, `délai ${h}`);
  assert.equal(delayed.reste, Math.max(0, 72 - h));
}
