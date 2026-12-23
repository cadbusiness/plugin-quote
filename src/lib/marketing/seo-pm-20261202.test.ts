import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_DEVIS_DEVISE,
  BLOG_TOOL_LCR_LETTRE_CHANGE,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import {
  CODES,
  DEFAULTS,
  LABEL_SETS,
  PARITE_XOF,
  PMT_LABELS,
  POINTS,
  SLUG,
  STATUT_LABELS,
  computeDevise,
  dec,
  fmtEur,
  fmtNum,
  fmtPct,
  fmtTaux,
  normalize,
  pluriel,
  round2,
} from "./verificateur-devis-devise-etrangere";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "devis-devise-etrangere-clause-change-paiement-b2b";
const BLOG_PATH = "/blog/devis-devise-etrangere-clause-change-paiement-b2b";
const TOOL_PATH = "/outils/verificateur-devis-devise-etrangere";
const PRIOR_TOOL = "/outils/verificateur-lcr-lettre-de-change";
const DAY = "2026-12-02";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur devis en devise étrangère";
const TOOL_TEXT =
  "Un prix en dollars ou en francs suisses : paiement en devise permis ou non, marge si le cours bouge, cours de rupture, dix points, clause et courrier.";
const HUB_108 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_107 = "Cent sept outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; point: string; statut: string; texte: string };
type Scenario = { R: number; cd: number; marge: number; t: number };
type Resultat = {
  x: {
    devise: string;
    client: string;
    usage: string;
    mode: string;
    clause: string;
    couverture: string;
    tauxSource: string;
    tva: string;
    code: string;
    M: number;
    Ce: number;
    Cd: number;
    T: number;
    V: number;
    S: number;
    A: number;
    H: number;
    J: number;
  };
  incomplet: boolean;
  pmt: string;
  pmtLabel: string;
  R0: number;
  CD0: number;
  marge0: number;
  pct0: number;
  bas: Scenario | null;
  haut: Scenario | null;
  worst: number;
  impact: number;
  R0Label: string;
  marge0Label: string;
  worstLabel: string;
  impactLabel: string;
  be: { type: string; t: number; move: number; perte?: number; gain?: number };
  beLabel: string;
  controles: Controle[];
  nbOk: number;
  nbWarn: number;
  nbBad: number;
  nbInfo: number;
  etat: string;
  verdict: string;
  xofTexte: string;
  tvaTexte: string;
  clause: string;
  message: string;
  actions: string[];
  recap: string;
};

const run = (overrides: Record<string, string> = {}) =>
  computeDevise({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const S = (result: Resultat) => result.controles.map((item) => item.statut).join(",");
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}
const near = (a: number, b: number, eps = 0.011) => Math.abs(a - b) <= eps;
const DASH = /[\u2013\u2014\u2212]/;

assert.equal(SLUG, "verificateur-devis-devise-etrangere");
assert.equal(BLOG_TOOL_DEVIS_DEVISE, TOOL_PATH);
assert.equal(BLOG_TOOL_LCR_LETTRE_CHANGE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[37]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisListe);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 45);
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
assert.ok(outilsHub.includes("verificateur-devis-devise-etrangere"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur devis en devise étrangère"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-devis-devise-etrangere"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-lcr-lettre-de-change"'));
  assert.match(outilsHub.slice(start, start + 600), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_108);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(107), HUB_107);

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
    "1343-3",
    "L. 112-2",
    "L. 622-25",
    "1 bis",
    "BOI-TVA-DECLA-30-20-20-10",
    "88-20.232",
    "05-21.767",
    "655,957",
    "184 000",
    "200 000",
    "23 636,36",
    "32 285,97",
    "34 324,80",
    "1,1347",
    "hypothèses d'exemple",
    "non contractuel",
    "Gagné",
    "Compléter la demande",
    "Prix convertis",
    "/outils/verificateur-devis-devise-etrangere",
    "/fonctionnalites/espace-prospect",
  ]) {
    assert.ok(norm.includes(needle), `blog missing ${needle}`);
  }
  assert.doesNotMatch(blogBody, /\/blog\/espace-prospect-devis-en-ligne/);
  const html = articleHtml(blogBody);
  assert.ok((html.match(/<table/g) ?? []).length >= 2, "markdown tables");
  assert.ok((blogBody.match(/^\d+\. /gm) ?? []).length >= 4, "numbered lists");
  assert.ok((html.match(/<blockquote/g) ?? []).length >= 1, "citations");
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, "bullet lists");
}

