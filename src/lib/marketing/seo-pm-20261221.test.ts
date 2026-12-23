import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_LOCATION_MATERIEL_PROFESSIONNEL,
  BLOG_TOOL_MONTAGE_INSTALLATION_ATTENTE,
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
  SEL_IDS,
  SLUG,
  UNITE_JOURS_OPTS,
  compute,
  computeLocation,
  eur,
  fmtDays,
  fmtEur,
  fmtNum,
  fmtPct,
  pct,
} from "./calculateur-devis-location-materiel-professionnel";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "location-materiel-professionnel-depot-garantie-bris-machine-devis-b2b";
const BLOG_PATH = "/blog/location-materiel-professionnel-depot-garantie-bris-machine-devis-b2b";
const TOOL_PATH = "/outils/calculateur-devis-location-materiel-professionnel";
const PRIOR_TOOL = "/outils/calculateur-montage-installation-frais-attente-devis";
const DAY = "2026-12-21";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur de devis de location de matériel professionnel B2B";
const TOOL_TEXT =
  "Chiffrez un devis de location courte ou moyenne durée (loyer net, contribution bris de machine, transport, TVA, dépôt de garantie hors TVA), simulez un retour avec retard ou heures supplémentaires et copiez votre clause prête à l'emploi.";
const HUB_132 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_131 = "Cent trente et un outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

const run = (overrides: Record<string, string> = {}) => compute({ ...DEFAULTS, ...overrides });

assert.equal(SLUG, "calculateur-devis-location-materiel-professionnel");
assert.equal(BLOG_TOOL_LOCATION_MATERIEL_PROFESSIONNEL, TOOL_PATH);
assert.equal(BLOG_TOOL_MONTAGE_INSTALLATION_ATTENTE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[3]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 40);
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
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf("/outils/calculateur-montage-installation-frais-attente-devis"));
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
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/calculateur-montage-installation-frais-attente-devis"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-devis-location-materiel-professionnel"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur de devis de location de matériel professionnel"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-devis-location-materiel-professionnel"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-montage-installation-frais-attente-devis"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_132);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(131), HUB_131);

