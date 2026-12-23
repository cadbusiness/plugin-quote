import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_AVOIR_REPRISE,
  BLOG_TOOL_FABRICATION_PLAN_CLIENT,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import {
  DECOTE_ETAT,
  DECOTE_NATURE,
  DEFAULTS,
  LABEL_SETS,
  NUM_IDS,
  POINTS,
  SLUG,
  STATUT_LABELS,
  clampNum,
  computeReprise,
  dec,
  fmtEur,
  fmtNum,
  fmtPct,
  normalize,
  pluriel,
  round2,
} from "./calculateur-avoir-reprise-retour-marchandise";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "retour-marchandise-reprise-avoir-restockage-devis-b2b";
const BLOG_PATH = "/blog/retour-marchandise-reprise-avoir-restockage-devis-b2b";
const TOOL_PATH = "/outils/calculateur-avoir-reprise-retour-marchandise";
const PRIOR_TOOL = "/outils/verificateur-fabrication-plan-client-contrefacon";
const DAY = "2026-12-03";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur d'avoir de reprise et de frais de restockage";
const TOOL_TEXT =
  "Un client veut rendre des pièces conformes : avoir HT et TVA, solde du client, coût de la reprise, taux de frais qui le couvre, dix points, la clause et le courrier.";
const HUB_110 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_109 = "Cent neuf outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; point: string; statut: string; texte: string };
type Resultat = {
  x: { Q: number; R: number; P: number; T: number; paye: number; fondement: string; nature: string; etat: string; clause: string };
  controles: Controle[];
  nbOk: number;
  nbWarn: number;
  nbBad: number;
  nbInfo: number;
  etat: string;
  verdict: string;
  niveau: string;
  facture: number;
  factureTtc: number;
  brut: number;
  decote: number;
  decoteMontant: number;
  tauxEff: number;
  frais: number;
  fraisRetenus: number;
  avoirHt: number;
  avoirTva: number;
  avoirTtc: number;
  reprise: boolean;
  coutReception: number;
  coutTransport: number;
  coutImmo: number;
  coutsTotal: number;
  plancherTaux: number;
  margeOrigine: number;
  net: number;
  solde: number;
  soldeLabel: string;
  impayee: boolean;
  clause: string;
  actions: string[];
  message: string;
  recap: string;
};

const run = (overrides: Record<string, string> = {}) =>
  computeReprise({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const S = (result: Resultat) => result.controles.map((item) => item.statut).join(",");
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}

assert.equal(SLUG, "calculateur-avoir-reprise-retour-marchandise");
assert.equal(BLOG_TOOL_AVOIR_REPRISE, TOOL_PATH);
assert.equal(BLOG_TOOL_FABRICATION_PLAN_CLIENT, PRIOR_TOOL);
assert.equal(BLOG_POSTS[35]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisListe);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 42);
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
assert.ok(outilsHub.includes("calculateur-avoir-reprise-retour-marchandise"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur d'avoir de reprise et de frais de restockage"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-avoir-reprise-retour-marchandise"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-fabrication-plan-client-contrefacon"'));
  assert.match(outilsHub.slice(start, start + 600), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_110);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(109), HUB_109);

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
    "1193",
    "1217",
    "1229",
    "1231-5",
    "1352-1",
    "272",
    "289",
    "BOI-TVA-DECLA-30-20-20-20",
    "L442-1",
    "19-15.913",
    "5 312,50",
    "1 062,50",
    "6 375",
    "374",
    "5,98",
    "563,50",
    "hypothèses d'exemple",
    "Gagné",
    "/outils/calculateur-avoir-reprise-retour-marchandise",
    "/fonctionnalites/espace-prospect",
  ]) {
    assert.ok(norm.includes(needle), `blog missing ${needle}`);
  }
  assert.doesNotMatch(blogBody, /\/blog\/espace-prospect-devis-en-ligne/);
  const html = articleHtml(blogBody);
  assert.ok((html.match(/<table/g) ?? []).length >= 1, "markdown tables");
  assert.ok((blogBody.match(/^\d+\. /gm) ?? []).length >= 4, "numbered lists");
  assert.ok((html.match(/<blockquote/g) ?? []).length >= 1, "citations");
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, "bullet lists");
}