const fx = readFileSync(join(process.cwd(), "src/lib/catalog/fx.ts"), "utf8");
for (const code of ["EUR", "USD", "GBP", "CHF", "CAD", "MAD", "XOF", "655.957"]) {
  assert.ok(fx.includes(code), code);
}
const currencyFields = readFileSync(join(process.cwd(), "src/components/catalog/currency-fields.tsx"), "utf8");
for (const label of ["Prix convertis", "taux BCE", "Prix min", "Prix max", "Devise"]) {
  assert.ok(currencyFields.includes(label), label);
}
const priceRange = readFileSync(join(process.cwd(), "src/lib/quotes/price-range.ts"), "utf8");
assert.ok(priceRange.includes("export function resolveDisplayCurrency"));
assert.ok(readFileSync(join(process.cwd(), "src/lib/stats/dashboard.ts"), "utf8").includes("formatKpiEur"));
const builder = readFileSync(join(process.cwd(), "src/lib/funnels/builder.ts"), "utf8");
for (const label of ["Texte", "Liste", "Mesure", "Choix multiple", "Fichier"]) {
  assert.ok(builder.includes(label), label);
}
assert.equal(builder.includes('type: "date"'), false);
assert.equal(builder.includes('"date"'), false);
const seed = readFileSync(join(process.cwd(), "src/lib/crm/seed.ts"), "utf8");
assert.ok(seed.includes("Gagné"));
assert.ok(seed.includes("Perdu"));
assert.ok(seed.includes("En attente"));
assert.ok(readFileSync(join(process.cwd(), "src/lib/pdf/quote-pdf.tsx"), "utf8").includes("Document indicatif, non contractuel"));
assert.ok(readFileSync(join(process.cwd(), "src/app/(public)/suivi/[token]/prospect-space.tsx"), "utf8").includes("Compléter la demande"));

const added = [
  "src/lib/marketing/verificateur-devis-devise-etrangere.ts",
  "src/components/marketing/verificateur-devis-devise-etrangere-calculator.tsx",
  "src/app/(marketing)/outils/verificateur-devis-devise-etrangere/page.tsx",
  "src/lib/marketing/seo-pm-20261202.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-devis-devise-etrangere/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-devis-devise-etrangere-calculator.tsx"),
  "utf8",
);
const logicSrc = readFileSync(join(process.cwd(), "src/lib/marketing/verificateur-devis-devise-etrangere.ts"), "utf8");
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Un client vous demande un prix en dollars, en francs suisses ou en livres."));
assert.ok(pageSrc.includes("pas un conseil juridique ni financier"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes('type="date"'), false);
assert.equal(componentSrc.includes('type="date"'), false);
assert.equal(/\b20\d\d-\d\d-\d\d\b/.test(logicSrc), false);
for (const href of [
  BLOG_PATH,
  "/blog/tva-client-etranger-ue-export-devis-b2b",
  "/blog/revision-prix-indexation-devis-b2b",
  "/outils/verificateur-tva-client-etranger-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs")) {
    assert.ok(paths.includes(href), href);
  }
}
assert.ok(componentSrc.includes("lus sur Légifrance le 2 décembre 2026"));
assert.ok(componentSrc.includes("88-20.232"));
assert.ok(componentSrc.includes("05-21.767"));
assert.ok(componentSrc.includes("Le cours de la BCE."));
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const label of [
  "La devise et le client",
  "Devise demandée",
  "Client et opération",
  "Usage de cette devise dans votre métier",
  "Prix et paiement",
  "TVA sur la facture",
  "Cours écrit dans le devis",
  "Le contrat et la couverture",
  "Clause de change",
  "Couverture",
  "Les montants",
  "Montant du devis, dans la monnaie du prix (HT)",
  "Cours du devis : 1 euro = combien d'unités de devise",
  "Vos coûts payés en euros (HT)",
  "Vos coûts payés dans la devise (montant en devise)",
  "Variation du cours testée, dans les deux sens (%)",
  "Seuil de la clause de partage (%)",
  "Acompte payé à la commande (% du prix)",
  "Part couverte par la couverture (%)",
  "Jours entre le devis et le dernier paiement",
  "Le résultat",
  "Paiement en devise",
  "Prix en euros au cours du devis",
  "Marge au cours du devis",
  "Marge dans le scénario défavorable",
  "Effet du change sur la marge",
  "Cours de rupture, sans clause ni couverture",
  "Points bloquants / à revoir",
  "Le contrôle point par point",
  "La clause à écrire dans vos devis",
  "Ce qu'il faut faire",
  "Le courrier",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}
