import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_GTI_GTR_PENALITES_MAINTENANCE,
  BLOG_TOOL_NOTATION_OFFRE_MARCHE_PUBLIC,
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
  METHODES,
  NUM_BOUNDS,
  NUM_IDS,
  POINTS,
  SLUG,
  STATUT_LABELS,
  clampNum,
  computeNotation,
  dec,
  fmtEur,
  fmtEur0,
  fmtNum,
  fmtPct,
  fmtPts,
  fmtQte,
  normalize,
  notesPrix,
  parseDay,
  pluriel,
  rangTexte,
  round2,
} from "./simulateur-notation-offre-marche-public";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "repondre-marche-public-procedure-adaptee-criteres-notation-prix-memoire-technique-b2b";
const BLOG_PATH = "/blog/repondre-marche-public-procedure-adaptee-criteres-notation-prix-memoire-technique-b2b";
const TOOL_PATH = "/outils/simulateur-notation-offre-marche-public";
const PRIOR_TOOL = "/outils/calculateur-gti-gtr-penalites-maintenance";
const DAY = "2026-12-09";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Simulateur de notation d'une offre de marché public : prix, valeur technique et critère environnemental";
const TOOL_TEXT =
  "Une consultation note le prix, la valeur technique et l'environnement : rang, prix seuil, valeur d'un point, quatre méthodes, plan du mémoire et courriel de motifs de rejet.";
const HUB_116 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_115 = "Cent quinze outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; label: string; statut: string; texte: string };
type Offre = {
  id: string;
  nom: string;
  prix: number;
  tech: number;
  env: number;
  notePrix: number;
  total: number;
  rang: number;
};
type Resultat = {
  controles: Controle[];
  nBad: number;
  nWarn: number;
  niveau: string;
  verdict: string;
  verdictClass: string;
  valide: boolean;
  rows: Offre[];
  nous: Offre | null;
  meilleurConc: Offre | null;
  ecart: number | null;
  rangs: Record<string, number | null>;
  seuil: { etat: string; prix: number | null };
  point: number | null;
  alertes: { id: string; nom: string; ecart: number; moyenne: number }[];
  alNous: { id: string; nom: string; ecart: number } | null;
  coutReponse: number;
  coutGagne: number | null;
  valeurMarche: number;
  partCout: number | null;
  actions: string[];
  plan: string;
  message: string;
  recap: string;
  x: { poidsPrix: number; prixNous: number; methode: string; procedure: string };
};