function faqQuestionCount(body: string) {
  const marker = "\n## Questions fréquentes\n";
  const start = body.indexOf(marker);
  assert.ok(start >= 0, "FAQ heading missing");
  const after = body.slice(start + marker.length);
  const next = after.search(/\n## [^#]/);
  const section = next === -1 ? after : after.slice(0, next);
  return section.split("\n").filter((line) => line.startsWith("### ")).length;
}

function faqFromMarkdown(body: string) {
  const marker = "\n## Questions fréquentes\n";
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
  const hrefs = [
    ...(body.match(/https:\/\/www\.quotebuilder\.co[^)\s]*/g) ?? []),
    ...(body.match(/\]\((\/[^)]+)\)/g) ?? []).map((item) => item.slice(2, -1)),
  ];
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
  "1709",
  "1730",
  "1732",
  "1737",
  "1738",
  "256",
  "267",
  "269",
  "3 420,00",
  "4 242,00",
  "5 090,40",
  "1 361,00",
  "1 633,20",
  "1 366,80",
  "hypothèses d'exemple",
  "/outils/calculateur-devis-location-materiel-professionnel",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("location-materiel-professionnel-depot-garantie-bris-machine")).length, 1);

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
  for (const needle of ["location_materiel_professionnel", "depot_garantie_bris", "calculateur_devis_location"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-devis-location-materiel-professionnel.ts",
  "src/components/marketing/calculateur-devis-location-materiel-professionnel-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-devis-location-materiel-professionnel/page.tsx",
  "src/lib/marketing/seo-pm-20261221.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_132, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "", "blog title");
for (const item of BLOG_FAQ[BLOG_SLUG] ?? []) {
  assertNoDashes(item.q, item.q);
  assertNoDashes(item.a, item.q);
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-devis-location-materiel-professionnel/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-devis-location-materiel-professionnel-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Calculateur de devis de location de matériel professionnel B2B"));
assert.ok(pageSrc.includes("Chiffrez un devis de location courte ou moyenne durée"));
assert.ok(pageSrc.includes("Calculez le loyer net HT, la contribution bris de machine"));
assert.ok(pageSrc.includes("Outil indicatif à usage professionnel B2B"));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 18);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 1);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 1);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 1);
for (const href of [
  BLOG_PATH,
  "/secteurs/funnel-devis-location-materiel-btp",
  "/secteurs/funnel-devis-location-evenementiel",
  "/secteurs/funnel-devis-location-espaces",
  "/blog/pret-materiel-essai-demonstration-vente-a-l-essai-pret-a-usage-devis-b2b",
  "/blog/location-financiere-credit-bail-client-devis-fournisseur-pv-livraison-b2b",
  "/outils/calculateur-cout-essai-pret-materiel-demonstration",
  "/outils/calculateur-acompte-devis",
  "/outils/calculateur-tva-devis-ht-ttc",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href) || componentSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Tarif journalier catalogue par unité (€ HT)"));
assert.ok(componentSrc.includes("Nombre d'unités / lots"));
assert.ok(componentSrc.includes("Durée de location (jours)"));
assert.ok(componentSrc.includes("Unité de décompte"));
assert.ok(componentSrc.includes("Remise durée (%)"));
assert.ok(componentSrc.includes("Forfait horaire inclus (h/jour)"));
assert.ok(componentSrc.includes("Contribution bris de machine (% du loyer net HT)"));
assert.ok(componentSrc.includes("Franchise bris de machine (€ HT / sinistre)"));
assert.ok(componentSrc.includes("Transport aller + retour (€ HT)"));
assert.ok(componentSrc.includes("Taux de TVA (%)"));
assert.ok(componentSrc.includes("Dépôt de garantie demandé (€, hors TVA)"));
assert.ok(componentSrc.includes("Jours de retard de restitution"));
assert.ok(componentSrc.includes("Majoration retard sur tarif plein (%)"));
assert.ok(componentSrc.includes("Heures supplémentaires à l'horamètre"));
assert.ok(componentSrc.includes("Tarif heure supplémentaire (€ HT/h)"));
assert.ok(componentSrc.includes("Forfait nettoyage haute pression (€ HT)"));
assert.ok(componentSrc.includes("Carburant manquant refacturé (€ HT)"));
assert.ok(componentSrc.includes("Nombre de contrats de location par an"));
assert.ok(componentSrc.includes("Part de contrats avec dépassement (%)"));
assert.ok(componentSrc.includes("Loyer net HT (après remise)"));
assert.ok(componentSrc.includes("Contribution bris de machine HT"));
assert.ok(componentSrc.includes("Total devis initial HT"));
assert.ok(componentSrc.includes("Total devis initial TTC"));
assert.ok(componentSrc.includes("Dépôt de garantie (à part, hors TVA)"));
assert.ok(componentSrc.includes("Suppléments retour HT / TTC"));
assert.ok(componentSrc.includes("Reste dépôt à restituer après imputation"));
assert.ok(componentSrc.includes("Manque à gagner annuel sans clause"));
assert.ok(componentSrc.includes("Clause « Conditions de location » prête à copier"));
assert.ok(componentSrc.includes("Copier la clause"));
assert.ok(componentSrc.includes("Créer un compte Free QuoteBuilder"));
assert.ok(componentSrc.includes("Voir la démo rayonnage"));
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-devis-location-materiel-professionnel.ts"), "utf8");
for (const label of ["Jours ouvrés (lundi au vendredi)", "Jours calendaires (7 j/7)"]) {
  assert.ok(libSrc.includes(label), label);
}

assert.deepEqual(UNITE_JOURS_OPTS, {
  ouvres: "Jours ouvrés (lundi au vendredi)",
  calendaires: "Jours calendaires (7 j/7)",
});
assert.equal(Object.keys(LABEL_SETS).length, 1);
assert.equal(SEL_IDS.length, 1);
assert.equal(NUM_IDS.length, 18);
assert.deepEqual(NUM_BOUNDS.jours, [1, Number.POSITIVE_INFINITY, "10"]);
assert.deepEqual(NUM_BOUNDS.brisPct, [0, 100, "10"]);
assert.equal(eur(3420), "3 420,00 €");
assert.equal(fmtEur(0), "0,00 €");
assert.equal(fmtEur(-105), "-105,00 €");
assert.equal(fmtEur(-105).includes("- "), false);
assert.equal(fmtEur(-105).includes("\u2212"), false);
assert.equal(fmtNum(6.5), "6,5");
assert.equal(fmtDays(10), "10");
assert.equal(fmtDays(1), "1");
assert.equal(fmtDays(1.5), "1,5");
assert.equal(fmtPct(10), "10 %");
assert.equal(fmtPct(5.5), "5,5 %");
assert.equal(pct(10).includes("."), false);

function assertClauseMatches(result: ReturnType<typeof compute>, label: string) {
  assert.equal(result.ok, true, label);
  const mention = result.clause ?? "";
  const v = result.v;
  assert.ok(v, label);
  assert.ok(mention.includes(fmtEur(result.loyerNetHt) + " HT"), label);
  assert.ok(mention.includes(fmtEur(result.brisHt) + " HT"), label);
  assert.ok(mention.includes("franchise " + fmtEur(result.franchiseHt) + " HT"), label);
  assert.ok(mention.includes(fmtEur(result.transportAr) + " HT"), label);
  assert.ok(mention.includes(fmtEur(result.totalDevisHt) + " HT"), label);
  assert.ok(mention.includes(fmtEur(result.totalDevisTtc) + " TTC"), label);
  assert.ok(mention.includes(fmtEur(result.depotGarantie)), label);
  assert.ok(mention.includes(fmtEur(result.tarifJourRetard) + " HT/jour"), label);
  assert.ok(mention.includes(fmtEur(v.tarifHeureSup) + " HT/h"), label);
  assert.ok(mention.includes(fmtPct(v.brisPct)), label);
  assert.ok(mention.includes("TVA " + fmtPct(v.tauxTva)), label);
  assert.ok(mention.includes("majoré de " + fmtPct(v.majorationRetardPct)), label);
  assert.ok(mention.includes(fmtDays(v.jours) + " " + (v.uniteJours === "calendaires" ? (v.jours > 1 ? "jours calendaires" : "jour calendaire") : v.jours > 1 ? "jours ouvrés" : "jour ouvré")), label);
  assert.ok(mention.includes(fmtDays(v.forfaitHeuresJour) + " h/jour"), label);
  assert.equal(mention.includes(fmtDays(v.jours) + ",00"), false, label);
  assert.equal(/\d+\.\d+/.test(mention), false, mention);
  assert.equal(BAD.test(mention), false, mention);
  assertNoDashes(mention, mention);
  assert.equal(BAD.test(result.alerte ?? ""), false, result.alerte);
  assertNoDashes(result.alerte ?? "", result.alerte ?? "");
  assert.equal(/\d+\.\d+/.test(result.alerte ?? ""), false, result.alerte);
  if (result.couvertureDepot) {
    assert.ok((result.alerte ?? "").includes(fmtEur(result.resteDepotARestituer)), label);
  } else {
    assert.ok((result.alerte ?? "").includes(fmtEur(result.soldeRestantAPayer)), label);
  }
}

const htmlNominal = computeLocation({
  tarifJour: 380,
  quantite: 1,
  jours: 10,
  remisePct: 10,
  brisPct: 10,
  franchiseHt: 1200,
  transportAr: 480,
  tauxTva: 20,
  depotGarantie: 3000,
  joursRetard: 2,
  majorationRetardPct: 20,
  heuresSup: 6,
  tarifHeureSup: 35,
  forfaitNettoyage: 95,
  carburantManquantHt: 144,
  contratsAn: 40,
  partDepassementPct: 30,
});
assert.equal(htmlNominal.loyerBrutHt, 3800);
assert.equal(htmlNominal.remiseHt, 380);
assert.equal(htmlNominal.loyerNetHt, 3420);
assert.equal(htmlNominal.brisHt, 342);
assert.equal(htmlNominal.totalDevisHt, 4242);
assert.equal(htmlNominal.tvaDevis, 848.4);
assert.equal(htmlNominal.totalDevisTtc, 5090.4);
assert.equal(htmlNominal.depotGarantie, 3000);
assert.equal(htmlNominal.tarifJourRetard, 456);
assert.equal(htmlNominal.retardHt, 912);
assert.equal(htmlNominal.heuresSupHt, 210);
assert.equal(htmlNominal.autresSupHt, 239);
assert.equal(htmlNominal.totalSupHt, 1361);
assert.equal(htmlNominal.tvaSup, 272.2);
assert.equal(htmlNominal.totalSupTtc, 1633.2);
assert.equal(htmlNominal.couvertureDepot, true);
assert.equal(htmlNominal.resteDepotARestituer, 1366.8);
assert.equal(htmlNominal.soldeRestantAPayer, 0);
assert.equal(htmlNominal.dossiersTouchesAn, 12);
assert.equal(htmlNominal.manqueAGagnerAnHt, 16332);

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.loyerBrutHt, 3800);
assert.equal(d.loyerNetHt, 3420);
assert.equal(d.brisHt, 342);
assert.equal(d.totalDevisHt, 4242);
assert.equal(d.tvaDevis, 848.4);
assert.equal(d.totalDevisTtc, 5090.4);
assert.equal(d.totalSupHt, 1361);
assert.equal(d.totalSupTtc, 1633.2);
assert.equal(d.resteDepotARestituer, 1366.8);
assert.equal(d.manqueAGagnerAnHt, 16332);
assert.ok((d.clause ?? "").includes("10 jours ouvrés"));
assert.equal((d.clause ?? "").includes("10,00 jours"), false);
assert.ok((d.clause ?? "").includes("3 420,00 € HT"));
assert.ok((d.clause ?? "").includes("342,00 € HT"));
assert.ok((d.clause ?? "").includes("1 200,00 € HT"));
assert.ok((d.clause ?? "").includes("4 242,00 € HT"));
assert.ok((d.clause ?? "").includes("5 090,40 € TTC"));
assert.ok((d.clause ?? "").includes("3 000,00 €"));
assert.ok((d.clause ?? "").includes("456,00 € HT/jour"));
assert.ok((d.clause ?? "").includes("10 %"));
assert.ok((d.clause ?? "").includes("TVA 20 %"));
assert.ok((d.clause ?? "").includes("1730"));
assert.ok((d.clause ?? "").includes("hors TVA"));
assert.ok((d.alerte ?? "").includes("1 366,80 €"));
assertClauseMatches(d, "default");

