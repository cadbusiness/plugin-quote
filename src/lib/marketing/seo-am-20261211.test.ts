import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_ECHEANCIER_ESSAIS_RECEPTION_EQUIPEMENT,
  BLOG_TOOL_EXPOSITION_PREVISIONS_COMMANDE,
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
  ETAT_LABELS,
  LABEL_SETS,
  NUM_BOUNDS,
  NUM_IDS,
  POINTS,
  SLUG,
  STATUT_LABELS,
  addMonths,
  clampNum,
  computeEcheancier,
  dec,
  fmtDate,
  fmtEur,
  fmtNum,
  fmtPct,
  normalize,
  parseDay,
  round2,
} from "./calculateur-echeancier-essais-reception-equipement";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_FAT = "essais-reception-usine-site-fat-sat-equipement-mise-au-point-paiement-devis-b2b";
const BLOG_PIECES = "pieces-rechange-disponibilite-duree-fin-serie-equipement-professionnel-devis-b2b";
const BLOG_FAT_PATH = "/blog/essais-reception-usine-site-fat-sat-equipement-mise-au-point-paiement-devis-b2b";
const BLOG_PIECES_PATH = "/blog/pieces-rechange-disponibilite-duree-fin-serie-equipement-professionnel-devis-b2b";
const TOOL_PATH = "/outils/calculateur-echeancier-essais-reception-equipement";
const PRIOR_TOOL = "/outils/calculateur-exposition-previsions-commande";
const DAY = "2026-12-11";
const DAY_PATHS = [BLOG_FAT_PATH, BLOG_PIECES_PATH, TOOL_PATH];
const TOOL_TITLE =
  "Calculateur d'échéancier lié aux essais de réception d'un équipement : essais en usine, essais sur site, réserves et paiements dus";
const TOOL_TEXT = "Votre devis lie les paiements aux essais : dû, bloqué, contesté, clause et courriel au client.";
const HUB_119 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_118 = "Cent dix-huit outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Jalon = { id: string; label: string; pct: number; montant: number; etat: string; texte: string };
type Controle = { id: string; label: string; statut: string; texte: string };
type Resultat = {
  x: { prix: number; pFat: number; tolerance: number; joursProduction: number; ecrit: string; fat: string; dateSat: unknown };
  jalons: Jalon[];
  du: number;
  bloque: number;
  litige: number;
  attente: number;
  tresorerie: number;
  seuil: number;
  cadenceOk: boolean;
  ecartPct: number | null;
  niveau: string;
  verdict: string;
  verdictClass: string;
  fatDeemed: boolean;
  satDeemed: boolean;
  garantieTxt: string;
  sumOk: boolean;
  controles: Controle[];
  actions: string[];
  clauseTxt: string;
  message: string;
  recap: string;
};

