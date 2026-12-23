import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_OBLIGATION_MOYENS_RESULTAT,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import {
  DEFAULTS,
  LABEL_SETS,
  POINTS,
  QUALIF_LABELS,
  SLUG,
  STATUT_LABELS,
  computeObligation,
  dec,
  fmtEur,
  fmtNum,
  fmtPct,
  normalize,
  pluriel,
  round2,
  scoreQualif,
} from "./verificateur-obligation-moyens-resultat";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "obligation-moyens-resultat-devis-b2b";
const BLOG_PATH = "/blog/obligation-moyens-resultat-devis-b2b";
const SECTOR_SLUG = "funnel-devis-escalier-sur-mesure";
const SECTOR_PATH = "/secteurs/funnel-devis-escalier-sur-mesure";
const TOOL_PATH = "/outils/verificateur-obligation-moyens-resultat";
const DAY = "2026-11-30";
const DAY_PATHS = [BLOG_PATH, SECTOR_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur obligation de moyens ou de résultat";
const TOOL_TEXT =
  "Votre devis promet-il un résultat ou des moyens : qualification probable, qui doit prouver quoi, plafond et exposition, dix points, la clause et le courrier.";
const PRIOR_TOOL = "/outils/verificateur-condition-suspensive-devis";
const PRIOR_SECTOR = "/secteurs/funnel-devis-arrosage-automatique-irrigation";
const HUB_103 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_102 = "Cent deux outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; point: string; statut: string; texte: string };
type Resultat = {
  x: { P: number; R: number; pct: number; prestation: string; engagement: string; incident: string };
  incomplet: boolean;
  score: number;
  qualif: string;
  qualifLabel: string;
  securiteResultat: boolean;
  plafondMontant: number | null;
  plafondLabel: string;
  clauseFragile: boolean;
  expoAvec: number;
  expoSans: number;
  expoProbable: number;
  ratio: number;
  preuveCharge: string;
  controles: Controle[];
  nbOk: number;
  nbWarn: number;
  nbBad: number;
  nbInfo: number;
  etat: string;
  verdict: string;
  actions: string[];
  clause: string;
  message: string;
  recap: string;
};

const run = (overrides: Record<string, string> = {}) => computeObligation({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const S = (result: Resultat) => result.controles.map((item) => item.statut).join(",");
const C = (result: Resultat, id: string) => result.controles.find((item) => item.id === id);

assert.equal(SLUG, "verificateur-obligation-moyens-resultat");
assert.equal(BLOG_TOOL_OBLIGATION_MOYENS_RESULTAT, TOOL_PATH);
assert.equal(BLOG_POSTS.some((post) => post.slug === SECTOR_SLUG), false);
assert.equal(BLOG_POSTS[42]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisListe);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 36);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === SECTOR_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === PRIOR_SECTOR)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf(PRIOR_TOOL));
assert.ok(paths.indexOf(SECTOR_PATH) > paths.indexOf(BLOG_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(SECTOR_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const blogTitle = BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "";
assert.ok(llms.includes(`${blogTitle} : https://www.quotebuilder.co${BLOG_PATH}`));
assert.ok(llms.includes(`Funnel de devis escalier sur mesure : https://www.quotebuilder.co${SECTOR_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_TOOL}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${SECTOR_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${PRIOR_SECTOR}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-obligation-moyens-resultat"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur obligation de moyens ou de résultat"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-obligation-moyens-resultat"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-condition-suspensive-devis"'));
  assert.match(outilsHub.slice(start, start + 500), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

const secteursHub = readFileSync(join(process.cwd(), "src/app/(marketing)/secteurs/page.tsx"), "utf8");
assert.ok(secteursHub.includes(SECTOR_PATH));
assert.ok(secteursHub.includes("Escalier sur mesure"));
assert.ok(secteursHub.indexOf(SECTOR_PATH) > secteursHub.indexOf(PRIOR_SECTOR));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_103);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(102), HUB_102);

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
    "1231-1",
    "1231-3",
    "1119",
    "1170",
    "1218",
    "1353",
    "1112-1",
    "93-18.632",
    "19-10.857",
    "19-18.593",
    "20-19.732",
    "23-23.924",
    "38 500",
    "9 200",
    "7 700",
    "12 000",
    "10 100",
    "11 700",
    "15,83",
    "hypothèses d'exemple",
    "non contractuel",
    "Gagné",
    "Plan (PDF ou image)",
    "Compléter la demande",
    "/outils/verificateur-obligation-moyens-resultat",
    "/fonctionnalites/espace-prospect",
  ]) {
    assert.ok(norm.includes(needle), `blog missing ${needle}`);
  }
  assert.doesNotMatch(blogBody, /\/blog\/espace-prospect-devis-en-ligne/);
  const html = articleHtml(blogBody);
  assert.ok((html.match(/<table/g) ?? []).length >= 4, "markdown tables");
  assert.ok((blogBody.match(/^\d+\. /gm) ?? []).length >= 4, "numbered lists");
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, "lists rendered");
  assert.ok((html.match(/<blockquote/g) ?? []).length >= 1, "citations");
  assert.ok(html.includes("Nature de l'engagement"), "clause quote");
}

{
  const sectorRaw = readFileSync(join(blogDir, `${SECTOR_SLUG}.md`), "utf8");
  const sectorBody = stripFrontmatter(sectorRaw);
  const pageSrc = readFileSync(join(process.cwd(), `src/app/(marketing)/secteurs/${SECTOR_SLUG}/page.tsx`), "utf8");
  assert.equal(faqQuestionCount(sectorBody), 10);
  const fromMd = faqFromMarkdown(sectorBody);
  const questions = [...pageSrc.matchAll(/\bq: "([^"]*)"/g)].map((match) => match[1]);
  const answers = [...pageSrc.matchAll(/\ba: "([^"]*)"/g)].map((match) => match[1]);
  assert.equal(questions.length, 10);
  assert.deepEqual(fromMd, questions.map((q, index) => ({ q, a: answers[index] })));
  assertNoDashes(sectorRaw, "sector md");
  assertNoDashes(pageSrc, "sector page");
  assertInternalLinks(sectorBody, "sector");
  assert.ok(pageSrc.includes('about: "Escalier sur mesure"'));
  assert.ok(pageSrc.includes("Secteur · Escalier sur mesure"));
  assert.ok(pageSrc.includes('title="Essayer gratuitement"'));
  assert.ok(pageSrc.includes("QuoteBuilder n'a pas de template escalier : partez de Menuisier."));
  for (const href of [
    "/blog/obligation-moyens-resultat-devis-b2b",
    "/outils/verificateur-obligation-moyens-resultat",
    "/secteurs/funnel-devis-menuiserie-sur-mesure",
    "/fonctionnalites/espace-prospect",
  ]) {
    assert.ok(pageSrc.includes(href), href);
  }
  const norm = sectorBody.replace(/[\u00a0\u202f]/g, " ");
  for (const needle of [
    "Menuisier",
    "Funnel menuiserie",
    "Escalier / garde-corps",
    "Plan (PDF ou image)",
    "Compléter la demande",
    "Cold",
    "30 points",
    "20 avril 2017",
    "NF P01-012",
    "1,20 m",
    "16 cm",
    "28 cm",
    "15,83",
    "/fonctionnalites/espace-prospect",
    "/blog/obligation-moyens-resultat-devis-b2b",
  ]) {
    assert.ok(norm.includes(needle), `sector missing ${needle}`);
  }
}

const templates = readFileSync(join(process.cwd(), "src/lib/funnels/templates.ts"), "utf8");
{
  const start = templates.indexOf('id: "wood"');
  const next = templates.indexOf('\n    id: "', start + 1);
  const wood = templates.slice(start, next);
  assert.ok(start >= 0 && next > start);
  assert.ok(wood.includes('label: "Menuisier"'));
  assert.ok(wood.includes("Escalier / garde-corps"));
  assert.ok(wood.includes('key: "usage"'));
  assert.ok(wood.includes('key: "essence"'));
  assert.ok(wood.includes('key: "notes"'));
}
const score = readFileSync(join(process.cwd(), "src/lib/quotes/score.ts"), "utf8");
assert.equal(score.includes("answers.usage"), false);
assert.equal(score.includes("answers.essence"), false);
assert.equal(score.includes("answers.notes"), false);
assert.ok(score.includes("answers.need"));
const builder = readFileSync(join(process.cwd(), "src/lib/funnels/builder.ts"), "utf8");
assert.ok(builder.includes("function newKey"));
assert.ok(builder.includes("newKey("));
for (const label of ["Texte", "Liste", "Mesure", "Choix multiple", "Fichier"]) {
  assert.ok(builder.includes(label), label);
}
assert.equal(builder.includes('type: "date"'), false);
assert.equal(builder.includes('"date"'), false);
const seed = readFileSync(join(process.cwd(), "src/lib/crm/seed.ts"), "utf8");
assert.ok(seed.includes("Gagné"));
assert.ok(seed.includes("Perdu"));
assert.ok(seed.includes("En attente"));
assert.match(readFileSync(join(process.cwd(), "src/lib/pdf/quote-pdf.tsx"), "utf8"), /Document indicatif, non contractuel/);
assert.ok(readFileSync(join(process.cwd(), "src/components/configurator/configurator-app.tsx"), "utf8").includes("Plan (PDF ou image)"));

const added = [
  "src/lib/marketing/verificateur-obligation-moyens-resultat.ts",
  "src/components/marketing/verificateur-obligation-moyens-resultat-calculator.tsx",
  "src/app/(marketing)/outils/verificateur-obligation-moyens-resultat/page.tsx",
  `src/app/(marketing)/secteurs/${SECTOR_SLUG}/page.tsx`,
  "src/lib/marketing/seo-am-20261130.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
  `src/content/blog/${SECTOR_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-obligation-moyens-resultat/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-obligation-moyens-resultat-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Un client vous reproche un résultat, ou vous préparez un devis"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local, aucune donnée envoyée."));
assert.ok(pageSrc.includes("1792"));
assert.ok(pageSrc.includes("vices cachés"));
assert.ok(pageSrc.includes("produits défectueux"));
assert.ok(pageSrc.includes("consommateur"));
assert.ok(pageSrc.includes("transport"));
assert.ok(pageSrc.includes("assurance"));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(BLOG_PATH));
assert.ok(pageSrc.includes("/blog/clause-limitation-responsabilite-devis-b2b"));
assert.ok(pageSrc.includes("/blog/devoir-conseil-information-client-professionnel-devis-b2b"));
assert.ok(pageSrc.includes("/blog/force-majeure-imprevision-devis-b2b"));
assert.ok(pageSrc.includes("/outils/verificateur-clause-limitation-responsabilite"));
assert.ok(pageSrc.includes("/signup?plan=free"));
assert.ok(pageSrc.includes("/c/demo/rayonnage"));
assert.ok(pageSrc.includes("/tarifs"));
assert.equal(pageSrc.includes('type="date"'), false);
assert.equal(componentSrc.includes('type="date"'), false);
assert.ok(componentSrc.includes("lus le 30 novembre 2026"));
assert.ok(componentSrc.includes("Lectures retenues"));
assert.ok(componentSrc.includes("93-18.632"));
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const label of [
  "La prestation",
  "Vos documents",
  "Les montants",
  "Type de prestation",
  "Ce que dit le devis",
  "Part d'aléa dans le résultat",
  "Données fournies par le client",
  "Qui touche à l'ouvrage",
  "La prestation touche-t-elle la sécurité des personnes ?",
  "Vos conditions générales sur la nature de l'engagement",
  "Ce que vous pouvez montrer",
  "Clause de responsabilité",
  "Le plafond porte-t-il sur l'obligation essentielle ?",
  "L'obligation essentielle, c'est ce pour quoi le client a signé.",
  "Où en êtes-vous",
  "Prix de la commande (€ HT)",
  "Montant réclamé par le client (€ HT)",
  "Laissez 0 s'il n'y a pas de réclamation.",
  "Plafond de la clause (% du prix HT)",
  "Utilisé seulement si la clause est un plafond.",
  "Le résultat",
  "Qualification probable",
  "Plafond de la clause",
  "Exposition avec la clause",
  "Exposition si la clause est écartée",
  "Exposition probable",
  "Points bloquants / à revoir",
  "Qui doit prouver quoi.",
  "Le contrôle point par point",
  "La clause à écrire dans vos devis",
  "Ce qu'il faut faire",
  "Le courrier au client",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.equal(Object.keys(DEFAULTS).length, 14);
assert.equal(POINTS.length, 10);
assert.equal(Object.keys(LABEL_SETS).length, 11);
assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.deepEqual(Object.keys(QUALIF_LABELS), ["resultat", "grise", "moyens"]);
assert.equal(fmtNum(1234.5), "1 234,50");
assert.equal(fmtNum(38500), "38 500");
assert.equal(fmtNum(7700.004), "7 700");
assert.equal(fmtNum(-3.2), "-3,20");
assert.equal(fmtNum(0), "0");
assert.equal(fmtEur(9200), "9 200 € HT");
assert.equal(fmtPct(20), "20 %");
assert.equal(fmtPct(23.9), "23,90 %");
assert.equal(dec("38 500,5"), 38500.5);
assert.ok(Number.isNaN(dec("abc")));
assert.ok(Number.isNaN(dec("")));
const plural = pluriel as (n: number, singular: string, pluralForm?: string) => string;
assert.equal(plural(1, "point à revoir", "points à revoir"), "1 point à revoir");
assert.equal(plural(5, "point à revoir", "points à revoir"), "5 points à revoir");
assert.equal(round2(1.005 + 1e-9), 1.01);

const empty = normalize({}) as Resultat["x"];
assert.equal(empty.prestation, DEFAULTS.prestation);
assert.equal(empty.P, 38500);
assert.equal(empty.R, 9200);
assert.equal(empty.pct, 20);
const bad = normalize({ prestation: "zzz", engagement: "?", prix: "abc", prejudice: "-5", plafondPct: "5000" }) as Resultat["x"];
assert.equal(bad.prestation, DEFAULTS.prestation);
assert.equal(bad.engagement, DEFAULTS.engagement);
assert.equal(bad.P, 0);
assert.equal(bad.R, 0);
assert.equal(bad.pct, 1000);
assert.equal((normalize({ prix: "10 000,50" }) as Resultat["x"]).P, 10000.5);

const d = run();
assert.equal(d.score, 3);
assert.equal(scoreQualif(d.x), 3);
assert.equal(d.qualif, "resultat");
assert.equal(d.qualifLabel, "Obligation de résultat probable");
assert.equal(d.plafondMontant, 7700);
assert.equal(d.plafondLabel, "7 700 € HT");
assert.equal(d.expoAvec, 7700);
assert.equal(d.expoSans, 9200);
assert.equal(d.expoProbable, 7700);
assert.equal(d.clauseFragile, false);
assert.equal(d.ratio, 23.9);
assert.equal(S(d), "info,warn,info,ok,warn,ok,warn,warn,ok,warn");
assert.equal(d.nbBad, 0);
assert.equal(d.nbWarn, 5);
assert.equal(d.etat, "warn");
assert.equal(d.verdict, "Défendable, avec 5 points à revoir.");
assert.ok(C(d, "coherence")?.texte.includes("article 1119"));
assert.ok(C(d, "maitrise")?.texte.includes("19-18.593"));
assert.ok(d.clause.includes("plafonnée à 20 % du prix HT de la commande, soit 7 700 € HT"));
assert.ok(d.clause.includes("garantit les seuls résultats chiffrés"));
assert.ok(d.message.startsWith("Objet : votre réclamation"));
assert.ok(d.message.includes("9 200 € HT"));
assert.ok(d.message.includes("ne vaut pas reconnaissance de responsabilité"));
assert.ok(d.recap.includes("Exposition avec la clause : 7 700 € HT ; si la clause est écartée : 9 200 € HT"));
assert.ok(d.recap.includes("pas un conseil juridique"));
assert.ok(d.preuveCharge.startsWith("Le client prouve que le résultat promis n'est pas atteint"));

const moyens = run({ engagement: "moyens", prestation: "conseil", alea: "fort", clauseQualif: "moyens" });
assert.equal(moyens.qualif, "moyens");
assert.ok(moyens.preuveCharge.startsWith("Le client doit prouver"));
assert.ok(moyens.clause.includes("Il ne garantit pas un résultat déterminé"));
const grise = run({ engagement: "rien", prestation: "maintenance", alea: "moyen", donnees: "verifiees", maitrise: "partage", clauseQualif: "aucune" });
assert.equal(grise.score, -1);
assert.equal(grise.qualif, "grise");
assert.equal(C(grise, "engagement")?.statut, "warn");
assert.equal(C(grise, "coherence")?.statut, "warn");
assert.equal(run({ engagement: "resultat", prestation: "fourniture", alea: "faible", donnees: "non", maitrise: "totale", clauseQualif: "resultat" }).score, 9);
assert.equal(run({ engagement: "moyens", prestation: "conseil", alea: "fort", donnees: "brutes", maitrise: "faible", clauseQualif: "moyens" }).score, -11);
assert.equal(C(run({ engagement: "moyens", clauseQualif: "resultat" }), "coherence")?.statut, "warn");
const secu = run({ securite: "oui", prestation: "maintenance" });
assert.equal(secu.securiteResultat, true);
assert.ok(C(secu, "securite")?.texte.includes("19-10.857"));
assert.equal(run({ securite: "oui", prestation: "conseil" }).securiteResultat, false);
assert.equal(C(run({ securite: "oui", prestation: "conseil" }), "securite")?.statut, "warn");
const preuve = run({ preuve: "aucune", engagement: "moyens", prestation: "conseil", alea: "fort" });
assert.equal(C(preuve, "preuve")?.statut, "bad");
assert.ok(C(preuve, "preuve")?.texte.includes("20-19.732"));
const exclusion = run({ clauseLimite: "exclusion" });
assert.equal(exclusion.clauseFragile, true);
assert.equal(C(exclusion, "plafond")?.statut, "bad");
assert.ok(C(exclusion, "plafond")?.texte.includes("93-18.632"));
assert.equal(exclusion.expoAvec, 0);
assert.equal(exclusion.expoProbable, 9200);
assert.equal(exclusion.plafondLabel, "Exclusion totale");
assert.equal(C(run({ clauseLimite: "exclusion", essentielle: "non" }), "plafond")?.statut, "warn");
assert.equal(run({ clauseLimite: "exclusion", essentielle: "non" }).clauseFragile, false);
assert.equal(run({ clauseLimite: "exclusion", essentielle: "non" }).expoProbable, 0);
assert.equal(run({ plafondPct: "5" }).plafondMontant, 1925);
assert.equal(run({ plafondPct: "5" }).clauseFragile, true);
assert.equal(C(run({ plafondPct: "5" }), "plafond")?.statut, "bad");
assert.equal(run({ plafondPct: "5" }).expoProbable, 9200);
assert.ok(run({ plafondPct: "5" }).clause.includes("plafonnée à 100 % du prix HT de la commande, soit 38 500 € HT"));
assert.equal(C(run({ plafondPct: "50" }), "plafond")?.statut, "ok");
assert.equal(run({ plafondPct: "50" }).expoAvec, 9200);
assert.equal(run({ clauseLimite: "aucune" }).plafondMontant, null);
assert.equal(run({ clauseLimite: "aucune" }).plafondLabel, "Aucun plafond");
assert.equal(C(run({ clauseLimite: "aucune" }), "plafond")?.statut, "info");
assert.equal(run({ clauseLimite: "aucune" }).expoAvec, 9200);
assert.equal(C(run({ prejudice: "60000" }), "previsible")?.statut, "warn");
assert.equal(run({ prejudice: "60000" }).expoAvec, 7700);
assert.equal(run({ prejudice: "60000" }).expoSans, 60000);
assert.equal(run({ incident: "aucun" }).expoAvec, 0);
assert.equal(run({ incident: "aucun" }).expoSans, 0);
assert.equal(C(run({ incident: "aucun" }), "incident")?.statut, "info");
assert.ok(run({ incident: "aucun" }).message.startsWith("Objet : ce que nous garantissons"));
const dommage = run({ incident: "dommage", preuve: "aucune" });
assert.equal(C(dommage, "incident")?.statut, "bad");
assert.ok(dommage.message.startsWith("Objet : le dommage"));
assert.ok(dommage.actions.some((item) => item.includes("assureur")));
const vide = run({ prix: "" });
assert.equal(vide.incomplet, true);
assert.ok(vide.verdict.startsWith("Indiquez le prix"));
const propre = run({
  engagement: "moyens",
  prestation: "conseil",
  alea: "fort",
  donnees: "verifiees",
  maitrise: "totale",
  securite: "non",
  clauseQualif: "moyens",
  clauseLimite: "plafond",
  essentielle: "oui",
  preuve: "completes",
  incident: "aucun",
  plafondPct: "100",
});
assert.equal(propre.nbBad, 0);
assert.equal(propre.nbWarn, 0);
assert.equal(propre.etat, "ok");
assert.ok(propre.verdict.startsWith("Le dossier est cohérent"));
const pire = run({
  engagement: "rien",
  clauseQualif: "aucune",
  donnees: "brutes",
  securite: "oui",
  preuve: "aucune",
  clauseLimite: "exclusion",
  essentielle: "oui",
  incident: "dommage",
  prejudice: "60000",
});
assert.ok(pire.nbBad >= 3);
assert.equal(pire.etat, "bad");
assert.match(pire.verdict, /points? bloquants?/);

const selectKeys = Object.keys(LABEL_SETS);
const sizes = selectKeys.map((key) => Object.keys(LABEL_SETS[key as keyof typeof LABEL_SETS]));
const total = sizes.reduce((acc, values) => acc * values.length, 1);
const amounts = [
  { prix: "38500", prejudice: "9200", plafondPct: "20" },
  { prix: "1000", prejudice: "0", plafondPct: "5" },
  { prix: "999,99", prejudice: "5000", plafondPct: "100" },
  { prix: "", prejudice: "100", plafondPct: "0" },
];
const BADVAL = /undefined|NaN|Infinity|null|\[object/;
let combos = 0;
for (let i = 0; i < total; i += 1) {
  let rest = i;
  const overrides: Record<string, string> = {};
  for (let j = 0; j < selectKeys.length; j += 1) {
    const values = sizes[j] ?? [];
    const key = selectKeys[j] ?? "";
    overrides[key] = values[rest % values.length] ?? "";
    rest = Math.floor(rest / values.length);
  }
  const amount = amounts[i % amounts.length] ?? amounts[0];
  const res = computeObligation({ ...DEFAULTS, ...overrides, ...amount }) as unknown as Resultat;
  combos += 1;
  assert.equal(res.controles.length, 10);
  assert.equal(res.nbOk + res.nbWarn + res.nbBad + res.nbInfo, 10);
  assert.equal(res.etat, res.nbBad > 0 ? "bad" : res.nbWarn > 0 ? "warn" : "ok");
  assert.equal(res.qualif, res.score >= 3 ? "resultat" : res.score <= -3 ? "moyens" : "grise");
  assert.ok(res.expoAvec >= 0 && res.expoSans >= 0 && res.expoAvec <= res.expoSans + 0.001);
  assert.ok(res.expoProbable === res.expoAvec || res.expoProbable === res.expoSans);
  if (overrides.incident === "aucun") assert.equal(res.expoSans, 0);
  assert.ok(res.actions.length >= 2);
  assert.ok(res.clause.startsWith("Nature de l'engagement."));
  assert.ok(res.clause.includes("faute lourde ou dolosive"));
  assert.ok(res.message.startsWith("Objet : "));
  assert.ok(res.recap.includes("pas un conseil juridique"));
  const all = res.controles.map((item) => item.texte).join(" ") + res.actions.join(" ") + res.clause + res.message + res.recap + res.verdict + res.preuveCharge;
  assert.equal(FORBIDDEN.test(all), false);
  assert.equal(BADVAL.test(all), false);
  for (let k = 0; k < 10; k += 1) {
    const row = res.controles[k];
    assert.equal(row?.id, POINTS[k]?.id);
    assert.equal(row?.point, POINTS[k]?.label);
    assert.ok(STATUT_LABELS[row?.statut as keyof typeof STATUT_LABELS]);
    assert.ok((row?.texte.length ?? 0) > 20);
  }
}
assert.equal(combos, 183708);
assert.equal(combos, total);