const insuff = run({ depotGarantie: "1000", contratsAn: "20", partDepassementPct: "25" });
assert.equal(insuff.ok, true);
assert.equal(insuff.couvertureDepot, false);
assert.equal(insuff.resteDepotARestituer, 0);
assert.equal(insuff.soldeRestantAPayer, 633.2);
assert.ok((insuff.alerte ?? "").includes("633,20 €"));
assertClauseMatches(insuff, "insuff");

const zeroSup = run({
  tarifJour: "150",
  quantite: "3",
  jours: "5",
  remisePct: "0",
  brisPct: "8",
  franchiseHt: "800",
  transportAr: "200",
  tauxTva: "0",
  depotGarantie: "1500",
  joursRetard: "0",
  heuresSup: "0",
  tarifHeureSup: "30",
  forfaitNettoyage: "0",
  carburantManquantHt: "0",
  contratsAn: "10",
  partDepassementPct: "0",
});
assert.equal(zeroSup.ok, true);
assert.equal(zeroSup.loyerBrutHt, 2250);
assert.equal(zeroSup.brisHt, 180);
assert.equal(zeroSup.totalDevisHt, 2630);
assert.equal(zeroSup.totalDevisTtc, 2630);
assert.equal(zeroSup.totalSupTtc, 0);
assert.equal(zeroSup.resteDepotARestituer, 1500);
assert.equal(zeroSup.couvertureDepot, true);
assert.ok((zeroSup.clause ?? "").includes("5 jours ouvrés"));
assert.ok((zeroSup.clause ?? "").includes("3 unités"));
assertClauseMatches(zeroSup, "zero sup");