const run = (overrides: Record<string, string> = {}) =>
  computeNotation({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const r2 = (n: number) => Math.round(n * 100 + (n >= 0 ? 1e-9 : -1e-9)) / 100;
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}

assert.equal(SLUG, "simulateur-notation-offre-marche-public");
assert.equal(BLOG_TOOL_NOTATION_OFFRE_MARCHE_PUBLIC, TOOL_PATH);
assert.equal(BLOG_TOOL_GTI_GTR_PENALITES_MAINTENANCE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[27]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["funnel", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 47);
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
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf("/outils/calculateur-gti-gtr-penalites-maintenance"));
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
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/calculateur-gti-gtr-penalites-maintenance"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("simulateur-notation-offre-marche-public"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("simulateur de notation d'une offre de marché public"));
{
  const start = outilsHub.indexOf('href: "/outils/simulateur-notation-offre-marche-public"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-gti-gtr-penalites-maintenance"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_116);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(115), HUB_115);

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
  "MAPA",
  "R2152-7",
  "L2152-5",
  "R2181-2",
  "21 août 2026",
  "Belleville-sur-Loire",
  "373362",
  "366606",
  "76,69",
  "52 622",
  "1 390",
  "hypothèses d'exemple",
  "/outils/simulateur-notation-offre-marche-public",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("repondre-marche-public") || name.includes("procedure-adaptee-criteres")).length, 1);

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
  for (const needle of ["mapa", "notation_offre", "marche_public_consultation", "memoire_technique"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/simulateur-notation-offre-marche-public.ts",
  "src/components/marketing/simulateur-notation-offre-marche-public-simulator.tsx",
  "src/app/(marketing)/outils/simulateur-notation-offre-marche-public/page.tsx",
  "src/lib/marketing/seo-pm-20261209.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_116, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "", "blog title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.description ?? "", "blog description");
for (const item of BLOG_FAQ[BLOG_SLUG] ?? []) {
  assertNoDashes(item.q, item.q);
  assertNoDashes(item.a, item.q);
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/simulateur-notation-offre-marche-public/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/simulateur-notation-offre-marche-public-simulator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Une consultation en procédure adaptée note votre offre"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 23);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 3);
assert.equal((componentSrc.match(/<DateField/g) ?? []).length, 1);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const href of [
  BLOG_PATH,
  "/blog/devis-acheteur-public-marche-sans-publicite-b2b",
  "/blog/prix-vente-coefficient-debourse-sec-devis-b2b",
  "/blog/analyser-devis-perdus-motifs-perte-b2b",
  "/outils/calculateur-interets-moratoires-marche-public",
  "/secteurs/funnel-devis-nettoyage-proprete-entreprise",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Textes lus le 9 décembre 2026"));
assert.ok(componentSrc.includes("Depuis le 21 août 2026, au moins un critère environnemental est exigé."));
for (const label of [
  "La consultation",
  "Date de lancement de la consultation",
  "Procédure",
  "La pondération (en points)",
  "Prix",
  "Valeur technique",
  "Environnement",
  "Méthode de notation du prix",
  "La méthode est-elle publiée ?",
  "Votre offre",
  "Prix noté (€ HT)",
  "Note technique estimée",
  "Note environnement estimée",
  "Les offres concurrentes (hypothèses)",
  "Prix à 0 : offre absente. Notes sur le même barème que la pondération.",
  "Concurrent 1, prix (€ HT)",
  "Concurrent 4, environnement",
  "Offre basse et coût de la réponse",
  "Seuil d'alerte personnel : écart sous la moyenne des autres offres (%)",
  "Ce n'est pas un seuil légal : un écart de prix ne suffit pas à rendre une offre anormalement basse. 0 désactive l'alerte.",
  "Durée du marché (années)",
  "Heures passées sur la réponse",
  "Coût horaire interne (€)",
  "Taux de réussite sur ce type de consultation (%)",
  "Le résultat",
  "Votre note de prix",
  "Votre note totale",
  "Votre rang",
  "Écart avec la meilleure offre concurrente",
  "Prix au-dessus duquel vous perdez la première place (HT)",
  "Valeur d'un point de note de prix (HT)",
  "Votre rang selon la méthode",
  "Offres sous votre seuil d'alerte",
  "Coût de la réponse",
  "Coût des réponses par marché gagné",
  "Le classement simulé",
  "Le contrôle point par point",
  "Le plan du mémoire technique",
  "Ce qu'il faut faire",
  "Le courriel pour demander les motifs d'un rejet",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 27);
assert.equal(POINTS.length, 8);
assert.equal(Object.keys(LABEL_SETS).length, 3);
assert.deepEqual([...METHODES], ["classique", "lineaire", "moyenne", "moyenne2"]);
assert.equal(NUM_IDS.length, 23);
assert.deepEqual(NUM_BOUNDS.poidsPrix, [0, 100, 50]);
assert.deepEqual(NUM_BOUNDS.prixNous, [0, 100000000, 52400]);
assert.deepEqual(NUM_BOUNDS.seuilAlerte, [0, 90, 20]);
assert.equal(fmtNum(1234567.891), "1 234 567,89");
assert.equal(fmtEur(1200), "1 200,00 €");
assert.equal(fmtEur0(52622), "52 622 €");
assert.equal(fmtEur0(1390.26), "1 390 €");
assert.equal(fmtPct(3.0534), "3,05 %");
assert.equal(fmtPts(76.6908), "76,69");
assert.equal(fmtQte(0.5), "0,5");
assert.equal(dec(-0.001, 2), "0,00");
assert.equal(pluriel(1, "point"), "1 point");
assert.equal(pluriel(0.16, "point"), "0,16 point");
assert.equal(pluriel(10, "point"), "10 points");
assert.equal(rangTexte(1), "1er");
assert.equal(rangTexte(3), "3e");
assert.equal(round2(1.005), 1.01);
assert.equal(clampNum("12,5", "poidsPrix"), 12.5);
assert.equal(clampNum("", "poidsPrix"), 0);
assert.equal(clampNum("abc", "prix1"), 0);
assert.equal(clampNum("-5", "prix1"), 0);
assert.equal(clampNum("500", "poidsPrix"), 100);
assert.equal(parseDay("2027-01-11"), "2027-01-11");
assert.equal(parseDay("2027-02-30"), null);
assert.equal(parseDay(""), null);

const dajP = [80000, 120000, 150000, 250000, 400000];
assert.deepEqual(
  notesPrix(dajP, "classique", 10).map((n: number) => Math.round(n)),
  [10, 7, 5, 3, 2],
);
assert.deepEqual(
  notesPrix(dajP, "lineaire", 10).map((n: number) => Math.round(n)),
  [10, 9, 8, 5, 0],
);

const d = run({});
assert.deepEqual(
  d.rows.map((row) => [row.nom, r2(row.notePrix), r2(row.total), row.rang]),
  [
    ["Votre offre", 37.69, 76.69, 1],
    ["Concurrent 1", 42.2, 73.2, 4],
    ["Concurrent 2", 33.53, 76.53, 2],
    ["Concurrent 3", 50, 74, 3],
  ],
);
assert.equal(r2(d.ecart ?? 0), 0.16);
assert.equal(d.meilleurConc?.nom, "Concurrent 2");
assert.deepEqual(d.rangs, { classique: 1, lineaire: 3, moyenne: 2, moyenne2: 2 });
assert.deepEqual(d.seuil, { etat: "seuil", prix: 52622 });
assert.equal(Math.round(d.point ?? 0), 1390);
assert.equal(d.alertes.length, 1);
assert.equal(d.alertes[0]?.nom, "Concurrent 3");
assert.equal(r2(d.alertes[0]?.ecart ?? 0), 25.05);
assert.equal(d.coutReponse, 1200);
assert.equal(d.coutGagne, 4800);
assert.equal(d.valeurMarche, 157200);
assert.equal(r2(d.partCout ?? 0), 3.05);
assert.deepEqual(
  d.controles.map((item) => item.statut),
  ["ok", "ok", "ok", "ok", "ok", "warn", "info", "ok"],
);
assert.equal(d.nBad, 0);
assert.equal(d.nWarn, 1);
assert.equal(d.niveau, "À surveiller");
assert.equal(d.verdict, "Votre offre est au 1er rang sur 4 avec ces hypothèses : 1 point à revoir.");
assert.equal(d.verdictClass, "warn");
assert.equal(d.actions.length, 6);
assert.ok(d.actions.some((item) => item.includes("52 622 € HT")));
assert.ok(d.recap.includes("Prix seuil : 52 622 € HT · valeur d'un point : 1 390 € HT"));
assert.ok(d.recap.includes("Rangs selon la méthode : classique 1er, linéaire 3e, moyenne 2e, moyenne au carré 2e"));
assert.ok(d.message.includes("R2181-2"));
assert.ok(d.plan.includes("40 points") && d.plan.includes("10 points") && d.plan.includes("50 points"));
for (const text of [d.verdict, d.plan, d.message, d.recap, ...d.actions, ...d.controles.map((item) => item.texte)]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

const lineaire = run({ methode: "lineaire" });
assert.deepEqual(
  lineaire.rows.map((row) => [r2(row.notePrix), r2(row.total), row.rang]),
  [
    [16.75, 55.75, 3],
    [31.19, 62.19, 2],
    [0, 43, 4],
    [50, 74, 1],
  ],
);
assert.equal(Math.round(lineaire.point ?? 0), 388);

const moyenne = run({ methode: "moyenne" });
assert.equal(r2(moyenne.rows[2]?.total ?? 0), 65.81);
assert.equal(moyenne.rows[2]?.rang, 1);

const moyenne2 = run({ methode: "moyenne2" });
assert.equal(r2(moyenne2.rows[2]?.total ?? 0), 63.65);
assert.equal(r2(moyenne2.rows[0]?.total ?? 0), 62.53);

const sansD = run({ prix3: "0" });
assert.deepEqual(
  sansD.rows.map((row) => r2(row.total)),
  [83.66, 81, 82.73],
);

const baisse = run({ prixNous: "49780" });
assert.equal(r2(baisse.rows[0]?.notePrix ?? 0), 39.67);
assert.equal(r2(baisse.rows[0]?.total ?? 0), 78.67);

const aucun = run({ prix1: "0", prix2: "0", prix3: "0" });
assert.equal(aucun.rows.length, 1);
assert.equal(aucun.meilleurConc, null);
assert.equal(C(aucun, "rang").statut, "info");
assert.equal(aucun.verdictClass, "neutral");

const prixZero = run({ prixNous: "0" });
assert.equal(prixZero.valide, false);
assert.equal(C(prixZero, "notes").statut, "bad");
assert.equal(prixZero.verdictClass, "bad");

const sansEnv = run({ poidsEnv: "0", poidsTech: "50", envNous: "0", env1: "0", env2: "0", env3: "0" });
assert.equal(C(sansEnv, "environnement").statut, "bad");

const avantEnv = run({
  poidsEnv: "0",
  poidsTech: "50",
  envNous: "0",
  env1: "0",
  env2: "0",
  env3: "0",
  dateConsultation: "2026-08-20",
});
assert.equal(C(avantEnv, "environnement").statut, "info");

const dateVide = run({ dateConsultation: "" });
assert.equal(C(dateVide, "environnement").statut, "warn");

const prixZeroPoids = run({ poidsPrix: "0" });
assert.equal(C(prixZeroPoids, "ponderation").statut, "bad");
assert.equal(prixZeroPoids.point, null);

const ponderation110 = run({ poidsPrix: "60" });
assert.equal(C(ponderation110, "ponderation").statut, "warn");
assert.ok(C(ponderation110, "ponderation").texte.includes("110 points"));

const formalisee = run({ procedure: "formalisee" });
assert.ok(C(formalisee, "ponderation").texte.includes("R2152-12"));
assert.ok(formalisee.message.includes("R2181-4") && formalisee.message.includes("R2181-3"));

const methodeCachee = run({ methodePubliee: "non" });
assert.equal(C(methodeCachee, "methode").statut, "warn");

const horsBareme = run({ techNous: "45" });
assert.equal(C(horsBareme, "notes").statut, "bad");

const rang2 = run({ prixNous: "60000" });
assert.ok((rang2.nous?.rang ?? 0) > 1);
assert.equal(C(rang2, "rang").statut, "warn");

const offreBasse = run({ prixNous: "30000" });
assert.equal(offreBasse.alNous !== null, true);
assert.equal(C(offreBasse, "offreBasse").statut, "warn");

const alerteOff = run({ seuilAlerte: "0" });
assert.equal(alerteOff.alertes.length, 0);
assert.ok(C(alerteOff, "offreBasse").texte.includes("désactivée"));

const tauxZero = run({ tauxReussite: "0" });
assert.equal(tauxZero.coutGagne, null);
assert.equal(C(tauxZero, "cout").statut, "warn");

const dureeZero = run({ dureeAns: "0" });
assert.equal(dureeZero.partCout, null);
assert.equal(C(dureeZero, "cout").statut, "info");

const jamais = run({ techNous: "0", envNous: "0", tech1: "40", env1: "10" });
assert.equal(jamais.seuil.etat, "jamais");

const toujours = run({
  techNous: "40",
  envNous: "10",
  tech1: "0",
  env1: "0",
  tech2: "0",
  env2: "0",
  tech3: "0",
  env3: "0",
});
assert.equal(toujours.seuil.etat, "toujours");

const egalite = run({ prix1: "52400", tech1: "32", env1: "7", prix2: "0", prix3: "0" });
assert.equal(egalite.rows[0]?.rang, 1);
assert.equal(egalite.rows[1]?.rang, 1);

const junk = run({ poidsPrix: "abc", prixNous: "1e12" });
assert.equal(junk.x.poidsPrix, 0);
assert.equal(junk.x.prixNous, 100000000);

const emptyNorm = normalize({}) as { methode: string; procedure: string; poidsPrix: number };
assert.equal(emptyNorm.methode, "classique");
assert.equal(emptyNorm.procedure, "adaptee");
assert.equal(emptyNorm.poidsPrix, 0);
