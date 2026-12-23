import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_ECHANTILLON_PROTOTYPE_DEDUCTIBLE,
  BLOG_TOOL_LIVRAISON_FACTURATION_PARTIELLE,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  DEFAULTS,
  LABEL_SETS,
  NUM_BOUNDS,
  NUM_IDS,
  REGLE_DEDUCTION,
  SEL_IDS,
  SLUG,
  compute,
  eur,
  pct,
} from "./calculateur-echantillon-prototype-deductible-devis";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_PROTO = "echantillon-prototype-maquette-payants-avant-commande-devis-b2b";
const BLOG_OCCASION = "materiel-occasion-reconditionne-reprise-ancien-materiel-devis-b2b";
const BLOG_PROTO_PATH = "/blog/echantillon-prototype-maquette-payants-avant-commande-devis-b2b";
const BLOG_OCCASION_PATH = "/blog/materiel-occasion-reconditionne-reprise-ancien-materiel-devis-b2b";
const TOOL_PATH = "/outils/calculateur-echantillon-prototype-deductible-devis";
const PRIOR_TOOL = "/outils/calculateur-livraison-facturation-partielle-devis";
const DAY = "2026-12-18";
const DAY_PATHS = [BLOG_PROTO_PATH, BLOG_OCCASION_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur d'échantillon, maquette ou prototype payant déductible sur devis B2B";
const TOOL_TEXT =
  "Coût de revient, prix facturé, règle de déduction et volume annuel : reste à charge, montant déductible, net de commande, impact annuel et mention à copier.";
const HUB_129 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_128 = "Cent vingt-huit outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

const run = (overrides: Record<string, string> = {}) => compute({ ...DEFAULTS, ...overrides });

assert.equal(SLUG, "calculateur-echantillon-prototype-deductible-devis");
assert.equal(BLOG_TOOL_ECHANTILLON_PROTOTYPE_DEDUCTIBLE, TOOL_PATH);
assert.equal(BLOG_TOOL_LIVRAISON_FACTURATION_PARTIELLE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[7]?.slug, BLOG_PROTO);
assert.equal(BLOG_POSTS[8]?.slug, BLOG_OCCASION);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_PROTO)?.tags, ["catalogue", "funnel"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_OCCASION)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PROTO)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_OCCASION)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PROTO)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_OCCASION)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PROTO)?.readingMinutes, 41);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_OCCASION)?.readingMinutes, 40);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PROTO)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_OCCASION)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PROTO)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_OCCASION)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_PROTO)?.path, BLOG_PROTO_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_OCCASION)?.path, BLOG_OCCASION_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_PROTO)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_OCCASION)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_PROTO]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_OCCASION]?.length, 10);
assert.ok(BLOG_TOOLS.some((item) => item.href === TOOL_PATH));
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.title, TOOL_TITLE);
assert.deepEqual(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.text, TOOL_TEXT);
assert.ok(BLOG_TOOLS.find((item) => item.href === TOOL_PATH)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_TOOLS.findIndex((item) => item.href === TOOL_PATH) > BLOG_TOOLS.findIndex((item) => item.href === PRIOR_TOOL));