const depotZero = run({
  depotGarantie: "0",
  joursRetard: "0",
  heuresSup: "0",
  forfaitNettoyage: "0",
  carburantManquantHt: "0",
});
assert.equal(depotZero.ok, true);
assert.equal(depotZero.depotGarantie, 0);
assert.equal(depotZero.totalSupTtc, 0);
assert.equal(depotZero.couvertureDepot, true);
assert.equal(depotZero.resteDepotARestituer, 0);
assert.ok((depotZero.clause ?? "").includes("0,00 €"));
assertClauseMatches(depotZero, "depot 0");

const overageZero = run({
  joursRetard: "0",
  heuresSup: "0",
  forfaitNettoyage: "0",
  carburantManquantHt: "0",
});
assert.equal(overageZero.ok, true);
assert.equal(overageZero.totalSupHt, 0);
assert.equal(overageZero.totalSupTtc, 0);
assert.equal(overageZero.resteDepotARestituer, 3000);
assertClauseMatches(overageZero, "overage 0");

const calendaires = run({ uniteJours: "calendaires", jours: "14" });
assert.equal(calendaires.ok, true);
assert.ok((calendaires.clause ?? "").includes("14 jours calendaires"));
assert.equal((calendaires.clause ?? "").includes("14 jours ouvrés"), false);
assertClauseMatches(calendaires, "calendaires");

