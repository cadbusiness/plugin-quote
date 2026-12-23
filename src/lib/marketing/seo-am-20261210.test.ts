import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_CHRONOLOGIE_DEVIS_PRIME_CEE,
  BLOG_TOOL_NOTATION_OFFRE_MARCHE_PUBLIC,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  COEF,
  DATE_IDS,
  DEFAULTS,
  LABEL_SETS,
  NUM_BOUNDS,
  NUM_IDS,
  PMAX_KW,
  POINTS,
  SLUG,
  STATUT_LABELS,
  TOLERANCE_JOURS,
  addDays,
  anniversaire,
  clampNum,
  computeCee,
  dec,
  fmtDate,
  fmtEur,
  fmtInt,
  fmtPct,
  fmtQte,
  limiteDepot,
  normalize,
  parseDay,
  pluriel,
  round2,
} from "./verificateur-chronologie-devis-prime-cee";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_CEE = "prime-cee-devis-entreprise-role-actif-incitatif-date-engagement-b2b";
const BLOG_LOC = "location-financiere-credit-bail-client-devis-fournisseur-pv-livraison-b2b";
const BLOG_CEE_PATH = "/blog/prime-cee-devis-entreprise-role-actif-incitatif-date-engagement-b2b";
const BLOG_LOC_PATH = "/blog/location-financiere-credit-bail-client-devis-fournisseur-pv-livraison-b2b";
const TOOL_PATH = "/outils/verificateur-chronologie-devis-prime-cee";
const PRIOR_TOOL = "/outils/simulateur-notation-offre-marche-public";
const DAY = "2026-12-10";
const DAY_PATHS = [BLOG_CEE_PATH, BLOG_LOC_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur de chronologie d'un devis avec prime CEE : dates, mention et montant estimé";
const TOOL_TEXT =
  "Un devis avec prime CEE pour une entreprise : ordre des dates, mention, partenariat, signataire, délai de dépôt, estimation IND-UT-102 et courriel à l'acheteur.";
const HUB_117 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_116 = "Cent seize outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; label: string; statut: string; texte: string };
type Ligne = { app: string; nb: number; kw: number; kwTotal: number; coef: number; cumac: number };
type Resultat = {
  controles: Controle[];
  nBad: number;
  nWarn: number;
  niveau: string;
  verdict: string;
  verdictClass: string;
  lignes: Ligne[];
  cumac: number;
  prime: number;
  reste: number;
  part: number | null;
  depotMax: string | null;
  preuveLimite: string | null;
  limite14: string | null;
  horsFiche: boolean;
  actions: string[];
  mention: string;
  message: string;
  recap: string;
  x: { dateEngagement: string | null; prixMWh: number; montantHT: number };
};

const run = (overrides: Record<string, string> = {}) => computeCee({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const r2 = (n: number) => Math.round(n * 100 + (n >= 0 ? 1e-9 : -1e-9)) / 100;
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}

assert.equal(SLUG, "verificateur-chronologie-devis-prime-cee");
assert.equal(BLOG_TOOL_CHRONOLOGIE_DEVIS_PRIME_CEE, TOOL_PATH);
assert.equal(BLOG_TOOL_NOTATION_OFFRE_MARCHE_PUBLIC, PRIOR_TOOL);
assert.equal(BLOG_POSTS[25]?.slug, BLOG_CEE);
assert.equal(BLOG_POSTS[26]?.slug, BLOG_LOC);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_CEE)?.tags, ["funnel", "relances"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_LOC)?.tags, ["funnel", "catalogue"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CEE)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_LOC)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CEE)?.cover, BLOG_DEMO_SHOTS.funnels);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_LOC)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CEE)?.readingMinutes, 40);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_LOC)?.readingMinutes, 35);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CEE)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_LOC)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CEE)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_LOC)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_CEE)?.path, BLOG_CEE_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_LOC)?.path, BLOG_LOC_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_CEE)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_LOC)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_CEE]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_LOC]?.length, 10);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_CEE_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_LOC_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_CEE_PATH) > paths.indexOf("/outils/simulateur-notation-offre-marche-public"));
assert.ok(paths.indexOf(BLOG_LOC_PATH) > paths.indexOf(BLOG_CEE_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_LOC_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const ceeTitle = BLOG_POSTS.find((post) => post.slug === BLOG_CEE)?.title ?? "";
const locTitle = BLOG_POSTS.find((post) => post.slug === BLOG_LOC)?.title ?? "";
assert.ok(llms.includes(`${ceeTitle} : https://www.quotebuilder.co${BLOG_CEE_PATH}`));
assert.ok(llms.includes(`${locTitle} : https://www.quotebuilder.co${BLOG_LOC_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_CEE_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/simulateur-notation-offre-marche-public"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_LOC_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_CEE_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_LOC_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-chronologie-devis-prime-cee"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur de chronologie d'un devis avec prime CEE"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-chronologie-devis-prime-cee"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/simulateur-notation-offre-marche-public"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_117);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(116), HUB_116);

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

assertBlog(BLOG_CEE, [
  "R221-22",
  "IND-UT-102",
  "421090",
  "2 406 000 kWh cumac",
  "14 436",
  "13 564",
  "51,56 %",
  "Villefranche-sur-Saône",
  "hypothèses d'exemple",
  "/outils/verificateur-chronologie-devis-prime-cee",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);
assertBlog(BLOG_LOC, [
  "1186",
  "L313-7",
  "11-22.768",
  "62 400 € HT",
  "1 216,80",
  "73 008",
  "17 035,20",
  "hypothèses d'exemple",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_CEE}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_LOC}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("prime-cee") || name.includes("role-actif-incitatif")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("location-financiere") || name.includes("credit-bail-client")).length, 1);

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
  for (const needle of ["prime_cee", "kwh_cumac", "credit_bail", "location_financiere", "date_engagement"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/verificateur-chronologie-devis-prime-cee.ts",
  "src/components/marketing/verificateur-chronologie-devis-prime-cee-checker.tsx",
  "src/app/(marketing)/outils/verificateur-chronologie-devis-prime-cee/page.tsx",
  "src/lib/marketing/seo-am-20261210.test.ts",
  `src/content/blog/${BLOG_CEE}.md`,
  `src/content/blog/${BLOG_LOC}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_117, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_CEE)?.title ?? "", "cee title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_LOC)?.title ?? "", "loc title");
for (const slug of [BLOG_CEE, BLOG_LOC]) {
  for (const item of BLOG_FAQ[slug] ?? []) {
    assertNoDashes(item.q, item.q);
    assertNoDashes(item.a, item.q);
  }
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-chronologie-devis-prime-cee/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-chronologie-devis-prime-cee-checker.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Votre client est une entreprise et veut une prime CEE sur votre devis."));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 8);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 10);
assert.equal((componentSrc.match(/<DateField/g) ?? []).length, 7);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const href of [
  BLOG_CEE_PATH,
  "/blog/pouvoir-signataire-devis-delegation-mandat-apparent-b2b",
  "/blog/mentions-obligatoires-devis-france",
  "/blog/visite-technique-avant-devis-b2b",
  "/outils/verificateur-pouvoir-signataire-devis",
  "/secteurs/funnel-devis-maintenance-industrielle-contrat",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Textes lus le 10 décembre 2026"));
assert.ok(componentSrc.includes("Fiche IND-UT-102, version A19-2"));
for (const label of [
  "Le client et la preuve de la contribution",
  "Type de client (bénéficiaire)",
  "Preuve du rôle actif et incitatif",
  "Forme de la mention sur le devis",
  "Signature du client",
  "Les dates",
  "Signature du contrat de partenariat avec le demandeur",
  "Fin du contrat de partenariat",
  "Date de la preuve de la contribution",
  "Premier document signé par le client (devis, bon de commande, ordre de service)",
  "Début des travaux",
  "Date de la facture (achèvement)",
  "Dépôt prévu de la demande par le demandeur",
  "L'équipement",
  "Âge de l'équipement ou du local à la date d'engagement",
  "Moteur IE2 acheté pendant la période d'exclusion de la fiche ?",
  "Qualification ou certification exigée par la fiche",
  "Les moteurs (fiche IND-UT-102)",
  "Ligne 1, application",
  "Ligne 2, application",
  "Ligne 3, application",
  "Nombre de moteurs",
  "Puissance unitaire (kW)",
  "Prime proposée (€ par MWh cumac)",
  "Montant du devis (€ HT)",
  "Le résultat",
  "Montant de certificats",
  "Prime estimée",
  "Reste à charge du client (HT)",
  "Part de la prime dans le devis HT",
  "Date d'engagement retenue",
  "Limite pour la preuve de la contribution",
  "Dernier jour pour déposer la demande (lecture prudente)",
  "Niveau",
  "Le calcul par ligne",
  "Le contrôle point par point",
  "Le texte de la mention à reprendre dans le devis",
  "Ce qu'il faut faire",
  "Le courriel à l'acheteur avec le devis",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 25);
assert.equal(POINTS.length, 10);
assert.equal(Object.keys(LABEL_SETS).length, 10);
assert.equal(NUM_IDS.length, 8);
assert.deepEqual(DATE_IDS, [
  "datePartenariat",
  "dateFinPartenariat",
  "datePreuve",
  "dateEngagement",
  "dateDebutTravaux",
  "dateAchevement",
  "dateDepot",
]);
assert.equal(PMAX_KW, 3000);
assert.equal(TOLERANCE_JOURS, 14);
assert.deepEqual(COEF, { pompage: 12400, ventilation: 12200, compAir: 11900, compFrigo: 7100, autres: 5500, aucune: 0 });
assert.deepEqual(NUM_BOUNDS.nb1, [0, 100, 3]);
assert.deepEqual(NUM_BOUNDS.kw1, [0, 5000, 45]);
assert.deepEqual(NUM_BOUNDS.prixMWh, [0, 100, 6]);
assert.deepEqual(NUM_BOUNDS.montantHT, [0, 100000000, 28000]);
assert.equal(fmtEur(14436), "14 436,00 €");
assert.equal(fmtEur(13840.8), "13 840,80 €");
assert.equal(fmtInt(2406000), "2 406 000");
assert.equal(fmtPct(51.5571), "51,56 %");
assert.equal(fmtQte(2306.8), "2306,8");
assert.equal(dec(-0.001, 2), "0,00");
assert.equal(pluriel(1, "jour"), "1 jour");
assert.equal(pluriel(5, "jour"), "5 jours");
assert.equal(round2(1.005), 1.01);
assert.equal(clampNum("6,5", "prixMWh"), 6.5);
assert.equal(clampNum("", "prixMWh"), 0);
assert.equal(clampNum("abc", "kw1"), 0);
assert.equal(clampNum("-5", "kw1"), 0);
assert.equal(clampNum("9999", "kw1"), 5000);
assert.equal(parseDay("2027-02-03"), "2027-02-03");
assert.equal(parseDay("2027-02-30"), null);
assert.equal(parseDay(""), null);
assert.equal(addDays("2027-01-28", 14), "2027-02-11");
assert.equal(fmtDate("2027-02-03"), "mercredi 3 février 2027");
assert.equal(fmtDate("2027-03-01"), "lundi 1er mars 2027");
assert.equal(anniversaire("2027-03-12"), "2028-03-12");
assert.equal(anniversaire("2028-02-29"), "2029-03-01");
assert.equal(limiteDepot("2027-03-12"), "2028-03-11");
assert.equal(limiteDepot("2028-02-29"), "2029-02-28");

const d = run({});
assert.equal(d.cumac, 2406000);
assert.equal(d.prime, 14436);
assert.equal(d.reste, 13564);
assert.equal(r2(d.part ?? 0), 51.56);
assert.deepEqual(
  d.lignes.map((row) => [row.app, row.nb, row.kw, row.kwTotal, row.coef, row.cumac]),
  [
    ["pompage", 3, 45, 135, 12400, 1674000],
    ["ventilation", 2, 30, 60, 12200, 732000],
  ],
);
assert.equal(d.depotMax, "2028-03-11");
assert.equal(d.preuveLimite, "2027-02-03");
assert.equal(d.limite14, "2027-02-17");
assert.equal(d.niveau, "Solide");
assert.equal(d.verdict, "Chronologie conforme avec ces hypothèses.");
assert.equal(d.verdictClass, "ok");
assert.deepEqual(
  d.controles.map((item) => item.statut),
  ["ok", "ok", "info", "ok", "ok", "ok", "ok", "info", "ok", "ok"],
);
assert.equal(d.actions.length, 5);
assert.ok(d.mention.startsWith("Prime CEE de 14 436,00 € (6,00 € par MWh cumac, 2 406 000 kWh cumac selon la fiche d'opération standardisée IND-UT-102 : 3 × 45 kW pompage, 2 × 30 kW ventilation)"));
assert.ok(d.message.includes("ne pas émettre de bon de commande"));
assert.ok(d.recap.includes("Prime estimée : 14 436,00 €"));
assert.ok(d.recap.includes("Dépôt au plus tard : samedi 11 mars 2028"));
for (const text of [d.verdict, d.mention, d.message, d.recap, ...d.actions, ...d.controles.map((item) => item.texte)]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

const lost = run({ preuve: "engagement", datePreuve: "2027-02-02", dateEngagement: "2027-01-28" });
assert.equal(C(lost, "anteriorite").statut, "bad");
assert.ok(C(lost, "anteriorite").texte.includes("5 jours après"));
assert.equal(lost.niveau, "Prime en danger");
assert.ok(lost.actions.some((item) => item.startsWith("Ne pas déduire la prime")));

const lostP = run({ typeBeneficiaire: "physique", preuve: "engagement", datePreuve: "2027-02-02", dateEngagement: "2027-01-28" });
assert.equal(C(lostP, "anteriorite").statut, "warn");
assert.ok(C(lostP, "anteriorite").texte.includes("jeudi 11 février 2027"));
assert.equal(C(lostP, "signataire").statut, "info");

const lostP15 = run({ typeBeneficiaire: "physique", preuve: "engagement", datePreuve: "2027-02-12", dateEngagement: "2027-01-28" });
assert.equal(C(lostP15, "anteriorite").statut, "bad");

const mentionTard = run({ dateEngagement: "2027-01-28" });
assert.equal(C(mentionTard, "anteriorite").statut, "bad");

const mentionTot = run({ datePreuve: "2027-01-20" });
assert.equal(C(mentionTot, "anteriorite").statut, "warn");

const rev = run({ nb1: "2", app3: "pompage", nb3: "1", kw3: "37" });
assert.equal(rev.cumac, 2306800);
assert.equal(rev.prime, 13840.8);
assert.equal(r2(d.prime - rev.prime), 595.2);

assert.equal(C(run({ formeMention: "annexe" }), "forme").statut, "bad");
assert.ok(C(run({ formeMention: "annexe" }), "forme").texte.includes("421090"));
assert.equal(C(run({ formeMention: "tamponNonSigne" }), "forme").statut, "bad");
assert.equal(C(run({ formeMention: "tampon" }), "forme").statut, "ok");
assert.equal(C(run({ datePartenariat: "" }), "partenariat").statut, "bad");
assert.equal(C(run({ datePartenariat: "2027-02-04" }), "partenariat").statut, "bad");
assert.equal(C(run({ datePartenariat: "2027-02-03" }), "partenariat").statut, "warn");
assert.equal(C(run({ dateFinPartenariat: "2027-01-31" }), "partenariat").statut, "bad");
assert.equal(C(run({ signataire: "non" }), "signataire").statut, "bad");
assert.equal(C(run({ age: "moins2" }), "equipement").statut, "bad");
assert.equal(C(run({ ie2: "oui" }), "equipement").statut, "bad");
assert.equal(C(run({ age: "inconnu" }), "equipement").statut, "warn");
assert.equal(C(run({ qualification: "non" }), "qualification").statut, "bad");
assert.equal(C(run({ qualification: "oui" }), "qualification").statut, "ok");
assert.equal(C(run({ dateDepot: "2028-03-11" }), "depot").statut, "warn");
assert.equal(C(run({ dateDepot: "2028-03-12" }), "depot").statut, "bad");
assert.equal(C(run({ dateDepot: "2028-02-10" }), "depot").statut, "ok");
assert.equal(C(run({ dateDepot: "" }), "depot").statut, "info");
assert.equal(C(run({ kw1: "3200" }), "prime").statut, "bad");
assert.equal(C(run({ nb1: "0", nb2: "0" }), "prime").statut, "warn");
assert.equal(run({ nb1: "0", nb2: "0" }).prime, 0);
assert.equal(C(run({ prixMWh: "0" }), "prime").statut, "warn");
const zero = run({ montantHT: "0" });
assert.equal(C(zero, "prime").statut, "warn");
assert.equal(zero.part, null);
assert.equal(C(run({ dateEngagement: "" }), "dates").statut, "bad");
assert.equal(C(run({ dateAchevement: "2027-02-30" }), "dates").statut, "bad");
assert.equal(run({ dateAchevement: "" }).depotMax, null);
assert.equal(C(run({ dateDebutTravaux: "2027-02-01" }), "dates").statut, "bad");
assert.equal(C(run({ dateDebutTravaux: "" }), "dates").statut, "warn");

const junk = run({ nb1: "abc", kw1: "-3", prixMWh: "", montantHT: "x" });
assert.equal(junk.x.prixMWh, 0);
assert.equal(junk.x.montantHT, 0);
for (const text of [junk.verdict, junk.mention, junk.message, junk.recap, ...junk.actions, ...junk.controles.map((item) => item.texte)]) {
  assert.equal(BAD.test(text), false, text);
}

const emptyNorm = normalize({}) as { preuve: string; typeBeneficiaire: string; prixMWh: number };
assert.equal(emptyNorm.preuve, "mention");
assert.equal(emptyNorm.typeBeneficiaire, "morale");
assert.equal(emptyNorm.prixMWh, 0);
