import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_CHANGEMENT_RIB,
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
  NUM_IDS,
  POINTS,
  SLUG,
  STATUT_LABELS,
  bornes,
  clampNum,
  computeTolerance,
  dec,
  fmtEur,
  fmtNum,
  fmtPct,
  fmtSigne,
  normalize,
  pluriel,
  round2,
} from "./calculateur-tolerance-quantite-livree";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "tolerance-quantite-livree-surplus-manquant-facturation-devis-b2b";
const BLOG_PATH = "/blog/tolerance-quantite-livree-surplus-manquant-facturation-devis-b2b";
const TOOL_PATH = "/outils/calculateur-tolerance-quantite-livree";
const PRIOR_TOOL = "/outils/verificateur-changement-rib-fraude-virement";
const DAY = "2026-12-07";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur de tolérance de quantité livrée";
const TOOL_TEXT =
  "Livré plus ou moins que commandé : fourchette admise, quantité et montant à facturer, surplus ou manquant hors tolérance, huit points, la clause et le courrier.";
const HUB_112 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_111 = "Cent onze outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; point: string; statut: string; texte: string };
type Resultat = {
  controles: Controle[];
  nbOk: number;
  nbWarn: number;
  nbBad: number;
  nbInfo: number;
  etat: string;
  niveau: string;
  verdict: string;
  qMin: number;
  qMax: number;
  ecart: number;
  ecartPct: number;
  situation: string;
  surplusHors: number;
  manquantHors: number;
  reliquat: number;
  qFact: number;
  montantCommande: number;
  montantHt: number;
  montantTva: number;
  montantTtc: number;
  ecartMontant: number;
  nonFacture: number;
  coutSurplus: number;
  coutReliquat: number;
  coutEcart: number;
  margeSurplus: number;
  tPlus: number;
  tMoins: number;
  clause: string;
  actions: string[];
  message: string;
  recap: string;
  x: { Qc: number; Ql: number; P: number; tva: number; tolP: number; tolM: number; base: string };
};

const run = (overrides: Record<string, string> = {}) =>
  computeTolerance({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const S = (result: Resultat) => result.controles.map((item) => item.statut).join(",");
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}

assert.equal(SLUG, "calculateur-tolerance-quantite-livree");
assert.equal(BLOG_TOOL_TOLERANCE_QUANTITE, TOOL_PATH);
assert.equal(BLOG_TOOL_CHANGEMENT_RIB, PRIOR_TOOL);
assert.equal(BLOG_POSTS[33]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisListe);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 46);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf(PRIOR_TOOL));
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
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_TOOL}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-tolerance-quantite-livree"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur de tolérance de quantité livrée"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-tolerance-quantite-livree"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-changement-rib-fraude-virement"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_112);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(111), HUB_111);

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
    "1119",
    "1120",
    "1194",
    "1217",
    "1223",
    "1604",
    "1616",
    "1619",
    "article 52",
    "article 39",
    "article 51",
    "article 38",
    "janvier 1997",
    "4 468,80",
    "893,76",
    "5 362,56",
    "166,40",
    "4 620",
    "3 864",
    "3 679,20",
    "502,40",
    "102,40",
    "hypothèses d'exemple",
    "Gagné",
    "Volume ou quantité",
    "/outils/calculateur-tolerance-quantite-livree",
    "/fonctionnalites/espace-prospect",
  ]) {
    assert.ok(norm.includes(needle), `blog missing ${needle}`);
  }
  assert.doesNotMatch(blogBody, /\/blog\/espace-prospect-devis-en-ligne/);
  const html = articleHtml(blogBody);
  assert.ok((html.match(/<table/g) ?? []).length >= 1, "markdown tables");
  assert.ok((blogBody.match(/^[-*] /gm) ?? []).length >= 1, "bullet lists");
  assert.ok((html.match(/<blockquote/g) ?? []).length >= 1, "citations");
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, "bullet lists html");
}