for (const hint of [
  "Le franc CFA a une parité fixe avec l'euro : l'outil retient 655,957.",
  "Flux international : livraison à l'étranger, ou achats faits à l'étranger pour ce contrat.",
  "Compte seulement pour une opération entre professionnels réalisée en France.",
  "Export hors de l'Union ou client professionnel établi dans un autre État membre, par exemple.",
  "En devise si le prix est en devise, en euros sinon.",
  "Sens de cotation de la BCE : 1 euro = 1,0856 dollar le 2 décembre 2026.",
  "Achats ou sous-traitance réglés dans la même devise : ils compensent une partie du risque.",
  "Utilisé seulement si la clause de partage est choisie.",
]) {
  assert.ok(componentSrc.includes(hint), hint);
}

assert.equal(Object.keys(DEFAULTS).length, 17);
assert.equal(POINTS.length, 10);
assert.deepEqual(POINTS.map((point) => point.id), ["paiement", "indexation", "taux", "clause", "couverture", "marge", "delai", "acompte", "tva", "procedure"]);
assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.deepEqual(Object.keys(PMT_LABELS), ["permis", "justifier", "interdit", "euros"]);
assert.equal(PARITE_XOF, 655.957);
assert.deepEqual(Object.keys(LABEL_SETS), ["devise", "client", "usage", "mode", "clause", "couverture", "tauxSource", "tva"]);
assert.deepEqual(Object.keys(CODES), Object.keys(LABEL_SETS.devise));
assert.deepEqual(
  Object.keys(DEFAULTS).filter((key) => !Object.prototype.hasOwnProperty.call(LABEL_SETS, key)),
  ["montant", "coutsEur", "coutsDev", "taux", "variation", "seuil", "acompte", "couvert", "delai"],
);

assert.equal(dec("1 234,5"), 1234.5);
assert.equal(dec("0,92"), 0.92);
assert.equal(Number.isNaN(dec("abc")), true);
assert.equal(Number.isNaN(dec("")), true);
assert.equal(Number.isNaN(dec(null)), true);
assert.equal(fmtNum(200000), "200 000");
assert.equal(fmtNum(-11363.64), "-11 363,64");
assert.equal(fmtNum(0.005), "0,01");
assert.equal(fmtTaux(0.92), "0,92");
assert.equal(fmtTaux(1.0856), "1,0856");
assert.equal(fmtTaux(655.957), "655,957");
assert.equal(fmtTaux(1.13466667), "1,1347");
assert.equal(fmtTaux(2), "2");
assert.equal(fmtTaux(1234.5), "1 234,5");
assert.equal(fmtEur(35000), "35 000 € HT");
assert.equal(fmtPct(17.5), "17,50 %");
const plural = pluriel as (n: number, s: string, p?: string) => string;
assert.equal(plural(1, "point"), "1 point");
assert.equal(plural(3, "point"), "3 points");
const nz = normalize({ devise: "zzz", montant: "-5", variation: "250", delai: "12.9", taux: "x" }) as Resultat["x"] & Record<string, string>;
assert.equal(nz.devise, "chf");
assert.equal(nz.M, 0);
assert.equal(nz.V, 90);
assert.equal(nz.J, 12);
assert.equal(nz.T, 0);
const nx = normalize({ devise: "xof", taux: "600", variation: "20" }) as Resultat["x"];
assert.equal(nx.T, 655.957);
assert.equal(nx.V, 0);

