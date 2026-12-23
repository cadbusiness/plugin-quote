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
  BLOG_TOOL_FRANCO_FRAIS_PORT_EMBALLAGE,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  DEFAULTS,
  EMBALLAGE_OPTS,
  LABEL_SETS,
  NUM_BOUNDS,
  NUM_IDS,
  REGIME_PORT,
  RISQUE_OPTS,
  SEL_IDS,
  SLUG,
  TVA_OPTS,
  compute,
  eur,
  fmtEur,
  fmtPct,
  pct,
} from "./calculateur-franco-frais-port-emballage-devis";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "frais-de-port-franco-emballage-transfert-risques-devis-b2b";
const BLOG_PATH = "/blog/frais-de-port-franco-emballage-transfert-risques-devis-b2b";
const TOOL_PATH = "/outils/calculateur-franco-frais-port-emballage-devis";
const PRIOR_TOOL = "/outils/calculateur-echantillon-prototype-deductible-devis";
const DAY = "2026-12-18";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur de franco de port, frais d'emballage et TVA sur devis B2B";
const TOOL_TEXT =
  "Montant, marge, seuil de franco, port et emballage : écart logistique absorbé, marge nette, seuil conseillé, total TTC et clause à copier.";
const HUB_130 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_129 = "Cent vingt-neuf outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

const run = (overrides: Record<string, string> = {}) => compute({ ...DEFAULTS, ...overrides });