const run = (overrides: Record<string, string> = {}) => computeEcheancier({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}
function J(result: Resultat, id: string) {
  const item = result.jalons.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}

assert.equal(SLUG, "calculateur-echeancier-essais-reception-equipement");
assert.equal(BLOG_TOOL_ECHEANCIER_ESSAIS_RECEPTION_EQUIPEMENT, TOOL_PATH);
assert.equal(BLOG_TOOL_EXPOSITION_PREVISIONS_COMMANDE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[22]?.slug, BLOG_FAT);
assert.equal(BLOG_POSTS[23]?.slug, BLOG_PIECES);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_FAT)?.tags, ["funnel", "relances"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_PIECES)?.tags, ["funnel", "catalogue"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_FAT)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PIECES)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_FAT)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PIECES)?.cover, BLOG_DEMO_SHOTS.produits);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_FAT)?.readingMinutes, 40);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PIECES)?.readingMinutes, 34);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_FAT)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PIECES)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_FAT)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PIECES)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_FAT)?.path, BLOG_FAT_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PIECES)?.path, BLOG_PIECES_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_FAT)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_PIECES)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_FAT]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_PIECES]?.length, 10);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_FAT_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_PIECES_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_FAT_PATH) > paths.indexOf("/outils/calculateur-exposition-previsions-commande"));
assert.ok(paths.indexOf(BLOG_PIECES_PATH) > paths.indexOf(BLOG_FAT_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_PIECES_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const fatTitle = BLOG_POSTS.find((post) => post.slug === BLOG_FAT)?.title ?? "";
const piecesTitle = BLOG_POSTS.find((post) => post.slug === BLOG_PIECES)?.title ?? "";
assert.ok(llms.includes(`${fatTitle} : https://www.quotebuilder.co${BLOG_FAT_PATH}`));
assert.ok(llms.includes(`${piecesTitle} : https://www.quotebuilder.co${BLOG_PIECES_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_FAT_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/calculateur-exposition-previsions-commande"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PIECES_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_FAT_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PIECES_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-echeancier-essais-reception-equipement"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur d'échéancier lié aux essais de réception d'un équipement"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-echeancier-essais-reception-equipement"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-exposition-previsions-commande"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_119);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(118), HUB_118);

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

assertBlog(BLOG_FAT, [
  "13-24.501",
  "03-13.851",
  "240 000 € HT",
  "168 000 € HT",
  "47,5",
  "hypothèses d'exemple",
  "/outils/calculateur-echeancier-essais-reception-equipement",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);
assertBlog(BLOG_PIECES, [
  "L111-4",
  "2024/1781",
  "2024/1799",
  "86 000 € HT",
  "3 450 € HT",
  "Cetiat",
  "hypothèses d'exemple",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_FAT}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_PIECES}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("essais-reception-usine-site-fat-sat")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("pieces-rechange-disponibilite-duree-fin-serie")).length, 1);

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
  for (const needle of ["essais_reception", "fat_sat", "pieces_rechange", "fin_de_serie", "jalon_paiement"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-echeancier-essais-reception-equipement.ts",
  "src/components/marketing/calculateur-echeancier-essais-reception-equipement-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-echeancier-essais-reception-equipement/page.tsx",
  "src/lib/marketing/seo-am-20261211.test.ts",
  `src/content/blog/${BLOG_FAT}.md`,
  `src/content/blog/${BLOG_PIECES}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_119, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_FAT)?.title ?? "", "fat title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_PIECES)?.title ?? "", "pieces title");
for (const slug of [BLOG_FAT, BLOG_PIECES]) {
  for (const item of BLOG_FAQ[slug] ?? []) {
    assertNoDashes(item.q, item.q);
    assertNoDashes(item.a, item.q);
  }
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-echeancier-essais-reception-equipement/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-echeancier-essais-reception-equipement-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Vous vendez une machine ou une ligne à une entreprise."));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 13);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 11);
assert.equal((componentSrc.match(/<DateField/g) ?? []).length, 3);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const href of [
  BLOG_FAT_PATH,
  "/blog/reception-travaux-proces-verbal-reserves-devis-b2b",
  "/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b",
  "/blog/acomptes-echeances-devis-b2b",
  "/outils/calculateur-acompte-devis",
  "/secteurs/funnel-devis-equipement-medical",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Textes lus le 11 décembre 2026"));
for (const label of [
  "Ce que dit le devis",
  "Ce que dit votre devis sur les essais et les jalons",
  "Prix de l'équipement (€ HT)",
  "Coût de revient estimé (€)",
  "Jalon à la commande (%)",
  "Jalon après les essais en usine, ou à la livraison (%)",
  "Jalon après les essais sur site, ou à la mise en service (%)",
  "Solde après levée des réserves (%)",
  "La commande et les essais en usine",
  "La commande est-elle passée ?",
  "Résultat des essais de réception en usine",
  "Si le client n'est pas venu : convocation écrite envoyée ?",
  "Observations du client après le compte rendu",
  "Date des essais en usine",
  "La livraison et les essais sur site",
  "La machine est-elle livrée ?",
  "Résultat des essais sur site, ou de la mise en service",
  "Performance promise (cadence, précision...)",
  "Performance mesurée (0 si pas encore mesurée)",
  "Tolérance admise (%)",
  "Si le client produit sans signer : depuis combien de jours",
  "Le client a-t-il écrit une réserve ?",
  "État des réserves",
  "Les conditions du site étaient-elles réunies ?",
  "Délai après lequel le jalon devient dû si le site n'est pas prêt (jours, 0 si non prévu)",
  "Date de livraison",
  "Date des essais sur site ou du refus",
  "La garantie",
  "Départ de la garantie contractuelle",
  "Durée de la garantie (mois)",
  "Date limite après la livraison (mois, 0 si aucune)",
  "Le résultat",
  "Paiements dus",
  "Paiements bloqués",
  "Paiements contestés",
  "Pas encore dus",
  "Seuil de performance avec tolérance",
  "Dû moins coût de revient",
  "Total des pourcentages",
  "Niveau",
  "Jalon par jalon",
  "Le contrôle point par point",
  "La clause à reprendre dans votre devis",
  "Ce qu'il faut faire",
  "Le courriel au client",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "En ordre", warn: "À revoir", bad: "Bloqué", info: "Information" });
assert.deepEqual(ETAT_LABELS, { du: "Dû", attente: "Pas encore dû", bloque: "Bloqué", litige: "Contesté" });
assert.equal(Object.keys(DEFAULTS).length, 27);
assert.equal(POINTS.length, 9);
assert.equal(Object.keys(LABEL_SETS).length, 11);
assert.equal(NUM_IDS.length, 13);
assert.deepEqual(DATE_IDS, ["dateFat", "dateLivraison", "dateSat"]);
assert.deepEqual(NUM_BOUNDS.prix, [0, 100000000, "240000"]);
assert.deepEqual(NUM_BOUNDS.pFat, [0, 100, "40"]);
assert.deepEqual(NUM_BOUNDS.tolerance, [0, 100, "5"]);
assert.equal(fmtEur(168000), "168 000,00 €");
assert.equal(fmtEur(-96000), "-96 000,00 €");
assert.equal(fmtPct(4.01), "4,01 %");
assert.equal(fmtNum(47.5), "47,50");
assert.equal(dec(-0.001, 2), "0,00");
assert.equal(round2(1.005), 1.01);
assert.equal(clampNum("6,5", "tolerance"), 6.5);
assert.equal(clampNum("", "prix"), 0);
assert.equal(clampNum("abc", "prix"), 0);
assert.equal(clampNum("-5", "pFat"), 0);
assert.equal(clampNum("999", "tolerance"), 100);
assert.deepEqual(parseDay("2027-04-21"), { y: 2027, m: 4, d: 21 });
assert.equal(parseDay("2027-02-30"), null);
assert.equal(parseDay(""), null);
assert.equal(fmtDate(parseDay("2027-04-21")), "mercredi 21 avril 2027");
assert.equal(fmtDate(parseDay("2027-05-03")), "lundi 3 mai 2027");
assert.deepEqual(addMonths(parseDay("2027-01-31"), 1), { y: 2027, m: 2, d: 28 });
assert.deepEqual(addMonths(parseDay("2027-04-26"), 3), { y: 2027, m: 7, d: 26 });

const d = run({});
assert.equal(J(d, "commande").montant, 72000);
assert.equal(J(d, "fat").montant, 96000);
assert.equal(J(d, "sat").montant, 72000);
assert.equal(J(d, "solde").montant, 0);
assert.equal(J(d, "commande").etat, "du");
assert.equal(J(d, "fat").etat, "litige");
assert.equal(J(d, "sat").etat, "litige");
assert.equal(d.du, 72000);
assert.equal(d.litige, 168000);
assert.equal(d.bloque, 0);
assert.equal(d.tresorerie, -96000);
assert.equal(d.seuil, 47.5);
assert.equal(d.cadenceOk, false);
assert.equal(d.ecartPct, 8);
assert.equal(d.niveau, "Contesté");
assert.equal(d.verdict, "Paiements contestés : 168 000,00 € HT dépendent d'événements mal définis. Dû sans contestation : 72 000,00 € HT.");
assert.equal(d.controles.length, 9);
assert.equal(C(d, "ecrit").statut, "bad");
assert.equal(C(d, "garantie").statut, "warn");
assert.ok(d.clauseTxt.startsWith("Proposition pour les prochains devis"));
assert.equal(d.actions.length, 6);
for (const text of [d.verdict, d.clauseTxt, d.message, d.recap, d.garantieTxt, ...d.actions, ...d.controles.map((item) => item.texte)]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

const ORG = { ecrit: "organise", pSat: "20", pSolde: "10", garantie: "reception" };
const d1 = run(ORG);
assert.equal(J(d1, "fat").montant, 96000);
assert.equal(J(d1, "sat").montant, 48000);
assert.equal(J(d1, "solde").montant, 24000);
assert.equal(J(d1, "fat").etat, "du");
assert.equal(J(d1, "sat").etat, "bloque");
assert.equal(J(d1, "solde").etat, "bloque");
assert.equal(d1.du, 168000);
assert.equal(d1.bloque, 72000);
assert.equal(d1.litige, 0);
assert.equal(d1.tresorerie, 0);
assert.equal(d1.niveau, "Bloqué");
assert.ok(J(d1, "sat").texte.includes("46 pour un seuil de 47,50"));
assert.ok(d1.garantieTxt.includes("pas acquise") && d1.garantieTxt.includes("lundi 26 juillet 2027"));

const d2 = run({ ...ORG, sat: "reserves_nb", cadenceMesuree: "49", reserves: "levees", dateSat: "2027-06-02" });
assert.equal(d2.du, 240000);
assert.equal(d2.bloque, 0);
assert.equal(d2.niveau, "Soldé");
assert.equal(d2.tresorerie, 72000);
assert.ok(d2.garantieTxt.includes("mercredi 2 juin 2027") && d2.garantieTxt.includes("juin 2028"));

const d3 = run({ ...ORG, sat: "reserves_nb", cadenceMesuree: "49", reserves: "nb" });
assert.equal(J(d3, "sat").etat, "du");
assert.equal(J(d3, "solde").etat, "bloque");
assert.equal(d3.du, 216000);

assert.equal(J(run({ ...ORG, sat: "reussi", cadenceMesuree: "47.5" }), "sat").etat, "du");
assert.equal(J(run({ ...ORG, sat: "reussi", cadenceMesuree: "47.49" }), "sat").etat, "bloque");

const d4 = run({ ...ORG, sat: "reussi", cadenceMesuree: "0", reserves: "aucune" });
assert.equal(d4.du, 240000);
assert.equal(C(d4, "cadence").statut, "info");

assert.equal(J(run({ ...ORG, fat: "reussi" }), "fat").etat, "du");
assert.equal(J(run({ ...ORG, fat: "bloquant" }), "fat").etat, "bloque");
assert.equal(J(run({ ...ORG, fat: "avenir" }), "fat").etat, "attente");
const fa1 = run({ ...ORG, fat: "absent", convocation: "oui", observations: "aucune" });
assert.equal(J(fa1, "fat").etat, "du");
assert.equal(fa1.fatDeemed, true);
assert.equal(J(run({ ...ORG, fat: "absent", convocation: "non" }), "fat").etat, "bloque");
assert.equal(J(run({ ...ORG, fat: "absent", convocation: "oui", observations: "motivees" }), "fat").etat, "bloque");

const pr = (o: Record<string, string>) => J(run({ ...ORG, sat: "production", cadenceMesuree: "49", ...o }), "sat");
assert.equal(pr({ joursProduction: "15", reserveEcrite: "non" }).etat, "du");
assert.equal(pr({ joursProduction: "14", reserveEcrite: "non" }).etat, "attente");
assert.equal(pr({ joursProduction: "20", reserveEcrite: "oui" }).etat, "bloque");
assert.equal(pr({ joursProduction: "20", reserveEcrite: "non", cadenceMesuree: "46" }).etat, "bloque");
assert.equal(J(run({ sat: "production", reserveEcrite: "non", joursProduction: "30" }), "sat").etat, "litige");

assert.equal(J(run({ ...ORG, site: "non", joursLimite: "0" }), "sat").etat, "attente");
assert.equal(J(run({ ...ORG, site: "non", joursLimite: "60" }), "sat").etat, "du");
assert.equal(J(run({ ...ORG, site: "non", joursLimite: "60", livre: "non" }), "sat").etat, "attente");

assert.equal(J(run({ commande: "non" }), "commande").etat, "attente");
const pz = run({ prix: "0" });
assert.equal(pz.niveau, "À saisir");
assert.equal(pz.du, 0);
const ps = run({ pSolde: "5" });
assert.equal(ps.sumOk, false);
assert.ok(ps.verdict.includes("105,00 %"));

const pi = run({ prix: "abc", pFat: "-4", tolerance: "999", joursProduction: "3.9", ecrit: "nimporte", fat: "xxx", dateSat: "2027-13-01" });
assert.equal(pi.x.prix, 0);
assert.equal(pi.x.pFat, 0);
assert.equal(pi.x.tolerance, 100);
assert.equal(pi.x.joursProduction, 3);
assert.equal(pi.x.ecrit, "origine");
assert.equal(pi.x.fat, "reserves_nb");
assert.equal(pi.x.dateSat, null);
assert.equal(run({ prix: "1 200,50" }).x.prix, 1200.5);
assert.ok(run({ garantie: "livraison" }).garantieTxt.includes("lundi 26 avril 2027"));

const emptyNorm = normalize({}) as { ecrit: string; fat: string; prix: number };
assert.equal(emptyNorm.ecrit, "origine");
assert.equal(emptyNorm.fat, "reserves_nb");
assert.equal(emptyNorm.prix, 0);