const d = computeDevise({}) as unknown as Resultat;
assert.equal(d.pmt, "permis");
assert.equal(d.pmtLabel, "Permis");
assert.equal(d.R0, 200000);
assert.equal(d.CD0, 15000);
assert.equal(d.marge0, 35000);
assert.equal(d.pct0, 17.5);
assert.equal(d.bas?.R, 187272.73);
assert.equal(d.bas?.cd, 13636.36);
assert.equal(d.bas?.marge, 23636.36);
assert.equal(d.haut?.R, 215555.56);
assert.equal(d.haut?.cd, 16666.67);
assert.equal(d.haut?.marge, 48888.89);
assert.equal(d.worst, 23636.36);
assert.equal(d.impact, -11363.64);
assert.equal(d.R0Label, "200 000 € HT");
assert.equal(d.marge0Label, "35 000 € HT (17,50 % du prix)");
assert.equal(d.worstLabel, "23 636,36 € HT (cours à 1 € = 1,012 CHF)");
assert.equal(d.impactLabel, "-11 363,64 € HT");
assert.equal(d.be.type, "hausse");
assert.equal(near(d.be.t, 170200 / 150000, 1e-9), true);
assert.equal(d.be.move, 23.33);
assert.equal(d.be.perte, 18.92);
assert.equal(d.beLabel, "1 € = 1,1347 CHF, soit un cours en hausse de 23,33 % (la devise perd 18,92 % de sa valeur en euros)");
assert.equal(S(d), "ok,info,info,warn,warn,ok,warn,ok,info,info");
assert.equal(d.nbBad, 0);
assert.equal(d.nbWarn, 3);
assert.equal(d.nbOk, 3);
assert.equal(d.nbInfo, 4);
assert.equal(d.verdict, "Défendable, avec 3 points à revoir.");
assert.equal(d.etat, "warn");
assert.ok(d.clause.startsWith("Monnaie. Le prix est stipulé et payable en CHF."));
assert.ok(d.clause.includes("Un acompte de 30 % du prix est payable à la commande"));
assert.ok(d.message.startsWith("Objet : devise et cours de change de notre devis"));
assert.ok(d.message.includes("Il est chiffré au cours de 1 euro = 0,92 CHF."));
assert.ok(d.recap.includes("Prix en euros au cours du devis : 200 000 € HT ; marge : 35 000 € HT (17,50 %)."));
assert.ok(d.recap.includes("Marge dans le scénario défavorable : 23 636,36 € HT ; effet du change : -11 363,64 € HT."));
assert.ok(d.recap.includes("Points : 0 bloquant(s), 3 à revoir."));
assert.ok(d.actions.includes("Effet du change dans le scénario défavorable : -11 363,64 € HT sur la marge."));
assert.equal(d.xofTexte, "");

