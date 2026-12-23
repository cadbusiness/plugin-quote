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
  F_IDS,
  LABEL_SETS,
  MOIS,
  NUM_BOUNDS,
  NUM_IDS,
  POINTS,
  R_IDS,
  SLUG,
  STATUT_LABELS,
  clampNum,
  computeExpo,
  dec,
  fmtDate,
  fmtEur,
  fmtInt,
  fmtPct,
  normalize,
  parseDay,
  pieces,
  round2,
  sumRange,
} from "./calculateur-exposition-previsions-commande";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "previsions-commande-forecast-zone-ferme-matiere-stock-sous-traitant-devis-b2b";
const BLOG_PATH = "/blog/previsions-commande-forecast-zone-ferme-matiere-stock-sous-traitant-devis-b2b";
const TOOL_PATH = "/outils/calculateur-exposition-previsions-commande";
const PRIOR_TOOL = "/outils/verificateur-chronologie-devis-prime-cee";
const DAY = "2026-12-10";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur d'exposition sur les prévisions de commande : matière engagée, pièces finies et part couverte par votre devis";
const TOOL_TEXT =
  "Votre client baisse ses prévisions : stock sans emploi, part couverte par ce qui est écrit, reste à votre charge, clause du devis et courriel.";
const HUB_118 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_117 = "Cent dix-sept outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; label: string; statut: string; texte: string };
type Resultat = {
  x: { prix: number; f1: number; horizonFerme: number; horizonMatiere: number; reemploi: number; stockFinis: number; clause: string };
  f: number[];
  r: number[];
  F6: number;
  R6: number;
  N: number;
  J: number;
  H: number;
  W: number;
  fermeReduite: number;
  fermePlus: number;
  montantFerme: number;
  excesFinis: number;
  excesMatiere: number;
  nonJustifie: number;
  expoMat: number;
  expoFin: number;
  exposition: number;
  couvert: number;
  nonCouvert: number;
  couvFin: number;
  baisse6: number;
  pct6: number | null;
  pctW: number | null;
  impactCA: number;
  impactMarge: number;
  margeU: number;
  controles: Controle[];
  niveau: string;
  verdict: string;
  verdictClass: string;
  actions: string[];
  clauseTxt: string;
  message: string;
  recap: string;
};