const labels: string[] = QUOTE_STATUSES.map((status) => status.label);
assert.deepEqual(labels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);
assert.equal(QUOTE_STATUSES.find((status) => status.label === "Gagné")?.is_closed, true);
assert.equal(QUOTE_STATUSES.find((status) => status.label === "Perdu")?.is_closed, true);
assert.equal(QUOTE_STATUSES.find((status) => status.label === "En attente")?.is_closed, false);
assert.deepEqual(labels.slice(labels.indexOf("Gagné") + 1), ["Perdu", "En attente"]);
for (const absent of ["Livré", "Livré partiellement", "Reliquat à livrer", "Soldé"]) {
  assert.equal(labels.includes(absent), false, absent);
}
const builder = readFileSync(join(process.cwd(), "src/lib/funnels/builder.ts"), "utf8");
assert.equal(builder.includes('type: "date"'), false);
assert.equal(builder.includes('"date"'), false);
assert.ok(builder.includes("min: 0, max: 10000, step: 1"));
assert.ok(readFileSync(join(process.cwd(), "src/lib/pdf/quote-pdf.tsx"), "utf8").includes("Document indicatif, non contractuel."));
const archetypes = readFileSync(join(process.cwd(), "src/lib/funnels/archetypes.ts"), "utf8");
assert.ok(archetypes.includes('key: "quantity"'));
assert.ok(archetypes.includes('label: "Volume ou quantité"'));
assert.ok(archetypes.includes('help_text: "Ordre de grandeur"'));
assert.ok(archetypes.includes('placeholder: "Ex. 2 000 pièces, 1 série proto"'));
assert.ok(archetypes.includes('type: "text"'));
for (const [id, label] of [
  ["industry_parts", "Pièces & sous-traitance"],
  ["industry_packaging", "Emballages"],
  ["industry_lab", "Labos & fabrication"],
] as const) {
  const template = getFunnelTemplate(id);
  assert.equal(template.id, id);
  assert.equal(template.label, label);
  const quantity = template.steps[0]?.questions?.find((question) => question.key === "quantity");
  assert.ok(quantity, id);
  assert.equal(quantity?.type, "text");
  assert.equal(quantity?.label, "Volume ou quantité");
  assert.equal(quantity?.help_text, "Ordre de grandeur");
  assert.equal((quantity?.options as { placeholder?: string } | undefined)?.placeholder, "Ex. 2 000 pièces, 1 série proto");
}
const configurator = readFileSync(join(process.cwd(), "src/components/configurator/configurator-app.tsx"), "utf8");
const qteAt = configurator.indexOf("Qté");
assert.ok(qteAt >= 0);
assert.ok(configurator.slice(qteAt, qteAt + 250).includes("min={1}"));

function filesUnder(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...filesUnder(full));
    else out.push(full);
  }
  return out;
}
const productNeedles = ["toleran", "min_qty", "min_quantity", "moq", "pack_size"];
for (const dir of ["src/lib/catalog", "supabase/migrations"]) {
  for (const file of filesUnder(join(process.cwd(), dir))) {
    const text = readFileSync(file, "utf8").toLowerCase();
    for (const needle of productNeedles) {
      assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
    }
  }
}