const builder = readFileSync(join(process.cwd(), "src/lib/funnels/builder.ts"), "utf8");
assert.equal(builder.includes('type: "date"'), false);
assert.equal(builder.includes('"date"'), false);
const seed = readFileSync(join(process.cwd(), "src/lib/crm/seed.ts"), "utf8");
const statusBlock = seed.slice(seed.indexOf("export const QUOTE_STATUSES"), seed.indexOf("] as const;"));
const statusLabels = [...statusBlock.matchAll(/label: "([^"]+)"/g)].map((match) => match[1]);
assert.deepEqual(statusLabels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);
function closedFlag(label: string) {
  const at = statusBlock.indexOf(`label: "${label}"`);
  return statusBlock.slice(at, at + 140).includes("is_closed: true");
}
assert.equal(closedFlag("Gagné"), true);
assert.equal(closedFlag("Perdu"), true);
assert.equal(closedFlag("En attente"), false);
for (const absent of ["retour demandé", "reprise acceptée", "avoir émis", "remboursé"]) {
  assert.equal(statusBlock.toLowerCase().includes(absent), false, absent);
}
assert.ok(readFileSync(join(process.cwd(), "src/lib/pdf/quote-pdf.tsx"), "utf8").includes("Document indicatif, non contractuel."));
assert.ok(readFileSync(join(process.cwd(), "src/app/(public)/suivi/[token]/prospect-space.tsx"), "utf8").includes("Compléter la demande"));

function walkSources(dir: string, hits: string[]) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (path.endsWith("/src/content") || path.endsWith("/src/lib/marketing")) continue;
      walkSources(path, hits);
      continue;
    }
    if (!/\.(ts|tsx|sql|js|jsx)$/.test(entry.name)) continue;
    const text = readFileSync(path, "utf8");
    if (/credit_note|\binvoice\b/i.test(text)) hits.push(path.replace(process.cwd() + "/", ""));
  }
}
const invoiceHits: string[] = [];
walkSources(join(process.cwd(), "src"), invoiceHits);
assert.deepEqual(invoiceHits, []);