const run = (overrides: Record<string, string> = {}) => computeExpo({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}

assert.equal(SLUG, "calculateur-exposition-previsions-commande");
assert.equal(BLOG_TOOL_EXPOSITION_PREVISIONS_COMMANDE, TOOL_PATH);
assert.equal(BLOG_TOOL_CHRONOLOGIE_DEVIS_PRIME_CEE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[24]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["funnel", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 42);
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
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf("/outils/verificateur-chronologie-devis-prime-cee"));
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
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/verificateur-chronologie-devis-prime-cee"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-exposition-previsions-commande"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur d'exposition sur les prévisions de commande"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-exposition-previsions-commande"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-chronologie-devis-prime-cee"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_118);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(117), HUB_117);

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
  "13-22.202",
  "21-17.653",
  "19/03380",
  "L442-1",
  "21 600",
  "55,56 %",
  "hypothèses d'exemple",
  "/outils/calculateur-exposition-previsions-commande",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("previsions-commande") || name.includes("zone-ferme-matiere")).length, 1);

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
  for (const needle of ["zone_ferme", "zone_matiere", "forecast", "prevision_commande"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-exposition-previsions-commande.ts",
  "src/components/marketing/calculateur-exposition-previsions-commande-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-exposition-previsions-commande/page.tsx",
  "src/lib/marketing/seo-pm-20261210.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_118, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "", "blog title");
for (const item of BLOG_FAQ[BLOG_SLUG] ?? []) {
  assertNoDashes(item.q, item.q);
  assertNoDashes(item.a, item.q);
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-exposition-previsions-commande/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-exposition-previsions-commande-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Votre client vous envoie chaque mois des prévisions."));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 22);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 4);
assert.equal((componentSrc.match(/<DateField/g) ?? []).length, 1);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const href of [
  BLOG_PATH,
  "/blog/rupture-brutale-relations-commerciales-devis-b2b",
  "/outils/calculateur-preavis-rupture-brutale",
  "/blog/contrat-cadre-bordereau-prix-unitaires-devis-b2b",
  "/outils/calculateur-frais-stockage-commande-non-retiree",
  "/secteurs/funnel-devis-usinage-sous-traitance-pieces",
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
for (const label of [
  "Ce qui est écrit",
  "Ce que dit votre devis ou votre contrat sur les prévisions",
  "Date de la nouvelle prévision",
  "Zone ferme (mois)",
  "Zone matière (mois après la zone ferme)",
  "Le prix et les coûts par pièce",
  "Prix de vente unitaire (€ HT)",
  "Coût matière par pièce (€)",
  "Coût de transformation par pièce (€)",
  "Part de la matière réutilisable ailleurs (%)",
  "Les prévisions sur six mois",
  "Votre stock le jour de la nouvelle prévision",
  "Pièces finies sans livraison faite",
  "Matière en stock ou commandée non annulable (en pièces)",
  "Pièces finies que le client a accepté par écrit de reprendre",
  "Ancienneté de la relation (années)",
  "Le contexte de la baisse",
  "La baisse arrive-t-elle pendant une renégociation ?",
  "Cause de la baisse",
  "Le client vous a-t-il demandé d'augmenter vos capacités ou votre stock ?",
  "Le résultat",
  "Besoin sur la zone ferme et la zone matière",
  "Matière sans emploi",
  "Pièces finies sans commande",
  "Stock sans emploi (exposition)",
  "Couvert par ce qui est écrit",
  "Reste à votre charge",
  "Commandes fermes réduites",
  "Baisse sur six mois",
  "Niveau",
  "Mois par mois",
  "Le contrôle point par point",
  "La clause à reprendre dans votre devis",
  "Ce qu'il faut faire",
  "Le courriel au client",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Couvert", warn: "À revoir", bad: "Exposé", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 27);
assert.equal(POINTS.length, 8);
assert.equal(Object.keys(LABEL_SETS).length, 4);
assert.equal(NUM_IDS.length, 22);
assert.equal(MOIS, 6);
assert.deepEqual(DATE_IDS, ["dateBaisse"]);
assert.deepEqual(F_IDS, ["f1", "f2", "f3", "f4", "f5", "f6"]);
assert.deepEqual(R_IDS, ["r1", "r2", "r3", "r4", "r5", "r6"]);
assert.deepEqual(NUM_BOUNDS.prix, [0, 100000, "3.6"]);
assert.deepEqual(NUM_BOUNDS.horizonFerme, [0, 6, "1"]);
assert.deepEqual(NUM_BOUNDS.reemploi, [0, 100, "0"]);
assert.equal(fmtEur(21600), "21 600,00 €");
assert.equal(fmtPct(55.555), "55,56 %");
assert.equal(fmtInt(40000), "40 000");
assert.equal(pieces(1), "1 pièce");
assert.equal(pieces(2), "2 pièces");
assert.equal(dec(1234567.891, 2), "1 234 567,89");
assert.equal(round2(0.125), 0.13);
assert.equal(clampNum("-5", "prix"), 0);
assert.equal(clampNum("abc", "prix"), 0);
assert.equal(clampNum("3,6", "prix"), 3.6);
assert.equal(clampNum("12 000", "f1"), 12000);
assert.equal(clampNum("999", "reemploi"), 100);
assert.equal(sumRange([1, 2, 3, 4], 1, 3), 5);
assert.equal(parseDay("2027-02-30"), null);
assert.equal(parseDay(""), null);
assert.equal(fmtDate(parseDay("2027-05-03")), "lundi 3 mai 2027");
assert.equal(fmtDate(parseDay("2027-03-01")), "lundi 1er mars 2027");

const emptyNorm = normalize({ ...DEFAULTS, horizonFerme: "4", horizonMatiere: "5", clause: "zzz", f1: "1.7" }) as {
  horizonFerme: number;
  horizonMatiere: number;
  clause: string;
  f1: number;
};
assert.equal(emptyNorm.horizonFerme, 4);
assert.equal(emptyNorm.horizonMatiere, 2);
assert.equal(emptyNorm.clause, "indicatif");
assert.equal(emptyNorm.f1, 1);

const d = run({});
assert.equal(d.F6, 72000);
assert.equal(d.R6, 32000);
assert.equal(d.N, 20000);
assert.equal(d.J, 36000);
assert.equal(d.H, 36000);
assert.equal(d.W, 3);
assert.equal(d.excesMatiere, 16000);
assert.equal(d.excesFinis, 0);
assert.equal(d.nonJustifie, 0);
assert.equal(d.expoMat, 21600);
assert.equal(d.exposition, 21600);
assert.equal(d.couvert, 0);
assert.equal(d.nonCouvert, 21600);
assert.equal(d.pct6, 55.56);
assert.equal(d.pctW, 44.44);
assert.equal(d.impactCA, 144000);
assert.equal(d.impactMarge, 22000);
assert.equal(d.margeU, 0.55);
assert.equal(d.montantFerme, 0);
assert.equal(d.niveau, "Exposé");
assert.equal(d.verdict, "Reste à votre charge : 21 600,00 € sur 21 600,00 € de stock sans emploi.");
assert.equal(d.verdictClass, "bad");
assert.deepEqual(
  d.controles.map((item) => item.statut),
  ["bad", "ok", "bad", "ok", "ok", "info", "warn", "info"],
);
assert.equal(d.actions.length, 4);
assert.ok(d.message.includes("lundi 3 mai 2027"));
assert.ok(d.message.includes("32 000 pièces sur six mois au lieu de 72 000 pièces"));
assert.ok(d.message.includes("21 600,00 €"));
assert.ok(d.clauseTxt.includes("Les quantités du mois suivant leur envoi valent commande ferme"));
assert.ok(d.clauseTxt.includes("Pour les mois 2 à 3"));
assert.ok(d.clauseTxt.includes("Au-delà du mois 3"));
assert.ok(d.recap.includes("Exposition : 21 600,00 €"));
for (const text of [d.verdict, d.clauseTxt, d.message, d.recap, ...d.actions, ...d.controles.map((item) => item.texte)]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

const z = run({ clause: "zones" });
assert.equal(z.couvert, 21600);
assert.equal(z.nonCouvert, 0);
assert.equal(z.niveau, "À négocier");
assert.equal(z.verdictClass, "ok");
assert.equal(C(z, "matiere").statut, "ok");

const re40 = run({ reemploi: "40" });
assert.equal(re40.exposition, 12960);
assert.equal(re40.nonCouvert, 12960);

const sur = run({ clause: "zones", stockMatiere: "34000" });
assert.equal(sur.H, 40000);
assert.equal(sur.excesMatiere, 20000);
assert.equal(sur.nonJustifie, 4000);
assert.equal(sur.exposition, 27000);
assert.equal(sur.couvert, 21600);
assert.equal(sur.nonCouvert, 5400);
assert.equal(C(sur, "prudence").statut, "warn");
assert.equal(C(sur, "matiere").statut, "warn");

const fin = { r2: "0", r3: "0", r4: "0", r5: "0", r6: "0", stockFinis: "18000", stockMatiere: "18000" };
const fz = run({ ...fin, clause: "zones" });
assert.equal(fz.N, 12000);
assert.equal(fz.excesFinis, 6000);
assert.equal(fz.excesMatiere, 18000);
assert.equal(fz.expoFin, 18300);
assert.equal(fz.expoMat, 24300);
assert.equal(fz.exposition, 42600);
assert.equal(fz.couvert, 24300);
assert.equal(fz.nonCouvert, 18300);
assert.equal(fz.pct6, 83.33);
assert.equal(C(fz, "finis").statut, "bad");

const fa = run({ ...fin, clause: "zones", stockAccepte: "6000" });
assert.equal(fa.couvert, 42600);
assert.equal(fa.nonCouvert, 0);
assert.equal(C(fa, "finis").statut, "ok");

const fp = run({ ...fin, clause: "zones", stockAccepte: "2000" });
assert.equal(fp.couvFin, 6100);
assert.equal(C(fp, "finis").statut, "warn");

const cut = run({ r1: "8000" });
assert.equal(cut.fermeReduite, 4000);
assert.equal(cut.montantFerme, 14400);
assert.equal(cut.N, 20000);
assert.equal(C(cut, "ferme").statut, "bad");
assert.ok(cut.verdict.endsWith("plus 14 400,00 € HT de commandes fermes réduites."));

const plus = run({ r1: "15000" });
assert.equal(plus.fermePlus, 3000);
assert.equal(C(plus, "ferme").statut, "warn");
assert.equal(plus.N, 23000);

const h0 = run({ horizonFerme: "0", horizonMatiere: "0" });
assert.equal(C(h0, "ferme").statut, "warn");
assert.equal(h0.W, 0);
assert.equal(h0.N, 0);
assert.equal(h0.excesMatiere, 30000);
assert.equal(h0.excesFinis, 6000);
assert.ok(h0.clauseTxt.includes("Aucune quantité ne vaut commande ferme"));
assert.ok(h0.clauseTxt.includes("Au-delà, les prévisions"));

const rien = run({ clause: "rien" });
assert.equal(C(rien, "ecrit").statut, "bad");
assert.equal(rien.couvert, 0);

const none = run({ r2: "12000", r3: "12000", r4: "12000", r5: "12000", r6: "12000" });
assert.equal(none.exposition, 0);
assert.equal(none.baisse6, 0);
assert.equal(C(none, "baisse").statut, "ok");
assert.equal(none.verdict, "Aucun stock sans emploi avec ces hypothèses.");
assert.equal(none.verdictClass, "ok");

const hausse = run({ r2: "20000", r3: "20000", r4: "20000", r5: "20000", r6: "20000" });
assert.equal(hausse.impactCA, 0);
assert.ok(hausse.baisse6 < 0);

const f0 = run({ f1: "0", f2: "0", f3: "0", f4: "0", f5: "0", f6: "0" });
assert.equal(f0.pct6, null);
assert.equal(C(f0, "baisse").statut, "info");

const neg = run({ negociation: "non", cause: "choix" });
assert.equal(C(neg, "relation").statut, "warn");
assert.ok(C(neg, "relation").texte.includes("21-17.653"));

const jeune = run({ anciennete: "0" });
assert.ok(C(jeune, "relation").texte.startsWith("Relation de moins d'un an"));

const sansDate = run({ dateBaisse: "" });
assert.ok(sansDate.message.includes("[date de la nouvelle prévision]"));

const zero = run({ prix: "0", coutMatiere: "0", coutTransfo: "0" });
assert.equal(zero.exposition, 0);
assert.equal(BAD.test(JSON.stringify(zero)), false);

const bizarre = run({ prix: "abc", f1: "-3", horizonFerme: "9", reemploi: "150", stockFinis: "x" });
assert.equal(bizarre.x.prix, 0);
assert.equal(bizarre.x.f1, 0);
assert.equal(bizarre.x.horizonFerme, 6);
assert.equal(bizarre.x.horizonMatiere, 0);
assert.equal(bizarre.x.reemploi, 100);
assert.equal(bizarre.x.stockFinis, 0);