assert.equal(near(184000 / 0.92, 200000, 1e-6), true);
assert.equal(near(13800 / 0.92, 15000, 1e-6), true);
assert.equal(near(0.92 * 1.1, 1.012, 1e-12) && near(0.92 * 0.9, 0.828, 1e-12), true);
assert.equal(near(184000 * 0.3 / 0.92 + 184000 * 0.7 / 1.012 - 150000 - 13800 / 1.012, 23636.36, 0.01), true);
assert.equal(near(184000 * 0.3 / 0.92 + 184000 * 0.7 / 0.828 - 150000 - 13800 / 0.828, 48888.89, 0.01), true);
assert.equal(near(184000 / 1.012 - 150000 - 13800 / 1.012, 18181.82, 0.01), true);

const after = run({ clause: "tunnel", couverture: "terme", couvert: "50", tauxSource: "bce" });
assert.equal(after.bas?.R, 197961.17);
assert.equal(after.bas?.marge, 34324.8);
assert.equal(after.haut?.R, 202164.95);
assert.equal(after.haut?.marge, 35498.28);
assert.equal(after.worst, 34324.8);
assert.equal(after.impact, -675.2);
assert.equal(S(after), "ok,info,ok,ok,ok,ok,info,ok,info,info");
assert.equal(after.verdict, "Le change est encadré : monnaie de paiement permise, cours écrit, risque partagé ou couvert.");
assert.equal(near(130000 + 64400 / (0.92 * 1.03) - 150000 - 13800 / 1.012, 34324.8, 0.01), true);
const tun = run({ clause: "tunnel", tauxSource: "bce" });
assert.equal(tun.worst, 32285.97);
assert.equal(tun.impact, -2714.03);
assert.equal(near(60000 + 128800 / (0.92 * 1.03) - 150000 - 13800 / 1.012, 32285.97, 0.01), true);
const sansAc = run({ acompte: "0" });
assert.equal(sansAc.worst, 18181.82);
assert.equal(sansAc.impact, -16818.18);
assert.equal(C(sansAc, "acompte").statut, "warn");