const oneDay = run({ jours: "1", quantite: "1" });
assert.equal(oneDay.ok, true);
assert.ok((oneDay.clause ?? "").includes("1 jour ouvré"));
assert.ok((oneDay.clause ?? "").includes("1 unité"));
assert.equal((oneDay.clause ?? "").includes("1 jours"), false);
assertClauseMatches(oneDay, "singular");

const comma = run({ brisPct: "10,5", tauxTva: "5,5", heuresSup: "6,5", tarifHeureSup: "35" });
assert.equal(comma.ok, true);
assert.equal(comma.v.brisPct, 10.5);
assert.equal(comma.v.tauxTva, 5.5);
assert.equal(comma.heuresSupHt, 227.5);
assert.ok((comma.clause ?? "").includes("10,5 %"));
assert.ok((comma.clause ?? "").includes("TVA 5,5 %"));
assert.equal((comma.clause ?? "").includes("10.5"), false);
assert.equal((comma.clause ?? "").includes("5.5"), false);
assertClauseMatches(comma, "comma");

const fracHours = run({ heuresSup: "2.25", tarifHeureSup: "40" });
assert.equal(fracHours.ok, true);
assert.equal(fracHours.heuresSupHt, 90);
assertClauseMatches(fracHours, "frac hours");

const proto = run({ uniteJours: "__proto__" });
assert.equal(proto.ok, true);
assert.equal(proto.v.uniteJours, "ouvres");
assertClauseMatches(proto, "proto");

console.log("seo pm 2026-12-21 tests ok");