const added = [
  "src/lib/marketing/calculateur-tolerance-quantite-livree.ts",
  "src/components/marketing/calculateur-tolerance-quantite-livree-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-tolerance-quantite-livree/page.tsx",
  "src/lib/marketing/seo-pm-20261207.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);

const pageSrc = readFileSync(
  join(process.cwd(), "src/app/(marketing)/outils/calculateur-tolerance-quantite-livree/page.tsx"),
  "utf8",
);
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-tolerance-quantite-livree-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Vous avez livré 5 320 étuis pour une commande de 5 000, ou 4 380 seulement."));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal(componentSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 8);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 6);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const href of [
  BLOG_PATH,
  "/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b",
  "/blog/cgv-conditions-achat-client-devis-b2b",
  "/blog/reduction-prix-execution-imparfaite-article-1223-devis-b2b",
  "/blog/retour-marchandise-reprise-avoir-restockage-devis-b2b",
  "/blog/bon-a-tirer-bat-validation-avant-production-devis-b2b",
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
assert.ok(componentSrc.includes("Non traités : vente à un consommateur"));
for (const label of [
  "La tolérance",
  "Où la tolérance est écrite",
  "Un document particulier accepté l'emporte sur les conditions générales.",
  "Sens de la tolérance",
  "Tolérance en plus (%)",
  "Tolérance en moins (%)",
  "Quantité minimale ferme",
  "Un minimum ferme supprime la tolérance en moins.",
  "Type de vente",
  "La commande et la livraison",
  "Quantité commandée",
  "Quantité livrée (bon de livraison)",
  "Prix unitaire (€ HT)",
  "Pour un prix global, saisissez le prix global divisé par la quantité commandée.",
  "Mode de prix",
  "Taux de TVA (%)",
  "Réaction du client",
  "Ce que l'écart vous coûte",
  "Coût de revient unitaire (€)",
  "Frais fixes d'une relance de fabrication (€ HT)",
  "Calage, réglage, transport du reliquat. Ordre de grandeur à adapter.",
  "Le résultat",
  "Situation",
  "Fourchette admise",
  "Écart livré par rapport à la commande",
  "Quantité à facturer",
  "Montant à facturer (HT)",
  "TVA",
  "Montant à facturer (TTC)",
  "Écart de facturation par rapport à la commande (HT)",
  "Hors fourchette (surplus / manquant)",
  "Coût de l'écart pour vous",
  "Points bloquants / à revoir",
  "Le contrôle point par point",
  "La clause à écrire dans vos devis",
  "Ce qu'il faut faire",
  "Le courrier au client",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 14);
assert.equal(POINTS.length, 8);
assert.equal(Object.keys(LABEL_SETS).length, 6);
assert.deepEqual(
  [...NUM_IDS],
  ["tolerancePlus", "toleranceMoins", "quantiteCommandee", "quantiteLivree", "prixUnitaire", "tva", "coutRevient", "coutRelance"],
);
assert.equal(fmtNum(1234567.891), "1 234 567,89");
assert.equal(fmtNum(0.5), "0,50");
assert.equal(fmtNum(-620), "-620");
assert.equal(fmtNum(9.999), "10");
assert.equal(fmtEur(4468.8), "4 468,80 €");
assert.equal(fmtPct(6.4), "6,40 %");
assert.equal(fmtSigne(320), "+320");
assert.equal(fmtSigne(-620), "-620");
assert.equal(fmtSigne(0), "0");
assert.equal(dec("1 234,5"), 1234.5);
assert.ok(Number.isNaN(dec("abc")) && Number.isNaN(dec("")) && Number.isNaN(dec(null)));
const say = pluriel as (n: number, word: string, plural?: string) => string;
assert.equal(say(1, "point"), "1 point");
assert.equal(say(2, "point"), "2 points");
assert.equal(say(1200, "pièce"), "1 200 pièces");
assert.equal(say(2, "point bloquant", "points bloquants"), "2 points bloquants");
assert.equal(round2(1.005 + 1e-9), 1.01);
assert.equal(clampNum("abc", 0, 10, 4), 4);
assert.equal(clampNum("50", 0, 10, 4), 10);
assert.equal(clampNum("-3", 0, 10, 4), 0);
assert.deepEqual(bornes(5000, 10, 10), { qMin: 4500, qMax: 5500 });
assert.deepEqual(bornes(5000, 0, 0), { qMin: 5000, qMax: 5000 });
assert.deepEqual(bornes(333, 10, 10), { qMin: 300, qMax: 366 });
assert.deepEqual(bornes(1999, 6.5, 6.5), { qMin: 1870, qMax: 2128 });
assert.deepEqual(bornes(0, 10, 10), { qMin: 0, qMax: 0 });

const empty = normalize({}) as { Qc: number; Ql: number; base: string; P: number };
assert.equal(empty.Qc, 0);
assert.equal(empty.Ql, 0);
assert.equal(empty.base, DEFAULTS.base);
const clamped = normalize({
  ...DEFAULTS,
  tolerancePlus: "80",
  toleranceMoins: "-4",
  tva: "99",
  quantiteLivree: "12.6",
}) as { tolP: number; tolM: number; tva: number; Ql: number };
assert.equal(clamped.tolP, 50);
assert.equal(clamped.tolM, 0);
assert.equal(clamped.tva, 25);
assert.equal(clamped.Ql, 13);
const pirate = normalize({ ...DEFAULTS, base: "pirate", quantiteCommandee: "99999999" }) as { base: string; Qc: number };
assert.equal(pirate.base, DEFAULTS.base);
assert.equal(pirate.Qc, 10000000);
assert.equal((normalize(null) as { P: number }).P, 0);

const d = run({});
assert.equal(S(d), "warn,info,ok,ok,info,info,info,info");
assert.equal(d.nbBad, 0);
assert.equal(d.nbWarn, 1);
assert.equal(d.niveau, "À cadrer");
assert.equal(d.verdict, "Facturable sous conditions : 1 point à revoir.");
assert.equal(d.qMin, 4500);
assert.equal(d.qMax, 5500);
assert.equal(d.ecart, 320);
assert.equal(d.ecartPct, 6.4);
assert.equal(d.situation, "dans");
assert.equal(d.qFact, 5320);
assert.equal(d.montantCommande, 4200);
assert.equal(d.montantHt, 4468.8);
assert.equal(d.montantTva, 893.76);
assert.equal(d.montantTtc, 5362.56);
assert.equal(d.ecartMontant, 268.8);
assert.equal(d.margeSurplus, 102.4);
assert.equal(d.surplusHors, 0);
assert.equal(d.manquantHors, 0);
assert.equal(d.coutEcart, 0);
assert.ok(d.clause.startsWith("Tolérance de quantité. En raison des aléas de fabrication, la quantité livrée peut différer de la quantité commandée de plus ou moins 10 %."));
assert.ok(d.message.startsWith("Objet : commande de 5 000 pièces, livraison du [date], quantité livrée 5 320"));
assert.ok(d.message.includes("soit un écart de +320 pièces (+6,40 %)"));
assert.ok(d.message.includes("dans nos conditions générales de vente, de 4 500 à 5 500 pièces"));
assert.equal(d.actions.length, 2);
assert.ok(d.recap.includes("À facturer : 5 320 pièces, 4 468,80 € HT, TVA 893,76 €, 5 362,56 € TTC"));
assert.ok(d.recap.includes("Écart de facturation par rapport à la commande : +268,80 € HT"));

let r = run({ base: "cga" });
assert.equal(r.tPlus, 0);
assert.equal(r.tMoins, 0);
assert.equal(r.qMin, 5000);
assert.equal(r.qMax, 5000);
assert.equal(r.situation, "surplus");
assert.equal(r.surplusHors, 320);
assert.equal(r.qFact, 5000);
assert.equal(r.montantHt, 4200);
assert.equal(r.montantTtc, 5040);
assert.equal(r.nonFacture, 320);
assert.equal(r.coutSurplus, 166.4);
assert.equal(C(r, "situation").statut, "bad");
assert.equal(r.niveau, "Écart à régler");
assert.equal(r.verdict, "Écart à régler avant de facturer : 1 point bloquant, 1 point à revoir.");
r = run({ base: "cga", acceptation: "accord" });
assert.equal(r.qFact, 5320);
assert.equal(r.montantHt, 4468.8);
assert.equal(r.coutEcart, 0);
assert.equal(C(r, "situation").statut, "ok");
r = run({ base: "devis" });
assert.equal(r.nbWarn, 0);
assert.equal(r.nbBad, 0);
assert.equal(r.niveau, "Conforme");
assert.equal(r.verdict, "Livraison dans la tolérance : facturez 5 320 pièces.");
r = run({ quantiteLivree: "4380" });
assert.equal(r.situation, "manquant");
assert.equal(r.manquantHors, 120);
assert.equal(r.reliquat, 620);
assert.equal(r.qFact, 4380);
assert.equal(r.montantHt, 3679.2);
assert.equal(r.montantTva, 735.84);
assert.equal(r.montantTtc, 4415.04);
assert.equal(r.coutReliquat, 502.4);
assert.equal(r.ecartMontant, -520.8);
assert.equal(r.ecartPct, -12.4);
assert.ok(r.message.includes("Il manque 120 pièces pour atteindre le bas de la tolérance (4 500) et 620 pièces pour atteindre la commande."));
r = run({ quantiteLivree: "4600" });
assert.equal(r.situation, "dans");
assert.equal(r.montantHt, 3864);
assert.equal(r.ecartMontant, -336);
r = run({ quantiteLivree: "4600", facturation: "forfait" });
assert.equal(r.qFact, 5000);
assert.equal(r.montantHt, 4200);
assert.equal(C(r, "facturation").statut, "warn");
r = run({ facturation: "forfait" });
assert.equal(r.montantHt, 4200);
assert.equal(r.nonFacture, 320);
assert.equal(r.coutSurplus, 166.4);
assert.equal(C(r, "facturation").statut, "info");
r = run({ quantiteLivree: "4380", facturation: "forfait" });
assert.equal(r.montantHt, 3679.2);
assert.equal(C(r, "facturation").statut, "warn");
r = run({ quantiteLivree: "5800" });
assert.equal(r.surplusHors, 300);
assert.equal(r.qFact, 5500);
assert.equal(r.montantHt, 4620);
assert.equal(r.coutSurplus, 156);
r = run({ minimum: "oui", quantiteLivree: "4850" });
assert.equal(r.qMin, 5000);
assert.equal(r.qMax, 5500);
assert.equal(r.situation, "manquant");
assert.equal(C(r, "minimum").statut, "bad");
assert.equal(r.nbBad, 2);
assert.ok(r.clause.includes("qui est un minimum ferme"));
r = run({ sens: "plus", quantiteLivree: "4990" });
assert.equal(r.qMin, 5000);
assert.equal(r.situation, "manquant");
r = run({ sens: "moins", quantiteLivree: "5001" });
assert.equal(r.qMax, 5000);
assert.equal(r.situation, "surplus");
assert.equal(r.qFact, 5000);
r = run({ vente: "cvim" });
assert.ok(C(r, "vente").texte.includes("article 52"));
r = run({ vente: "cvim", quantiteLivree: "4600" });
assert.equal(C(r, "vente").statut, "warn");
assert.ok(C(r, "vente").texte.includes("article 39"));
r = run({ acceptation: "refus" });
assert.equal(C(r, "acceptation").statut, "warn");
r = run({ acceptation: "refus", base: "aucune" });
assert.equal(C(r, "acceptation").statut, "bad");
assert.equal(C(r, "base").statut, "warn");
r = run({ base: "aucune", quantiteLivree: "5000" });
assert.equal(C(r, "base").statut, "info");
assert.equal(r.situation, "exacte");
assert.equal(r.nbBad + r.nbWarn, 0);
r = run({ quantiteLivree: "0" });
assert.equal(r.niveau, "Sans objet");
assert.equal(r.qFact, 0);
assert.equal(r.montantHt, 0);
assert.equal(r.etat, "neutral");
r = run({ quantiteCommandee: "0" });
assert.equal(r.niveau, "Sans objet");
r = run({ tolerancePlus: "5", toleranceMoins: "8" });
assert.ok(r.clause.includes("dépasser la quantité commandée de 5 % au plus, ou lui être inférieure de 8 % au plus"));

const selIds = Object.keys(LABEL_SETS);
const lists = selIds.map((key) => Object.keys(LABEL_SETS[key as keyof typeof LABEL_SETS]));
const combos: Record<string, string>[] = [];
function rec(i: number, acc: Record<string, string>) {
  if (i === selIds.length) {
    combos.push({ ...acc });
    return;
  }
  for (const value of lists[i] ?? []) {
    acc[selIds[i] ?? ""] = value;
    rec(i + 1, acc);
  }
}
rec(0, {});
assert.equal(combos.length, 5 * 3 * 2 * 3 * 2 * 4);
const SETS = [
  { quantiteCommandee: "5000", quantiteLivree: "5320", prixUnitaire: "0.84", tolerancePlus: "10", toleranceMoins: "10" },
  { quantiteCommandee: "5000", quantiteLivree: "4380", prixUnitaire: "0.84", tolerancePlus: "10", toleranceMoins: "10" },
  { quantiteCommandee: "5000", quantiteLivree: "5800", prixUnitaire: "0.84", tolerancePlus: "10", toleranceMoins: "10" },
  { quantiteCommandee: "5000", quantiteLivree: "5000", prixUnitaire: "0.84", tolerancePlus: "10", toleranceMoins: "10" },
  { quantiteCommandee: "1999", quantiteLivree: "2128", prixUnitaire: "1.37", tolerancePlus: "6.5", toleranceMoins: "6.5" },
  { quantiteCommandee: "1999", quantiteLivree: "1869", prixUnitaire: "1.37", tolerancePlus: "6.5", toleranceMoins: "6.5" },
  { quantiteCommandee: "120000", quantiteLivree: "117600", prixUnitaire: "0.031", tolerancePlus: "2", toleranceMoins: "2" },
  { quantiteCommandee: "333", quantiteLivree: "367", prixUnitaire: "48.5", tolerancePlus: "10", toleranceMoins: "5" },
  { quantiteCommandee: "1", quantiteLivree: "2", prixUnitaire: "15000", tolerancePlus: "50", toleranceMoins: "50" },
  { quantiteCommandee: "800", quantiteLivree: "0", prixUnitaire: "12", tolerancePlus: "10", toleranceMoins: "10" },
  { quantiteCommandee: "0", quantiteLivree: "50", prixUnitaire: "12", tolerancePlus: "10", toleranceMoins: "10" },
  { quantiteCommandee: "10000000", quantiteLivree: "9999999", prixUnitaire: "1000000", tolerancePlus: "0", toleranceMoins: "0" },
];
function refBornes(qc: number, tp: number, tm: number) {
  const a = qc * (200 - Math.round(tm * 2));
  const b = qc * (200 + Math.round(tp * 2));
  return {
    qMin: Math.ceil(a / 200 - 1e-12) === a / 200 ? a / 200 : Math.floor(a / 200) + 1,
    qMax: Math.floor(b / 200),
  };
}
let nCombos = 0;
for (const set of SETS) {
  for (const combo of combos) {
    nCombos += 1;
    const input = { ...DEFAULTS, ...set, ...combo };
    const result = computeTolerance(input) as unknown as Resultat;
    const x = normalize(input) as Resultat["x"] & { tolP: number; tolM: number };
    const opp = combo.base !== "aucune" && combo.base !== "cga";
    const tp = opp && combo.sens !== "moins" ? x.tolP : 0;
    const tm = opp && combo.sens !== "plus" && combo.minimum !== "oui" ? x.tolM : 0;
    const bounds = refBornes(x.Qc, tp, tm);
    assert.equal(result.qMin, Math.max(0, bounds.qMin));
    assert.equal(result.qMax, bounds.qMax);
    assert.ok(result.qMin <= x.Qc && x.Qc <= result.qMax);
    const sansObjet = x.Qc === 0 || x.Ql === 0;
    const situation = sansObjet ? "sansObjet" : x.Ql === x.Qc ? "exacte" : x.Ql > result.qMax ? "surplus" : x.Ql < result.qMin ? "manquant" : "dans";
    assert.equal(result.situation, situation);
    const accord = combo.acceptation === "accord";
    const qFact = sansObjet ? 0 : combo.facturation === "unitaire" ? (situation === "surplus" && !accord ? result.qMax : x.Ql) : situation === "manquant" ? x.Ql : x.Qc;
    assert.equal(result.qFact, qFact);
    assert.ok(Math.abs(result.montantHt - qFact * x.P) < 0.006);
    assert.ok(Math.abs(result.montantTtc - result.montantHt - result.montantTva) < 0.006);
    assert.ok(Math.abs(result.montantTva - (result.montantHt * x.tva) / 100) < 0.006);
    assert.ok(result.qFact <= Math.max(x.Ql, x.Qc));
    if (combo.facturation === "unitaire") assert.ok(result.qFact <= x.Ql);
    assert.ok(result.coutEcart >= 0 && result.surplusHors >= 0 && result.manquantHors >= 0);
    assert.equal(result.controles.length, 8);
    assert.deepEqual(
      result.controles.map((item) => item.id),
      POINTS.map((point) => point.id),
    );
    for (const item of result.controles) {
      assert.ok(["ok", "warn", "bad", "info"].includes(item.statut));
      assert.equal(BAD.test(item.texte), false, item.texte);
      assert.equal(FORBIDDEN.test(item.texte), false);
    }
    assert.equal(result.nbBad + result.nbWarn + result.nbOk + result.nbInfo, 8);
    for (const text of [result.verdict, result.niveau, result.clause, result.message, result.recap, ...result.actions]) {
      assert.equal(BAD.test(text), false, text);
      assert.equal(FORBIDDEN.test(text), false);
    }
    if (!sansObjet) assert.ok(result.actions.length >= 1);
    if (result.nbBad > 0) assert.ok(result.verdict.startsWith("Écart à régler"));
    else if (result.nbWarn > 0 && !sansObjet) assert.ok(result.verdict.startsWith("Facturable sous conditions"));
  }
}
assert.equal(nCombos, 8640);

let seed = 42;
const rnd = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};
let nRand = 0;
for (let i = 0; i < 20000; i += 1) {
  const qc = Math.floor(rnd() * 200000);
  const ql = Math.floor(qc * (0.7 + rnd() * 0.6));
  const tp = Math.round(rnd() * 40) / 2;
  const tm = Math.round(rnd() * 40) / 2;
  const combo = combos[Math.floor(rnd() * combos.length)] ?? {};
  const input = {
    ...DEFAULTS,
    ...combo,
    quantiteCommandee: String(qc),
    quantiteLivree: String(ql),
    tolerancePlus: String(tp),
    toleranceMoins: String(tm),
    prixUnitaire: (rnd() * 300).toFixed(2),
    coutRevient: (rnd() * 200).toFixed(2),
    tva: String([0, 5.5, 10, 20][i % 4]),
  };
  const result = computeTolerance(input) as unknown as Resultat;
  nRand += 1;
  assert.ok(result.qMin <= qc && qc <= result.qMax);
  for (const text of [result.verdict, result.clause, result.message, result.recap]) assert.equal(BAD.test(text), false);
  assert.ok(Number.isFinite(result.montantHt) && Number.isFinite(result.coutEcart) && Number.isFinite(result.ecartPct));
}
assert.equal(nRand, 20000);