assert.equal(SLUG, "calculateur-franco-frais-port-emballage-devis");
assert.equal(BLOG_TOOL_FRANCO_FRAIS_PORT_EMBALLAGE, TOOL_PATH);
assert.equal(BLOG_TOOL_ECHANTILLON_PROTOTYPE_DEDUCTIBLE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[6]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.produits);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 30);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.path, BLOG_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_SLUG]?.length, 10);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf("/outils/calculateur-echantillon-prototype-deductible-devis"));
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
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/calculateur-echantillon-prototype-deductible-devis"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-franco-frais-port-emballage-devis"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur de franco de port, frais d'emballage et TVA sur devis"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-franco-frais-port-emballage-devis"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-echantillon-prototype-deductible-devis"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_130);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(129), HUB_129);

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
  "L. 132-7",
  "L. 133-3",
  "1608",
  "1609",
  "267",
  "2 400,00",
  "280,00",
  "23,33",
  "4 000,00",
  "1 120,00",
  "28,00",
  "1 600,00",
  "28,75",
  "hypothèses d'exemple",
  "/outils/calculateur-franco-frais-port-emballage-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Compléter la demande",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("frais-de-port-franco-emballage-transfert-risques")).length, 1);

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
  for (const needle of ["franco_frais_port", "transfert_risques_devis", "calculateur_franco"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-franco-frais-port-emballage-devis.ts",
  "src/components/marketing/calculateur-franco-frais-port-emballage-devis-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-franco-frais-port-emballage-devis/page.tsx",
  "src/lib/marketing/seo-pm-20261218.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_130, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "", "blog title");
for (const item of BLOG_FAQ[BLOG_SLUG] ?? []) {
  assertNoDashes(item.q, item.q);
  assertNoDashes(item.a, item.q);
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-franco-frais-port-emballage-devis/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-franco-frais-port-emballage-devis-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Calculez l'impact réel d'un seuil de franco de port"));
assert.ok(pageSrc.includes("Un franco de port trop bas peut absorber plus de 10 points de marge"));
assert.ok(pageSrc.includes("pas un dossier réel"));
assert.ok(pageSrc.includes("conseil juridique ni fiscal"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple"));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 8);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 4);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 2);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 4);
for (const href of [
  BLOG_PATH,
  "/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b",
  "/blog/tva-ht-ttc-devis-b2b-france",
  "/outils/calculateur-tva-devis-ht-ttc",
  "/signup?plan=free",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Montant marchandises (€ HT)"));
assert.ok(componentSrc.includes("Marge brute marchandises hors port (%)"));
assert.ok(componentSrc.includes("Marge nette minimale visée après port (%)"));
assert.ok(componentSrc.includes("Seuil de franco de port actuel (€ HT, 0 si aucun)"));
assert.ok(componentSrc.includes("Coût réel du transporteur (€ HT)"));
assert.ok(componentSrc.includes("Coût réel emballage / palettisation (€ HT)"));
assert.ok(componentSrc.includes("Port forfaitaire facturé sous le franco (€ HT)"));
assert.ok(componentSrc.includes("Emballage facturé à part (€ HT)"));
assert.ok(componentSrc.includes("Taux de TVA des marchandises"));
assert.ok(componentSrc.includes("Régime TVA du transport facturé"));
assert.ok(componentSrc.includes("Régime des emballages"));
assert.ok(componentSrc.includes("Clause de transfert des risques"));
assert.ok(componentSrc.includes("Coût logistique absorbé"));
assert.ok(componentSrc.includes("Marge nette après logistique"));
assert.ok(componentSrc.includes("Seuil de franco conseillé"));
assert.ok(componentSrc.includes("Total devis TTC"));
assert.ok(componentSrc.includes("Récapitulatif chiffré"));
assert.ok(componentSrc.includes("Clause frais de port, emballage et transfert des risques à adapter"));
assert.ok(componentSrc.includes("Copier le récapitulatif"));
assert.ok(componentSrc.includes("Copier la clause"));
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-franco-frais-port-emballage-devis.ts"), "utf8");
for (const label of [
  "20 % (taux normal)",
  "10 % (taux intermédiaire)",
  "5,5 % (taux réduit)",
  "Frais accessoire intégré à la base TVA (art. 267, I, 2° du CGI)",
  "Débours réel au nom et pour le compte du client (art. 267, II, 2° du CGI)",
  "Emballage perdu inclus ou refacturé (soumis à TVA, art. 267, I, 2° CGI)",
  "Emballage consigné hors TVA si rendu dans les délais d'usage (art. 267, III CGI)",
]) {
  assert.ok(libSrc.includes(label), label);
}

assert.deepEqual(TVA_OPTS, {
  "20": "20 % (taux normal)",
  "10": "10 % (taux intermédiaire)",
  "5.5": "5,5 % (taux réduit)",
});
assert.equal(Object.keys(LABEL_SETS).length, 4);
assert.equal(SEL_IDS.length, 4);
assert.equal(NUM_IDS.length, 8);
assert.deepEqual(NUM_BOUNDS.margeBrutePct, [0, 99, "35"]);
assert.deepEqual(NUM_BOUNDS.margeCiblePct, [0, 99, "28"]);
assert.equal(eur(240000), "2 400,00 €");
assert.equal(fmtEur(0), "0,00 €");
assert.equal(fmtEur(-10500), "-105,00 €");
assert.equal(fmtEur(-10500).includes("- "), false);
assert.equal(fmtEur(-10500).includes("\u2212"), false);
assert.equal(pct(23.33), "23,33 %");
assert.equal(fmtPct(5.5), "5,50 %");
assert.equal(pct(28), "28,00 %");
assert.equal(pct(23.33).includes("."), false);
assert.equal(fmtPct(5.5).includes("."), false);

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.francoAtteint, true);
assert.equal(d.portFactureC, 0);
assert.equal(d.coutLogistiqueC, 28000);
assert.equal(d.ecartAbsorbeC, 28000);
assert.equal(d.baseTvaC, 240000);
assert.equal(d.tvaC, 48000);
assert.equal(d.totalTtcC, 288000);
assert.equal(d.margeBruteC, 84000);
assert.equal(d.margeNetteC, 56000);
assert.equal(Math.round((d.margeNetteSurMarchPct ?? 0) * 100), 2333);
assert.equal(d.seuilConseilleC, 400000);
assert.equal(d.verdict?.niveau, "bad");
assert.ok((d.clauseTexte ?? "").includes("L. 132-7"));
assert.ok((d.clauseTexte ?? "").includes("L. 133-3"));
assert.ok((d.clauseTexte ?? "").includes("267, I, 2°"));
assert.ok((d.resume ?? "").includes("23,33 %"));
assert.ok((d.resume ?? "").includes("4 000,00 € HT"));
for (const text of [d.verdict?.detail ?? "", d.resume ?? "", d.clauseTexte ?? ""]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
  assert.equal(/\d+\.\d+/.test(text), false, text);
}

const r1 = run({ marchandisesHt: "1600" });
assert.equal(r1.ok, true);
assert.equal(r1.francoAtteint, false);
assert.equal(r1.portFactureC, 18000);
assert.equal(r1.ecartAbsorbeC, 10000);
assert.equal(r1.baseTvaC, 178000);
assert.equal(r1.tvaC, 35600);
assert.equal(r1.totalTtcC, 213600);
assert.equal(r1.margeBruteC, 56000);
assert.equal(r1.margeNetteC, 46000);
assert.equal(Math.round((r1.margeNetteSurMarchPct ?? 0) * 100), 2875);
assert.equal(r1.verdict?.niveau, "ok");

const r2 = run({ marchandisesHt: "4000", seuilFrancoHt: "4000" });
assert.equal(r2.ok, true);
assert.equal(r2.francoAtteint, true);
assert.equal(r2.margeNetteC, 112000);
assert.equal(Math.round((r2.margeNetteSurMarchPct ?? 0) * 100), 2800);
assert.equal(r2.verdict?.niveau, "ok");

const r3 = run({
  marchandisesHt: "1500",
  portFactureHt: "210",
  embFactureHt: "90",
  regimePort: "debours",
  emballage: "consigne",
  risque: "rendu",
});
assert.equal(r3.ok, true);
assert.equal(r3.baseTvaC, 150000);
assert.equal(r3.horsBaseC, 30000);
assert.equal(r3.tvaC, 30000);
assert.equal(r3.totalTtcC, 210000);
assert.ok((r3.clauseTexte ?? "").includes("267, II, 2°"));
assert.ok((r3.clauseTexte ?? "").includes("267, III"));
assert.ok((r3.clauseTexte ?? "").includes("dérogation expresse"));
assert.ok((r3.clauseTexte ?? "").includes("protestation motivée au transporteur"));
assert.ok((r3.clauseTexte ?? "").includes("avec copie au vendeur"));
assert.ok((r3.clauseTexte ?? "").includes("Dans tous les cas, l'emballage est facturé à part pour 90,00 € HT."));

const r4 = run({ marchandisesHt: "500", seuilFrancoHt: "500" });
assert.equal(r4.ok, true);
assert.equal(r4.margeNetteC, -10500);
assert.equal(r4.verdict?.niveau, "bad");
assert.ok((r4.resume ?? "").includes("-105,00 €"));
assert.equal((r4.resume ?? "").includes("- 105,00 €"), false);
assert.equal(fmtEur(r4.margeNetteC ?? 0), "-105,00 €");

assert.equal(run({ marchandisesHt: "-100" }).ok, false);
const r6 = run({ margeBrutePct: "25", margeCiblePct: "30" });
assert.equal(r6.ok, true);
assert.equal(r6.seuilConseilleC, null);

assert.equal(run({ marchandisesHt: "0" }).ok, false);
assert.equal(run({ margeBrutePct: "100" }).ok, false);
assert.equal(run({ tvaPct: "31" }).ok, false);
assert.equal(run({ coutPortHt: "-1" }).ok, false);

const rComma = run({ marchandisesHt: "2400,50" });
assert.equal(rComma.ok, true);
assert.equal(rComma.marchandisesC, 240050);

const rZeroFranco = run({ seuilFrancoHt: "0" });
assert.equal(rZeroFranco.ok, true);
assert.equal(rZeroFranco.francoAtteint, false);
assert.equal(rZeroFranco.portFactureC, 18000);

const rFrancoEmb = run({ marchandisesHt: "2400", seuilFrancoHt: "2000", embFactureHt: "70" });
assert.equal(rFrancoEmb.ok, true);
assert.equal(rFrancoEmb.francoAtteint, true);
assert.equal(rFrancoEmb.portFactureC, 0);
assert.equal(rFrancoEmb.refactureLogistiqueC, 7000);
assert.equal(rFrancoEmb.ecartAbsorbeC, 21000);
assert.equal(rFrancoEmb.baseTvaC, 247000);
assert.equal(rFrancoEmb.tvaC, 49400);
assert.equal(rFrancoEmb.totalTtcC, 296400);
assert.equal(rFrancoEmb.margeNetteC, 63000);
assert.ok((rFrancoEmb.clauseTexte ?? "").includes("franco de port"));
assert.ok((rFrancoEmb.clauseTexte ?? "").includes("Dans tous les cas, l'emballage est facturé à part pour 70,00 € HT."));
assert.equal((rFrancoEmb.clauseTexte ?? "").includes("En dessous de ce seuil, une participation forfaitaire de 180,00 € HT est facturée, complétée par"), false);
assert.ok((rFrancoEmb.resume ?? "").includes("franco atteint, 0,00 € HT de port facturé"));

const rZeroFrancoEmb = run({ seuilFrancoHt: "0", embFactureHt: "70" });
assert.equal(rZeroFrancoEmb.ok, true);
assert.equal(rZeroFrancoEmb.francoAtteint, false);
assert.equal(rZeroFrancoEmb.portFactureC, 18000);
assert.equal(rZeroFrancoEmb.refactureLogistiqueC, 25000);
assert.equal(rZeroFrancoEmb.ecartAbsorbeC, 3000);
assert.equal(rZeroFrancoEmb.baseTvaC, 265000);
assert.ok((rZeroFrancoEmb.clauseTexte ?? "").includes("aucun seuil de franco n'est prévu"));
assert.ok((rZeroFrancoEmb.clauseTexte ?? "").includes("participation forfaitaire de 180,00 € HT est facturée sur chaque commande"));
assert.ok((rZeroFrancoEmb.clauseTexte ?? "").includes("Dans tous les cas, l'emballage est facturé à part pour 70,00 € HT."));
assert.equal((rZeroFrancoEmb.clauseTexte ?? "").includes("180,00 € HT et 70,00 € HT d'emballage"), false);

const rCoutZero = run({ coutPortHt: "0", coutEmbHt: "0", portFactureHt: "0" });
assert.equal(rCoutZero.ok, true);
assert.equal(rCoutZero.seuilConseilleC, 0);

const rWarn = run({ marchandisesHt: "3000", seuilFrancoHt: "2000", margeCiblePct: "20" });
assert.equal(rWarn.ok, true);
assert.equal(rWarn.francoAtteint, true);
assert.ok((rWarn.poidsLogistiquePct ?? 0) > 8);
assert.equal(rWarn.verdict?.niveau, "warn");

for (const taux of ["5.5", "12.5", "20.5"]) {
  const rTaux = run({ tvaPct: taux, marchandisesHt: "1600" });
  assert.equal(rTaux.ok, true, taux);
  const affiche = taux.replace(".", ",");
  assert.ok((rTaux.resume ?? "").includes("TVA (" + affiche + " %)"), taux);
  assert.ok((rTaux.clauseTexte ?? "").includes(affiche + " %"), taux);
  assert.equal((rTaux.resume ?? "").includes(taux + " %"), false, taux);
  assert.equal((rTaux.clauseTexte ?? "").includes(taux + " %"), false, taux);
  assert.equal(/\d+\.\d+/.test(rTaux.resume ?? ""), false, taux);
  assert.equal(/\d+\.\d+/.test(rTaux.clauseTexte ?? ""), false, taux);
}

const rMarge = run({ margeBrutePct: "35.5", marchandisesHt: "1600" });
assert.equal(rMarge.ok, true);
assert.ok((rMarge.resume ?? "").includes("35,50 %"));
assert.equal((rMarge.resume ?? "").includes("35.5"), false);

assert.deepEqual(REGIME_PORT.accessoire.includes("267, I, 2°"), true);
assert.deepEqual(EMBALLAGE_OPTS.consigne.includes("267, III"), true);
assert.deepEqual(RISQUE_OPTS.depart.includes("L. 132-7"), true);

console.log("seo pm 2026-12-18 tests ok");