const interdit = run({ client: "france", usage: "non" });
assert.equal(interdit.pmt, "interdit");
assert.equal(interdit.pmtLabel, "Non permis en l'état");
assert.equal(C(interdit, "paiement").statut, "bad");
assert.ok(interdit.message.startsWith("Objet : monnaie de paiement de notre devis"));
assert.ok(interdit.clause.startsWith("[Devis à repasser en euros : opération interne, paiement en euros.]"));
assert.ok(interdit.clause.includes("Le prix est stipulé et payable en euros."));
assert.equal(run({ client: "france", usage: "oui" }).pmt, "permis");
assert.equal(run({ client: "france", usage: "inconnu" }).pmt, "justifier");
assert.equal(run({ client: "flux", usage: "non" }).pmt, "justifier");
assert.equal(C(run({ client: "flux" }), "paiement").statut, "warn");
assert.equal(run({ mode: "contrevaleur", client: "france", usage: "non" }).pmt, "euros");
assert.equal(C(run({ mode: "contrevaleur" }), "taux").statut, "bad");
assert.equal(C(run({ mode: "contrevaleur", tauxSource: "banque" }), "taux").statut, "warn");
assert.equal(C(run({ mode: "contrevaleur", tauxSource: "bce" }), "taux").statut, "ok");
const fixe = run({ mode: "contrevaleur", clause: "fixe", tauxSource: "bce" });
assert.equal(fixe.bas?.R, 200000);
assert.equal(fixe.haut?.R, 200000);
assert.equal(C(fixe, "clause").statut, "ok");
assert.ok(fixe.clause.includes("au cours fixe de 1 euro = 0,92 CHF"));
assert.equal(C(run({ clause: "fixe" }), "clause").statut, "warn");
assert.equal(C(run({ mode: "contrevaleur", client: "france", usage: "non" }), "indexation").statut, "ok");
assert.equal(C(run({ mode: "contrevaleur", client: "france", coutsDev: "0" }), "indexation").statut, "warn");
assert.equal(C(run({ mode: "contrevaleur", client: "etranger" }), "indexation").statut, "info");
assert.equal(C(run({ couverture: "assurance", couvert: "100" }), "couverture").statut, "ok");
assert.equal(C(run({ couverture: "assurance", couvert: "100", devise: "autre" }), "couverture").statut, "warn");
assert.equal(C(run({ couverture: "assurance", couvert: "100", mode: "euros" }), "couverture").statut, "warn");
assert.equal(C(run({ couverture: "assurance", couvert: "100", client: "france" }), "couverture").statut, "warn");
assert.equal(C(run({ couverture: "assurance", couvert: "100", devise: "xof" }), "couverture").statut, "info");
assert.equal(C(run({ couverture: "terme", couvert: "0" }), "couverture").statut, "warn");
const full = run({ couverture: "terme", couvert: "100" });
assert.equal(full.bas?.R, 200000);
assert.equal(full.haut?.R, 200000);
assert.equal(full.worst, 33333.33);
assert.equal(full.impact, -1666.67);
assert.equal(run({ variation: "0" }).impact, 0);
assert.equal(C(run({ variation: "0" }), "clause").statut, "info");
const xof = run({ devise: "xof", taux: "1", montant: "131191400", coutsEur: "150000", coutsDev: "9838695" });
assert.equal(xof.x.T, 655.957);
assert.equal(xof.x.V, 0);
assert.equal(xof.impact, 0);
assert.equal(xof.R0, 200000);
assert.ok(xof.xofTexte.startsWith("Franc CFA : parité fixe de 655,957"));
assert.ok(xof.worstLabel.endsWith("(aucune variation testée)"));
assert.equal(run({ montant: "100000", coutsEur: "150000", coutsDev: "0" }).be.type, "deja");
assert.equal(C(run({ montant: "100000" }), "marge").statut, "bad");
assert.equal(run({ coutsEur: "0" }).be.type, "aucun");
assert.equal(run({ coutsDev: "184000" }).be.type, "toujours");
assert.equal(C(run({ variation: "40" }), "marge").statut, "bad");
assert.equal(C(run({ variation: "20" }), "marge").statut, "warn");
const eu = run({ mode: "euros", montant: "200000" });
assert.equal(eu.R0, 200000);
assert.equal(eu.marge0, 35000);
assert.equal(eu.be.type, "baisse");
assert.equal(near(eu.be.t, 13800 / 50000, 1e-12), true);
assert.equal(eu.beLabel, "1 € = 0,276 CHF, soit un cours en baisse de 70 % (la devise gagne 233,33 % de sa valeur en euros)");
assert.equal(eu.haut?.marge, round2(200000 - 150000 - round2(13800 / 0.828)));
assert.equal(C(eu, "acompte").statut, "info");
assert.equal(run({ mode: "euros", coutsDev: "0" }).be.type, "aucun");
assert.equal(run({ mode: "euros", coutsDev: "0" }).impact, 0);
const eut = run({ mode: "euros", montant: "200000", clause: "tunnel", tauxSource: "bce" });
assert.ok(eut.worst >= eu.worst - 0.01);
assert.ok(eut.clause.includes("le prix est ajusté de l'effet, sur ces achats"));
assert.equal(run({ tva: "france" }).tvaTexte.includes("2025-1247"), true);
assert.ok(run({ tva: "france" }).clause.includes("La TVA est déterminée en euros"));
assert.equal(C(run({ tva: "inconnu" }), "tva").statut, "warn");
assert.equal(C(run({ delai: "60" }), "delai").statut, "info");
assert.equal(C(run({ delai: "0" }), "delai").texte, "Durée d'exposition non indiquée.");
assert.equal(C(run({ delai: "1", couverture: "terme", couvert: "10" }), "delai").texte, "Exposition sur 1 jour entre le devis et le dernier paiement.");
assert.equal(run({ montant: "0" }).verdict, "Indiquez le montant du devis et le cours pour calculer la marge.");
assert.equal(run({ taux: "0" }).etat, "neutral");
assert.equal(run({ taux: "abc" }).R0Label, "À calculer");
assert.ok(run({ clause: "validite" }).clause.includes("Le prix est valable [nombre] jours"));
assert.equal(C(run({ clause: "validite" }), "clause").statut, "warn");
const one = run({ couverture: "terme", couvert: "100", acompte: "30" });
assert.equal(one.nbWarn, 1);
assert.equal(one.verdict, "Défendable, avec 1 point à revoir.");