const paths = MARKETING_ROUTES.map((route) => route.path);
for (const path of DAY_PATHS) assert.ok(paths.includes(path), path);
for (const path of DAY_PATHS) {
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.lastModified, DAY);
  assert.equal(MARKETING_ROUTES.find((route) => route.path === path)?.changeFrequency, "monthly");
}
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_PROTO_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_OCCASION_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_PROTO_PATH) > paths.indexOf("/outils/calculateur-livraison-facturation-partielle-devis"));
assert.ok(paths.indexOf(BLOG_OCCASION_PATH) > paths.indexOf(BLOG_PROTO_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_OCCASION_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const protoTitle = BLOG_POSTS.find((post) => post.slug === BLOG_PROTO)?.title ?? "";
const occasionTitle = BLOG_POSTS.find((post) => post.slug === BLOG_OCCASION)?.title ?? "";
assert.ok(llms.includes(`${protoTitle} : https://www.quotebuilder.co${BLOG_PROTO_PATH}`));
assert.ok(llms.includes(`${occasionTitle} : https://www.quotebuilder.co${BLOG_OCCASION_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PROTO_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/calculateur-livraison-facturation-partielle-devis"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_OCCASION_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PROTO_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_OCCASION_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-echantillon-prototype-deductible-devis"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur d'échantillon, maquette ou prototype payant déductible sur devis"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-echantillon-prototype-deductible-devis"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-livraison-facturation-partielle-devis"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_129);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(128), HUB_128);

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

assertBlog(BLOG_PROTO, [
  "1112-2",
  "1588",
  "1787",
  "L. 441-9",
  "1 530,00",
  "1 200,00",
  "24 000,00",
  "22 800,00",
  "27 360,00",
  "9,56",
  "5 940,00",
  "2,06",
  "21 600,00",
  "hypothèses d'exemple",
  "/outils/calculateur-echantillon-prototype-deductible-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);
assertBlog(BLOG_OCCASION, [
  "1602",
  "1641",
  "1643",
  "1648",
  "266",
  "289",
  "L. 441-9",
  "18 500,00",
  "3 700,00",
  "22 200,00",
  "4 500,00",
  "16 800,00",
  "1,04",
  "hypothèses d'exemple",
  "/outils/calculateur-echantillon-prototype-deductible-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_PROTO}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_OCCASION}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("echantillon-prototype-maquette-payants")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("materiel-occasion-reconditionne-reprise")).length, 1);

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
  for (const needle of ["echantillon_prototype", "prototype_deductible", "reprise_ancien_materiel"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-echantillon-prototype-deductible-devis.ts",
  "src/components/marketing/calculateur-echantillon-prototype-deductible-devis-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-echantillon-prototype-deductible-devis/page.tsx",
  "src/lib/marketing/seo-am-20261218.test.ts",
  `src/content/blog/${BLOG_PROTO}.md`,
  `src/content/blog/${BLOG_OCCASION}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_129, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_PROTO)?.title ?? "", "blog title 1");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_OCCASION)?.title ?? "", "blog title 2");