const added = [
  "src/lib/marketing/calculateur-avoir-reprise-retour-marchandise.ts",
  "src/components/marketing/calculateur-avoir-reprise-retour-marchandise-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-avoir-reprise-retour-marchandise/page.tsx",
  "src/lib/marketing/seo-pm-20261203.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);

const pageSrc = readFileSync(
  join(process.cwd(), "src/app/(marketing)/outils/calculateur-avoir-reprise-retour-marchandise/page.tsx"),
  "utf8",
);
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-avoir-reprise-retour-marchandise-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Un client vous demande de reprendre des pièces livrées et conformes."));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal(componentSrc.includes("new Date("), false);
assert.equal(componentSrc.includes('type="date"'), false);
for (const href of [
  BLOG_PATH,
  "/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b",
  "/blog/annulation-commande-devis-b2b-arrhes-dedit-clause-penale",
  "/blog/clause-reserve-propriete-devis-b2b",
  "/blog/tva-ht-ttc-devis-b2b-france",
  "/blog/compensation-creances-deduction-facture-devis-b2b",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/fonctionnalites")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("lus sur Légifrance le 3 décembre 2026"));
assert.ok(componentSrc.includes("Non traités : vente à un consommateur"));
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const label of [
  "La demande de retour",
  "Pourquoi le client veut rendre",
  "Accord sur la reprise",
  "Clause de reprise dans le devis ou les CGV",
  "Origine de la demande",
  "La marchandise",
  "Nature de la marchandise",
  "État des pièces rendues",
  "Mode de règlement de l'avoir",
  "La facture et les montants",
  "Quantité facturée",
  "Prix unitaire (€ HT)",
  "Quantité que le client veut rendre",
  "Taux de TVA (%)",
  "Déjà payé par le client (€ TTC)",
  "Frais de restockage (% du prix HT repris)",
  "Ce que la reprise vous coûte",
  "Coût de revient unitaire (€)",
  "Contrôle et remise en stock (€ par pièce)",
  "Transport retour à votre charge (€ HT)",
  "Coût annuel d'immobilisation du stock (%)",
  "Mois avant la revente",
  "Le résultat",
  "Situation",
  "Valeur des pièces rendues (HT)",
  "Frais de restockage retenus (HT)",
  "Avoir (HT)",
  "TVA de l'avoir",
  "Avoir (TTC)",
  "Solde client après avoir",
  "Coûts de la reprise pour vous",
  "Taux de frais qui couvre vos coûts",
  "Conservé après coûts",
  "Points bloquants / à revoir",
  "Le contrôle point par point",
  "La clause à écrire dans vos devis",
  "Ce qu'il faut faire",
  "Le courrier au client",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}
for (const hint of [
  "Un client qui a reçu ce qu'il a commandé n'a pas de droit de retour entre professionnels.",
  "Ramenée à la quantité facturée si elle la dépasse.",
  "Mettez 0 si la facture est impayée.",
  "Ramené à 0 si vous avez promis un retour gratuit.",
  "Financement, place, assurance. Ordre de grandeur à adapter.",
]) {
  assert.ok(componentSrc.includes(hint), hint);
}
for (const id of [
  "niveauOut",
  "brutOut",
  "fraisOut",
  "avoirHtOut",
  "avoirTvaOut",
  "avoirTtcOut",
  "soldeOut",
  "coutsOut",
  "plancherOut",
  "netOut",
  "compteurs",
  "verdict",
  "controles",
  "clauseOut",
  "actions",
  "message",
  "recapOut",
]) {
  assert.ok(componentSrc.includes(`id="${id}"`) || componentSrc.includes(`"${id}"`), id);
}

assert.equal(Object.keys(DEFAULTS).length, 18);
assert.equal(POINTS.length, 10);
assert.deepEqual(
  POINTS.map((point: { id: string }) => point.id),
  ["fondement", "accord", "nature", "etat", "clause", "couverture", "avoir", "reglement", "facture", "imposition"],
);
assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.deepEqual(Object.keys(LABEL_SETS), ["fondement", "accord", "nature", "etat", "clause", "reglement", "imposition"]);
assert.deepEqual(NUM_IDS, [
  "quantite",
  "prixUnitaire",
  "quantiteRendue",
  "coutRevient",
  "tauxRestockage",
  "coutReception",
  "transportRetour",
  "tauxStock",
  "moisStock",
  "tva",
  "dejaPaye",
]);
assert.deepEqual(DECOTE_NATURE, { catalogue: 0, declinaison: 0.1, mesure: 1, matiere: 1 });
assert.deepEqual(DECOTE_ETAT, { neuf: 0, ouvert: 0.1, usage: 0.4, abime: 0.7 });
assert.equal(fmtNum(1234567.891), "1 234 567,89");
assert.equal(fmtNum(0.5), "0,50");
assert.equal(fmtNum(-6375), "-6 375");
assert.equal(fmtNum(9.999), "10");
assert.equal(fmtEur(5312.5), "5 312,50 €");
assert.equal(fmtPct(15), "15 %");
assert.equal(dec("1 234,5"), 1234.5);
assert.equal(Number.isNaN(dec("abc")), true);
assert.equal(Number.isNaN(dec("")), true);
assert.equal(Number.isNaN(dec(null)), true);
const pluralize = pluriel as (count: number, singular: string, pluralForm?: string) => string;
assert.equal(pluralize(1, "point"), "1 point");
assert.equal(pluralize(2, "point"), "2 points");
assert.equal(pluralize(2, "point bloquant", "points bloquants"), "2 points bloquants");
assert.equal(round2(1.005 + 1e-9), 1.01);
assert.equal(clampNum("abc", 0, 10, 4), 4);
assert.equal(clampNum("50", 0, 10, 4), 10);
assert.equal(clampNum("-3", 0, 10, 4), 0);

{
  const empty = normalize({}) as { Q: number; R: number; fondement: string };
  assert.equal(empty.Q, 0);
  assert.equal(empty.R, 0);
  assert.equal(empty.fondement, DEFAULTS.fondement);
  const clamped = normalize({ ...DEFAULTS, quantite: "10", quantiteRendue: "25" }) as { R: number; clamped: boolean };
  assert.equal(clamped.R, 10);
  assert.equal(clamped.clamped, true);
  const bounds = normalize({ ...DEFAULTS, tauxRestockage: "250", tva: "99", moisStock: "-5" }) as {
    T: number;
    tva: number;
    stockMois: number;
  };
  assert.equal(bounds.T, 100);
  assert.equal(bounds.tva, 25);
  assert.equal(bounds.stockMois, 0);
  const pirate = normalize({ ...DEFAULTS, fondement: "pirate" }) as { fondement: string };
  assert.equal(pirate.fondement, DEFAULTS.fondement);
  const nul = normalize(null) as { P: number };
  assert.equal(nul.P, 0);
}

const d = run({});
assert.equal(S(d), "info,ok,ok,ok,warn,ok,info,info,ok,ok");
assert.equal(d.nbBad, 0);
assert.equal(d.nbWarn, 1);
assert.equal(d.niveau, "À cadrer");
assert.equal(d.verdict, "Reprise possible sous conditions : 1 point à revoir.");
assert.equal(d.facture, 25000);
assert.equal(d.factureTtc, 30000);
assert.equal(d.brut, 6250);
assert.equal(d.decoteMontant, 0);
assert.equal(d.frais, 937.5);
assert.equal(d.fraisRetenus, 937.5);
assert.equal(d.avoirHt, 5312.5);
assert.equal(d.avoirTva, 1062.5);
assert.equal(d.avoirTtc, 6375);
assert.equal(d.coutReception, 90);
assert.equal(d.coutImmo, 164);
assert.equal(d.coutsTotal, 374);
assert.equal(d.plancherTaux, 5.98);
assert.equal(d.margeOrigine, 2150);
assert.equal(d.net, 563.5);
assert.equal(d.solde, -6375);
assert.equal(d.soldeLabel, "À rembourser ou à imputer : 6 375 € TTC");
assert.ok(d.clause.startsWith("Retour de marchandise. Aucune marchandise livrée conforme"));
assert.ok(d.message.startsWith("Objet : facture n° [numéro] du [date], proposition de reprise de 100 articles"));
assert.equal(d.actions.length, 2);
assert.ok(d.recap.includes("Avoir : 5 312,50 € HT, TVA 1 062,50 €, 6 375 € TTC"));
assert.ok(d.recap.includes("taux plancher 5,98 %"));
assert.equal(fmtEur(d.avoirHt), "5 312,50 €");
assert.equal(fmtEur(d.fraisRetenus), "937,50 €");
assert.equal(fmtEur(d.coutsTotal), "374 €");
assert.equal(fmtPct(d.plancherTaux), "5,98 %");
assert.equal(`${d.nbBad} / ${d.nbWarn}`, "0 / 1");

{
  const usage = run({ etat: "usage", tauxRestockage: "10" });
  assert.equal(usage.decoteMontant, 2500);
  assert.equal(usage.frais, 625);
  assert.equal(usage.avoirHt, 3125);
  assert.equal(usage.avoirTva, 625);
  assert.equal(usage.avoirTtc, 3750);
}
{
  const mesure = run({ nature: "mesure" });
  assert.equal(mesure.decote, 1);
  assert.equal(mesure.avoirHt, 0);
  assert.equal(mesure.fraisRetenus, 0);
  assert.equal(mesure.reprise, false);
  assert.equal(mesure.coutsTotal, 0);
  assert.equal(mesure.net, 6250);
  assert.equal(C(mesure, "nature").statut, "warn");
  assert.equal(C(mesure, "couverture").statut, "info");
  assert.equal(C(mesure, "reglement").statut, "info");
  const half = run({ nature: "mesure", quantiteRendue: "50" });
  assert.equal(half.brut, 3125);
  assert.equal(half.net, 3125);
  assert.equal(half.avoirHt, 0);
}
{
  const mix = run({ nature: "declinaison", etat: "ouvert" });
  assert.equal(Math.round(mix.decote * 1e6) / 1e6, 0.19);
  assert.equal(mix.decoteMontant, 1187.5);
  assert.equal(mix.avoirHt, 4125);
}
{
  const blocked = run({ accord: "aucun" });
  assert.equal(C(blocked, "accord").statut, "bad");
  assert.equal(blocked.niveau, "Bloquée");
  assert.equal(blocked.etat, "bad");
  assert.equal(blocked.verdict, "Reprise bloquée : 1 point bloquant à traiter avant de reprendre la marchandise.");
  assert.equal(C(run({ accord: "aucun", fondement: "clause", clause: "taux" }), "accord").statut, "warn");
}
{
  const free = run({ clause: "gratuit" });
  assert.equal(free.tauxEff, 0);
  assert.equal(free.frais, 0);
  assert.equal(free.avoirHt, 6250);
  assert.equal(free.avoirTtc, 7500);
  assert.equal(C(free, "clause").statut, "warn");
  assert.equal(C(free, "couverture").statut, "warn");
}
{
  const unpaid = run({ dejaPaye: "0" });
  assert.equal(unpaid.solde, 23625);
  assert.equal(unpaid.soldeLabel, "Reste à payer par le client : 23 625 € TTC");
  assert.equal(unpaid.impayee, true);
  assert.equal(C(run({ dejaPaye: "0", accord: "oral" }), "facture").statut, "warn");
}
assert.equal(run({ dejaPaye: "6375", reglement: "compenser" }).solde, 17250);
assert.equal(C(run({ reglement: "compenser" }), "reglement").statut, "warn");
{
  const settled = run({ dejaPaye: "23625", reglement: "compenser" });
  assert.equal(settled.solde, 0);
  assert.equal(C(settled, "reglement").statut, "ok");
  assert.equal(settled.soldeLabel, "Facture soldée, rien à payer ni à rendre");
}
assert.equal(C(run({ imposition: "cga" }), "imposition").statut, "warn");
assert.ok(C(run({ imposition: "cga" }), "imposition").texte.includes("19-15.913"));
assert.equal(C(run({ fondement: "defaut" }), "fondement").statut, "warn");
assert.ok(run({ fondement: "defaut" }).message.includes("Avant toute reprise"));
assert.equal(C(run({ fondement: "clause" }), "fondement").statut, "warn");
assert.equal(C(run({ fondement: "clause", clause: "taux" }), "fondement").statut, "ok");
{
  const none = run({ quantiteRendue: "0" });
  assert.equal(none.niveau, "Sans objet");
  assert.equal(none.verdict, "Aucune pièce rendue : rien à calculer.");
  assert.equal(none.avoirHt, 0);
  assert.equal(none.actions.length, 1);
}
{
  const over = run({ quantiteRendue: "999" });
  assert.equal(over.x.R, 400);
  assert.equal(over.brut, 25000);
  assert.ok(over.recap.includes("(ramené à la quantité facturée)"));
}
assert.equal(run({ tva: "0" }).avoirTva, 0);
assert.equal(run({ tva: "0" }).avoirTtc, run({ tva: "0" }).avoirHt);
assert.equal(C(run({ tauxRestockage: "0", clause: "aucune" }), "clause").statut, "info");
assert.equal(C(run({ tauxRestockage: "0", clause: "aucune" }), "couverture").statut, "warn");
assert.equal(run({ tauxRestockage: "100" }).avoirHt, 0);
assert.equal(run({ tauxRestockage: "100" }).fraisRetenus, 6250);
assert.equal(C(run({ tauxRestockage: "80", clause: "taux" }), "couverture").statut, "warn");
assert.ok(C(run({ tauxRestockage: "80", clause: "taux" }), "couverture").texte.includes("article 1231-5"));
assert.equal(run({ tauxRestockage: "5", clause: "taux" }).fraisRetenus, 312.5);
assert.equal(C(run({ tauxRestockage: "5", clause: "taux" }), "couverture").statut, "warn");
assert.ok(C(run({ tauxRestockage: "5", clause: "taux" }), "couverture").texte.includes("inférieurs"));
assert.equal(C(run({ reglement: "rembourser" }), "reglement").statut, "ok");
assert.ok(run({ reglement: "rembourser" }).clause.includes("est remboursé dans un délai"));
assert.equal(C(run({ reglement: "rembourser", dejaPaye: "0" }), "reglement").statut, "info");
assert.equal(C(run({ reglement: "compenser", dejaPaye: "0" }), "reglement").statut, "ok");
assert.ok(run({ reglement: "compenser", dejaPaye: "0" }).clause.includes("se déduit des sommes dues"));
assert.ok(run({ reglement: "imputer" }).clause.includes("n'est pas remboursable"));
assert.ok(run({ tauxRestockage: "12" }).clause.includes("[12] %"));
assert.ok(run({ tauxRestockage: "0" }).clause.includes("[15] %"));
{
  const blank = computeReprise({}) as unknown as Resultat;
  assert.equal(BAD.test(blank.recap + blank.message + blank.clause + blank.verdict), false);
  assert.equal(blank.niveau, "Sans objet");
  assert.equal((computeReprise(undefined) as unknown as Resultat).niveau, "Sans objet");
  const junk = run({ prixUnitaire: "", quantite: "x", coutRevient: "-4", tva: "abc" });
  assert.equal(BAD.test(junk.recap), false);
}

const sets = LABEL_SETS as unknown as Record<string, Record<string, string>>;
const keys = Object.keys(sets);
const lists = keys.map((key) => Object.keys(sets[key] ?? {}));
const numSets: Record<string, string>[] = [
  {},
  {
    quantite: "1",
    quantiteRendue: "1",
    prixUnitaire: "0.01",
    coutRevient: "0",
    coutReception: "0",
    transportRetour: "0",
    tauxStock: "0",
    moisStock: "0",
    tva: "0",
    dejaPaye: "0",
    tauxRestockage: "0",
  },
  {
    quantite: "10000000",
    quantiteRendue: "10000000",
    prixUnitaire: "1000000",
    coutRevient: "1000000",
    coutReception: "100000",
    transportRetour: "10000000",
    tauxStock: "100",
    moisStock: "120",
    tva: "25",
    dejaPaye: "100000000",
    tauxRestockage: "100",
  },
  {
    quantite: "250",
    quantiteRendue: "37",
    prixUnitaire: "129.9",
    coutRevient: "88.35",
    coutReception: "2.4",
    transportRetour: "245.5",
    tauxStock: "11.5",
    moisStock: "9",
    tva: "5.5",
    dejaPaye: "12000",
    tauxRestockage: "12.5",
  },
  {
    quantite: "12",
    quantiteRendue: "12",
    prixUnitaire: "3333.33",
    coutRevient: "2000",
    coutReception: "15",
    transportRetour: "800",
    tauxStock: "6",
    moisStock: "3",
    tva: "10",
    dejaPaye: "0",
    tauxRestockage: "20",
  },
  { quantite: "100", quantiteRendue: "0", prixUnitaire: "50", dejaPaye: "6000" },
  { quantite: "7", quantiteRendue: "30", prixUnitaire: "19.99", coutRevient: "25", tauxRestockage: "35", dejaPaye: "100" },
  {
    quantite: "1000",
    quantiteRendue: "400",
    prixUnitaire: "8.4",
    coutRevient: "5.1",
    coutReception: "0.35",
    transportRetour: "90",
    tauxStock: "9",
    moisStock: "4",
    tva: "20",
    dejaPaye: "5000",
    tauxRestockage: "7",
  },
];
function refAmounts(input: Record<string, string>) {
  const quantite = Math.round(Math.min(10000000, Math.max(0, Number(input.quantite))));
  const prix = Math.min(1000000, Math.max(0, Number(input.prixUnitaire)));
  const rendu = Math.min(quantite, Math.round(Math.min(10000000, Math.max(0, Number(input.quantiteRendue)))));
  const taux = input.clause === "gratuit" ? 0 : Math.min(100, Math.max(0, Number(input.tauxRestockage)));
  const tva = Math.min(25, Math.max(0, Number(input.tva)));
  const brut = Math.round(rendu * prix * 100) / 100;
  const nature = DECOTE_NATURE[input.nature as keyof typeof DECOTE_NATURE];
  const etat = DECOTE_ETAT[input.etat as keyof typeof DECOTE_ETAT];
  const decote = 1 - (1 - nature) * (1 - etat);
  const decoteMontant = Math.round(brut * decote * 100) / 100;
  const avoirHt = Math.max(0, Math.round((brut - decoteMontant - Math.round(brut * taux) / 100) * 100) / 100);
  const avoirTva = Math.round(avoirHt * tva) / 100;
  return { brut, decoteMontant, avoirHt, avoirTva, avoirTtc: Math.round((avoirHt + avoirTva) * 100) / 100 };
}
let combos = 0;
const idx = new Array<number>(keys.length).fill(0);
for (;;) {
  const picked: Record<string, string> = {};
  keys.forEach((key, n) => {
    picked[key] = lists[n]?.[idx[n] ?? 0] ?? "";
  });
  for (const amounts of numSets) {
    const input = { ...DEFAULTS, ...amounts, ...picked };
    const result = run({ ...amounts, ...picked });
    combos += 1;
    assert.equal(result.controles.length, 10);
    assert.equal(result.nbOk + result.nbWarn + result.nbBad + result.nbInfo, 10);
    assert.deepEqual(
      result.controles.map((item) => item.id),
      POINTS.map((point: { id: string }) => point.id),
    );
    for (const item of result.controles) {
      assert.ok(STATUT_LABELS[item.statut as keyof typeof STATUT_LABELS], "statut");
      assert.equal(BAD.test(item.texte), false, item.id);
      assert.equal(FORBIDDEN.test(item.texte), false, item.id);
      assert.ok(item.texte.length > 10, item.id);
    }
    const blob = result.clause + result.message + result.recap + result.verdict + result.soldeLabel + result.actions.join("");
    assert.equal(BAD.test(blob), false);
    assert.equal(FORBIDDEN.test(blob), false);
    assert.ok(result.actions.length >= 1);
    const expected = refAmounts(input);
    assert.equal(result.brut, expected.brut);
    assert.equal(result.decoteMontant, expected.decoteMontant);
    assert.equal(result.avoirHt, expected.avoirHt);
    assert.equal(result.avoirTva, expected.avoirTva);
    assert.equal(result.avoirTtc, expected.avoirTtc);
    assert.equal(result.avoirHt >= 0 && result.avoirHt <= result.brut, true);
    assert.ok(Math.abs(result.avoirHt + result.fraisRetenus + result.decoteMontant - result.brut) < 0.011);
    assert.equal(result.coutsTotal >= 0 && result.plancherTaux >= 0, true);
    assert.ok(Math.abs(result.coutsTotal - (result.coutReception + result.coutTransport + result.coutImmo)) < 0.011);
    assert.equal(result.reprise, picked.nature === "catalogue" || picked.nature === "declinaison");
    if (!result.reprise) {
      assert.equal(result.coutsTotal, 0);
      assert.equal(result.plancherTaux, 0);
      assert.equal(result.net, result.brut);
    }
    assert.ok(Math.abs(result.solde - (result.factureTtc - result.avoirTtc - result.x.paye)) < 0.011);
    assert.equal(result.x.R === 0, result.niveau === "Sans objet");
    assert.equal(result.nbBad > 0, result.etat === "bad");
    if (result.x.R > 0 && picked.accord === "aucun" && picked.fondement !== "clause") assert.equal(result.niveau, "Bloquée");
    if (picked.clause === "gratuit") assert.equal(result.tauxEff, 0);
    if (picked.nature === "mesure" || picked.nature === "matiere") assert.equal(result.avoirHt, 0);
    assert.ok(result.clause.includes("Retour de marchandise."));
    assert.ok(result.message.includes("Bien cordialement,"));
    assert.ok(result.recap.includes("Verdict : "));
  }
  let cursor = keys.length - 1;
  while (cursor >= 0 && (idx[cursor] = (idx[cursor] ?? 0) + 1) === (lists[cursor]?.length ?? 0)) {
    idx[cursor] = 0;
    cursor -= 1;
  }
  if (cursor < 0) break;
}
assert.equal(combos, 5760 * numSets.length);
assert.ok(combos >= 5760 * 3, `combos ${combos}`);

console.log(`seo-pm-20261203 ok (combos=${combos})`);