const keys = Object.keys(LABEL_SETS);
const amounts: Record<string, string>[] = [
  {},
  { montant: "0" },
  { montant: "1", coutsEur: "0", coutsDev: "0", taux: "1", variation: "0", seuil: "0", acompte: "0", couvert: "0", delai: "0" },
  { montant: "1000000000", coutsEur: "1000000000", coutsDev: "1000000000", taux: "1000000", variation: "90", seuil: "90", acompte: "100", couvert: "100", delai: "3650" },
  { montant: "12345.67", coutsEur: "987.65", coutsDev: "4321", taux: "1.0856", variation: "15", seuil: "2", acompte: "10", couvert: "50", delai: "91" },
  { montant: "abc", coutsEur: "", coutsDev: "-3", taux: "x", variation: "-1", seuil: "", acompte: "-4", couvert: "x", delai: "" },
  { montant: "184 000", coutsEur: "150 000", coutsDev: "13 800", taux: "0,92", variation: "10", seuil: "12", acompte: "30", couvert: "25", delai: "200" },
  { montant: "500", coutsEur: "4000", coutsDev: "800", taux: "0.83385", variation: "50", seuil: "5", acompte: "50", couvert: "0", delai: "30" },
];
const total = keys.reduce((acc, key) => acc * Object.keys(LABEL_SETS[key as keyof typeof LABEL_SETS]).length, 1);
let combos = 0;
for (let n = 0; n < total; n++) {
  let rest = n;
  const combo: Record<string, string> = {};
  for (const key of keys) {
    const values = Object.keys(LABEL_SETS[key as keyof typeof LABEL_SETS]);
    combo[key] = values[rest % values.length] ?? "";
    rest = Math.floor(rest / values.length);
  }
  for (const amount of amounts) {
    combos += 1;
    const res = run({ ...combo, ...amount });
    const x = res.x;
    for (const value of [res.R0, res.CD0, res.marge0, res.worst, res.impact, res.pct0]) {
      assert.equal(Number.isFinite(value), true);
    }
    assert.ok(res.R0 >= 0 && res.CD0 >= 0);
    if (!res.incomplet) {
      for (const scenario of [res.bas, res.haut]) {
        assert.ok(scenario);
        assert.equal(Number.isFinite(scenario.R) && Number.isFinite(scenario.cd) && Number.isFinite(scenario.marge), true);
        assert.equal(near(scenario.marge, round2(scenario.R - x.Ce - scenario.cd)), true);
      }
      assert.ok(res.worst <= res.marge0 + 1e-6);
      assert.ok(res.impact <= 1e-6);
      assert.equal(near(res.impact, round2(res.worst - res.marge0)), true);
      assert.equal(near(res.R0, round2(x.mode !== "euros" ? x.M / x.T : x.M)), true);
      if (x.V === 0) assert.equal(near(res.bas?.marge ?? NaN, res.marge0, 0.03) && near(res.haut?.marge ?? NaN, res.marge0, 0.03), true);
      if (x.mode === "contrevaleur" && x.clause === "fixe") assert.equal(near(res.bas?.R ?? NaN, res.R0) && near(res.haut?.R ?? NaN, res.R0), true);
      if (x.mode !== "euros" && (x.H === 100 || x.A === 100)) assert.equal(near(res.bas?.R ?? NaN, res.R0) && near(res.haut?.R ?? NaN, res.R0), true);
      if (x.mode === "euros" && x.clause !== "tunnel") assert.equal(res.bas?.R, round2(x.M));
      if (x.clause === "tunnel" && x.S >= x.V) {
        const ref = run({ ...combo, ...amount, clause: "aucune" });
        assert.equal(near(ref.bas?.marge ?? NaN, res.bas?.marge ?? NaN) && near(ref.haut?.marge ?? NaN, res.haut?.marge ?? NaN), true);
      }
      if (x.clause === "tunnel" && x.mode !== "euros" && x.Cd === 0) {
        const ref = run({ ...combo, ...amount, clause: "aucune" });
        assert.ok(res.worst >= ref.worst - 0.011);
      }
      if (x.devise === "xof") {
        assert.equal(x.T, 655.957);
        assert.equal(res.impact, 0);
      }
      if (res.be.type === "hausse") {
        assert.ok(res.be.t > x.T);
        assert.ok(Math.abs((x.M - x.Cd) / res.be.t - x.Ce) < 1e-6 * Math.max(1, x.Ce));
      }
      if (res.be.type === "baisse") {
        assert.ok(res.be.t < x.T);
        assert.ok(Math.abs(x.M - x.Ce - x.Cd / res.be.t) < 1e-6 * Math.max(1, x.M));
      }
      if (res.marge0 > 0) assert.equal(res.be.type === "deja" || res.be.type === "toujours", false);
    } else {
      assert.ok(res.verdict.startsWith("Indiquez"));
      assert.equal(res.etat, "neutral");
    }
    const attendu = x.mode !== "devise" ? "euros" : (x.client === "etranger" || x.usage === "oui") ? "permis" : x.client === "flux" || x.usage === "inconnu" ? "justifier" : "interdit";
    assert.equal(res.pmt, attendu);
    assert.equal(C(res, "paiement").statut === "bad", attendu === "interdit");
    if (attendu === "interdit") {
      assert.ok(res.clause.includes("payable en euros"));
      assert.equal(res.clause.includes("payable en " + x.code + "."), false);
    }
    assert.equal(res.controles.length, 10);
    assert.deepEqual(res.controles.map((item) => item.id), POINTS.map((point) => point.id));
    for (const item of res.controles) {
      assert.ok(STATUT_LABELS[item.statut as keyof typeof STATUT_LABELS]);
      assert.ok(item.texte.length > 20);
    }
    assert.equal(res.nbOk + res.nbWarn + res.nbBad + res.nbInfo, 10);
    if (!res.incomplet && res.worst < 0) assert.equal(C(res, "marge").statut, "bad");
    if ((x.mode === "contrevaleur" || x.clause === "tunnel" || x.clause === "fixe") && x.tauxSource === "non") {
      assert.equal(C(res, "taux").statut, "bad");
    }
    if (res.nbBad > 0 && !res.incomplet) assert.ok(res.verdict.startsWith("À reprendre"));
    if (!res.incomplet) assert.equal(res.etat, res.nbBad > 0 ? "bad" : res.nbWarn > 0 ? "warn" : "ok");
    assert.ok(res.actions.length >= 1);
    assert.ok(res.clause.length > 100 && res.message.length > 150 && res.recap.length > 200);
    const all = [res.pmtLabel, res.R0Label, res.marge0Label, res.worstLabel, res.impactLabel, res.beLabel, res.tvaTexte, res.xofTexte, res.verdict, res.clause, res.message, res.recap]
      .concat(res.actions, res.controles.map((item) => item.texte))
      .join("\n");
    assert.equal(DASH.test(all), false);
    assert.equal(/undefined|NaN|Infinity|\bnull\b|\[object/.test(all), false);
    assert.equal(/\b1 points\b|\b0 point\b|\b1 jours\b|\b0 jours\b/.test(all), false);
    assert.equal(/(^|[\s(])(à le|de le|à les|de les)\s/.test(all), false);
  }
}
assert.equal(combos, total * amounts.length);
assert.ok(combos >= 20000);