for (const slug of [BLOG_PROTO, BLOG_OCCASION]) {
  for (const item of BLOG_FAQ[slug] ?? []) {
    assertNoDashes(item.q, item.q);
    assertNoDashes(item.a, item.q);
  }
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-echantillon-prototype-deductible-devis/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-echantillon-prototype-deductible-devis-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Calculateur d'échantillon ou prototype payant déductible sur devis B2B"));
assert.ok(pageSrc.includes("Chiffrez le coût de revient réel d'un prototype avant commande"));
assert.ok(pageSrc.includes("pas un dossier réel"));
assert.ok(pageSrc.includes("conseil juridique ou comptable"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 13);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 1);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 1);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 4);
for (const href of [
  BLOG_PROTO_PATH,
  BLOG_OCCASION_PATH,
  "/blog/devis-payant-etude-prealable-b2b",
  "/blog/accord-confidentialite-nda-avant-devis-b2b",
  "/blog/matiere-fournie-par-le-client-rebut-perte-responsabilite-devis-b2b",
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
assert.ok(componentSrc.includes("Matière et consommables (€ HT)"));
assert.ok(componentSrc.includes("Frais fixes : outillage, emballage, livraison (€ HT)"));
assert.ok(componentSrc.includes("Heures bureau d'études / préparation"));
assert.ok(componentSrc.includes("Taux horaire bureau d'études (€ HT/h)"));
assert.ok(componentSrc.includes("Heures atelier / usinage / montage"));
assert.ok(componentSrc.includes("Taux horaire atelier (€ HT/h)"));
assert.ok(componentSrc.includes("Prix facturé pour le prototype (€ HT)"));
assert.ok(componentSrc.includes("Montant estimé de la commande finale (€ HT)"));
assert.ok(componentSrc.includes("Règle de déduction"));
assert.ok(componentSrc.includes("Seuil de commande (€ HT)"));
assert.ok(componentSrc.includes("Part déductible (%)"));
assert.ok(componentSrc.includes("Délai de validité de la déduction (jours)"));
assert.ok(componentSrc.includes("Nombre de prototypes réalisés par an"));
assert.ok(componentSrc.includes("Taux de transformation en commande (%)"));
assert.ok(componentSrc.includes("Coût de revient réel du prototype"));
assert.ok(componentSrc.includes("Résultat si le prospect ne commande pas"));
assert.ok(componentSrc.includes("Montant déductible sur la commande finale"));
assert.ok(componentSrc.includes("Net à payer sur la commande finale"));
assert.ok(componentSrc.includes("Mention à copier sur le devis (à relire et adapter)"));
assert.ok(componentSrc.includes("Remettre les valeurs d'exemple"));
assert.ok(componentSrc.includes("Copier la mention"));
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-echantillon-prototype-deductible-devis.ts"), "utf8");
for (const label of [
  "Déduction totale si commande >= seuil",
  "Déduction partielle en %",
  "Aucune déduction (prestation autonome)",
]) {
  assert.ok(libSrc.includes(label), label);
}

assert.deepEqual(REGLE_DEDUCTION, {
  totale_seuil: "Déduction totale si commande >= seuil",
  partielle_pct: "Déduction partielle en %",
  aucune: "Aucune déduction (prestation autonome)",
});
assert.equal(Object.keys(LABEL_SETS).length, 1);
assert.equal(SEL_IDS.length, 1);
assert.equal(NUM_IDS.length, 13);
assert.deepEqual(NUM_BOUNDS.pctDeduction, [0, 100, "50"]);
assert.deepEqual(NUM_BOUNDS.delaiValidite, [1, 365, "90"]);
assert.deepEqual(NUM_BOUNDS.volumeAnnuel, [0, 5000, "30"]);
assert.equal(eur(1530), "1 530,00 €");
assert.equal(eur(0), "0,00 €");
assert.equal(eur(-330), "-330,00 €");
assert.equal(pct(-27.5), "-27,50 %");
assert.equal(pct(50), "50,00 %");
assert.equal(pct(9.56), "9,56 %");
assert.equal(pct(2.06), "2,06 %");
assert.equal(pct(50).includes("."), false);
assert.equal(pct(9.56).includes("."), false);

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.coutBe, 510);
assert.equal(d.coutAtelier, 600);
assert.equal(d.coutRevient, 1530);
assert.equal(d.margeSansSuite, -330);
assert.equal(d.resteACharge, 330);
assert.equal(d.margePctFacture, -27.5);
assert.equal(d.montantDeductible, 1200);
assert.equal(d.netCommandeHt, 22800);
assert.equal(d.netCommandeTtc, 27360);
assert.equal(d.dossiersGagnes, 12);
assert.equal(d.dossiersNonTransfo, 18);
assert.equal(d.caAnnuelGagne, 288000);
assert.equal(d.coutAnnuelGratuit, 27540);
assert.equal(d.coutAnnuelResteACharge, 5940);
assert.equal(d.economieAnnuelle, 21600);
assert.equal(d.pctCaGratuit, 9.56);
assert.equal(d.pctCaFacture, 2.06);
assert.equal(d.verdict.niveau, "warn");
assert.ok((d.mention ?? "").includes("1 200,00 € HT"));
assert.ok((d.mention ?? "").includes("15 000,00 € HT"));
assert.ok((d.mention ?? "").includes("90 jours"));
assert.ok((d.mention ?? "").includes("1112-2"));
assert.ok((d.deductibleNote ?? "").includes("15 000,00 €"));
for (const text of [d.verdict.texte, d.deductibleNote ?? "", d.mention ?? ""]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
  assert.equal(/\d+\.\d+/.test(text), false, text);
}

const rSeuil = run({ commandeFinale: "8000" });
assert.equal(rSeuil.ok, true);
assert.equal(rSeuil.montantDeductible, 0);
assert.equal(rSeuil.netCommandeHt, 8000);
assert.ok((rSeuil.deductibleNote ?? "").includes("non atteint"));

const rPart = run({ regleDeduction: "partielle_pct", pctDeduction: "50" });
assert.equal(rPart.ok, true);
assert.equal(rPart.montantDeductible, 600);
assert.equal(rPart.netCommandeHt, 23400);
assert.ok((rPart.mention ?? "").includes("50,00 %"));
assert.equal((rPart.mention ?? "").includes("50.00"), false);

const rOk = run({ regleDeduction: "aucune", prixFacture: "1650" });
assert.equal(rOk.ok, true);
assert.equal(rOk.margeSansSuite, 120);
assert.equal(rOk.resteACharge, 0);
assert.equal(rOk.montantDeductible, 0);
assert.equal(rOk.netCommandeHt, 24000);
assert.equal(rOk.resultatAnnuelNonTransfo, 2160);
assert.equal(rOk.coutAnnuelResteACharge, 0);
assert.equal(rOk.verdict.niveau, "ok");

const rFree = run({ prixFacture: "0" });
assert.equal(rFree.ok, true);
assert.equal(rFree.margePctFacture, null);
assert.equal(rFree.verdict.niveau, "bad");
assert.equal(rFree.economieAnnuelle, 0);

const rZero = run({ tauxTransfo: "0" });
assert.equal(rZero.ok, true);
assert.equal(rZero.caAnnuelGagne, 0);
assert.equal(rZero.pctCaGratuit, null);
assert.equal(rZero.pctCaFacture, null);
assert.equal(rZero.dossiersNonTransfo, 30);

const rCap = run({
  regleDeduction: "totale_seuil",
  seuilCommande: "500",
  commandeFinale: "900",
  prixFacture: "1200",
});
assert.equal(rCap.ok, true);
assert.equal(rCap.montantDeductible, 900);
assert.equal(rCap.netCommandeHt, 0);

assert.equal(run({ matiere: "-10" }).ok, false);
assert.equal(run({ pctDeduction: "105" }).ok, false);
assert.equal(run({ tauxTransfo: "-1" }).ok, false);
assert.equal(run({ delaiValidite: "0" }).ok, false);
assert.equal(run({ delaiValidite: "30.5" }).ok, false);
assert.equal(run({ volumeAnnuel: "12.5" }).ok, false);

const rProto = run({ regleDeduction: "__proto__" });
assert.equal(rProto.ok, true);
assert.equal(rProto.v?.regleDeduction, "aucune");
for (const k of ["toString", "valueOf", "hasOwnProperty", "__proto__", "isPrototypeOf", "constructor"]) {
  const pk = run({ regleDeduction: k });
  assert.equal(pk.v?.regleDeduction, "aucune", k);
}

const rComma = run({ matiere: "240,50" });
assert.equal(rComma.ok, true);
assert.equal(rComma.coutRevient, 1530.5);

const rCoutZero = run({
  matiere: "0",
  heuresBe: "0",
  tauxBe: "0",
  heuresAtelier: "0",
  tauxAtelier: "0",
  fraisFixes: "0",
});
assert.equal(rCoutZero.ok, true);
assert.equal(rCoutZero.coutRevient, 0);
assert.equal(rCoutZero.verdict.niveau, "warn");

for (const taux of ["12.5", "33.33"]) {
  const affiche = taux.replace(".", ",") ;
  const rTaux = run({ regleDeduction: "partielle_pct", pctDeduction: taux });
  assert.equal(rTaux.ok, true, taux);
  assert.ok((rTaux.mention ?? "").includes(pct(Number(taux))), taux);
  assert.equal((rTaux.mention ?? "").includes(taux + " %"), false, taux);
  assert.ok((rTaux.deductibleNote ?? "").includes(affiche.replace(".", ",") ) || (rTaux.deductibleNote ?? "").includes(pct(Number(taux))));
}

console.log("seo am 2026-12-18 tests ok");
