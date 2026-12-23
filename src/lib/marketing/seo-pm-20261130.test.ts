import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_RECLAMATION_LIVRAISON,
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
  RECEV_LABELS,
  SLUG,
  STATUT_LABELS,
  computeReclamation,
  dec,
  fmtEur,
  fmtNum,
  fmtPct,
  normalize,
  pluriel,
  round2,
} from "./verificateur-reclamation-livraison-non-conforme";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "livraison-non-conforme-reclamation-reception-marchandises-devis-b2b";
const BLOG_PATH = "/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b";
const TOOL_PATH = "/outils/verificateur-reclamation-livraison-non-conforme";
const DAY = "2026-11-30";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur réclamation pour livraison non conforme";
const TOOL_TEXT =
  "Un client conteste une livraison : la réception sans réserve couvre-t-elle le défaut, que reste-t-il contre le transporteur, exposition, dix points, clause et courrier.";
const PRIOR_TOOL = "/outils/verificateur-obligation-moyens-resultat";
const HUB_104 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_103 = "Cent trois outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; point: string; statut: string; texte: string };
type Resultat = {
  x: { P: number; C: number; A: number; J: number; K: number };
  incomplet: boolean;
  horschamp: boolean;
  qualif: string;
  qualifLabel: string;
  recev: string;
  recevLabel: string;
  recours: string;
  recoursLabel: string;
  expoMax: number;
  expoSiReception: number;
  expoProbable: number;
  expoMaxLabel: string;
  expoSiReceptionLabel: string;
  expoProbableLabel: string;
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

const run = (overrides: Record<string, string> = {}) => computeReclamation({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const S = (result: Resultat) => result.controles.map((item) => item.statut).join(",");
const C = (result: Resultat, id: string) => result.controles.find((item) => item.id === id);

assert.equal(SLUG, "verificateur-reclamation-livraison-non-conforme");
assert.equal(BLOG_TOOL_RECLAMATION_LIVRAISON, TOOL_PATH);
assert.equal(BLOG_POSTS[41]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisListe);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 30);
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
assert.ok(outilsHub.includes("verificateur-reclamation-livraison-non-conforme"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur réclamation pour livraison non conforme"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-reclamation-livraison-non-conforme"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-obligation-moyens-resultat"'));
  assert.match(outilsHub.slice(start, start + 500), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_104);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(103), HUB_103);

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
    "1604",
    "1610",
    "1641",
    "1648",
    "1226",
    "2254",
    "L. 110-4",
    "L. 133-3",
    "99-12.101",
    "18-15.012",
    "20-19.258",
    "23-13.318",
    "18 600",
    "3 022,50",
    "4 422,50",
    "1 400",
    "hypothèses d'exemple",
    "non contractuel",
    "Gagné",
    "Plan (PDF ou image)",
    "Compléter la demande",
    "/outils/verificateur-reclamation-livraison-non-conforme",
    "/fonctionnalites/espace-prospect",
  ]) {
    assert.ok(norm.includes(needle), `blog missing ${needle}`);
  }
  assert.doesNotMatch(blogBody, /\/blog\/espace-prospect-devis-en-ligne/);
  const html = articleHtml(blogBody);
  assert.ok((html.match(/<table/g) ?? []).length >= 1, "markdown tables");
  assert.ok((blogBody.match(/^\d+\. /gm) ?? []).length >= 3, "numbered lists");
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, "lists rendered");
  assert.ok((html.match(/<blockquote/g) ?? []).length >= 1, "citations");
  assert.ok(html.includes("Le client contrôle la marchandise"), "clause quote");
}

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
assert.ok(readFileSync(join(process.cwd(), "src/lib/quotes/score.ts"), "utf8").includes("answers.need"));

const added = [
  "src/lib/marketing/verificateur-reclamation-livraison-non-conforme.ts",
  "src/components/marketing/verificateur-reclamation-livraison-non-conforme-calculator.tsx",
  "src/app/(marketing)/outils/verificateur-reclamation-livraison-non-conforme/page.tsx",
  "src/lib/marketing/seo-pm-20261130.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);

const pageSrc = readFileSync(
  join(process.cwd(), "src/app/(marketing)/outils/verificateur-reclamation-livraison-non-conforme/page.tsx"),
  "utf8",
);
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-reclamation-livraison-non-conforme-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Un client écrit que la marchandise livrée n'est pas conforme"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local, aucune donnée envoyée."));
assert.ok(pageSrc.includes("vente ou transport international"));
assert.ok(pageSrc.includes("client consommateur"));
assert.ok(pageSrc.includes("garantie légale de conformité des consommateurs"));
assert.ok(pageSrc.includes("produits défectueux"));
assert.ok(pageSrc.includes("assurance"));
assert.ok(pageSrc.includes("clauses d'agréage propres à un secteur"));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(BLOG_PATH));
assert.ok(pageSrc.includes("/blog/delai-livraison-penalites-retard-execution-devis-b2b"));
assert.ok(pageSrc.includes("/blog/garantie-vices-caches-sav-devis-b2b"));
assert.ok(pageSrc.includes("/blog/clause-limitation-responsabilite-devis-b2b"));
assert.ok(pageSrc.includes("/signup?plan=free"));
assert.ok(pageSrc.includes("/c/demo/rayonnage"));
assert.ok(pageSrc.includes("/tarifs"));
assert.equal(pageSrc.includes('type="date"'), false);
assert.equal(componentSrc.includes('type="date"'), false);
assert.ok(componentSrc.includes("lus sur Légifrance le 30 novembre 2026"));
assert.ok(componentSrc.includes("Lectures retenues"));
assert.ok(componentSrc.includes("99-12.101"));
assert.ok(componentSrc.includes("18-15.012"));
assert.ok(componentSrc.includes("20-19.258"));
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const label of [
  "La livraison",
  "Vos documents",
  "Les montants et les délais",
  "Nature du contrat",
  "Transport",
  "Ce que le client reproche",
  "Le défaut était-il apparent à la livraison ?",
  "Réserves faites par le client à la réception",
  "La marchandise a-t-elle été utilisée ?",
  "Ce que vous pouvez montrer",
  "Notification écrite du client",
  "Votre clause de contrôle à réception est-elle opposable ?",
  "Délai de réclamation de votre clause (jours, 0 si aucune)",
  "Utilisé pour comparer avec la date de la réclamation.",
  "Prix de la commande (€ HT)",
  "Valeur de la marchandise contestée (€ HT)",
  "Dommages annexes réclamés (€ HT)",
  "Arrêt de chantier, remplacement en urgence, frais de reprise.",
  "Jours entre la réception et la réclamation écrite",
  "Jours fériés non compris. Sert au délai de trois jours du transport et à la clause.",
  "Le résultat",
  "Qualification probable",
  "Réclamation du client",
  "Recours contre le transporteur",
  "Exposition maximale",
  "Exposition si la réception sans réserve est retenue",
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
assert.equal(Object.keys(LABEL_SETS).length, 9);
assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.deepEqual(Object.keys(QUALIF_LABELS), ["apparent", "discutable", "cache", "avarie", "horschamp"]);
assert.deepEqual(Object.keys(RECEV_LABELS), ["couverte", "incertaine", "ouverte", "horschamp"]);
assert.deepEqual(
  Object.keys(DEFAULTS).filter((key) => !(LABEL_SETS as Record<string, unknown>)[key]),
  ["prix", "conteste", "annexe", "jours", "clauseJours"],
);
for (const labels of Object.values(LABEL_SETS as Record<string, Record<string, string>>)) {
  for (const label of Object.values(labels)) assert.equal(FORBIDDEN.test(label), false);
}

assert.equal(fmtNum(1234.5), "1 234,50");
assert.equal(fmtNum(18600), "18 600");
assert.equal(fmtNum(3022.5), "3 022,50");
assert.equal(fmtNum(0), "0");
assert.equal(fmtEur(4422.5), "4 422,50 € HT");
assert.equal(fmtPct(20), "20 %");
assert.equal(dec("18 600,5"), 18600.5);
assert.ok(Number.isNaN(dec("abc")));
assert.ok(Number.isNaN(dec("")));
const plural = pluriel as (n: number, singular: string, pluralForm?: string) => string;
assert.equal(plural(1, "jour"), "1 jour");
assert.equal(plural(5, "point à revoir", "points à revoir"), "5 points à revoir");
assert.equal(round2(1.005 + 1e-9), 1.01);

const empty = normalize({}) as Resultat["x"];
assert.deepEqual(
  Object.keys(empty).filter((key) => key in DEFAULTS),
  Object.keys(DEFAULTS),
);
const bad = normalize({ contrat: "zzz", nature: "?", prix: "abc", conteste: "-5", jours: "99999", clauseJours: "x" }) as Resultat["x"] & Record<string, string>;
assert.equal(bad.contrat, DEFAULTS.contrat);
assert.equal(bad.nature, DEFAULTS.nature);
assert.equal(bad.P, 0);
assert.equal(bad.C, 0);
assert.equal(bad.J, 20000);
assert.equal(bad.K, 0);
const spaced = normalize({ prix: "10 000,50", jours: "3.9" }) as Resultat["x"];
assert.equal(spaced.P, 10000.5);
assert.equal(spaced.J, 3);

const d = run();
assert.equal(d.qualif, "apparent");
assert.equal(d.qualifLabel, "Défaut apparent de conformité");
assert.equal(d.recev, "couverte");
assert.equal(d.recevLabel, "Probablement couverte par la réception sans réserve");
assert.equal(d.recours, "eteint");
assert.equal(d.recoursLabel, "Probablement éteint");
assert.equal(d.expoMax, 4422.5);
assert.equal(d.expoSiReception, 0);
assert.equal(d.expoProbable, 0);
assert.equal(d.expoMaxLabel, "4 422,50 € HT");
assert.equal(d.expoSiReceptionLabel, "0 € HT");
assert.equal(d.expoProbableLabel, "0 € HT");
assert.equal(S(d), "ok,info,ok,warn,warn,info,ok,warn,ok,ok");
assert.equal(d.nbBad, 0);
assert.equal(d.nbWarn, 3);
assert.equal(d.etat, "warn");
assert.equal(d.verdict, "Défendable, avec 3 points à revoir.");
assert.ok(C(d, "apparence")?.texte.includes("99-12.101"));
assert.ok(C(d, "apparence")?.texte.includes("18-15.012"));
assert.ok(C(d, "transport")?.texte.includes("L. 133-3"));
assert.ok(d.clause.startsWith("Réception. Le client contrôle la marchandise"));
assert.ok(d.clause.includes("dans un délai de 5 jours à compter de sa découverte"));
assert.ok(d.message.startsWith("Objet : votre réclamation sur la livraison"));
assert.ok(d.message.includes("signé sans réserve"));
assert.ok(d.recap.includes("Exposition maximale : 4 422,50 € HT ; si la réception sans réserve est retenue : 0 € HT ; exposition probable : 0 € HT"));
assert.ok(d.recap.includes("pas un conseil juridique"));
assert.ok(d.preuveCharge.startsWith("Le client qui réclame doit prouver l'écart avec la commande (article 1353)"));

const discutable = run({ apparence: "discutable" });
assert.equal(discutable.qualif, "discutable");
assert.equal(discutable.recev, "incertaine");
assert.equal(discutable.expoProbable, 4422.5);
assert.equal(discutable.expoSiReception, 0);
assert.equal(C(discutable, "apparence")?.statut, "warn");
assert.equal(run({ apparence: "discutable", reserves: "precises" }).recev, "ouverte");
const usage = run({ nature: "usage" });
assert.equal(usage.qualif, "cache");
assert.equal(usage.recev, "ouverte");
assert.equal(usage.expoSiReception, 4422.5);
assert.equal(C(usage, "reserves")?.statut, "info");
assert.equal(run({ apparence: "non" }).qualif, "cache");
assert.equal(run({ nature: "avarie" }).qualif, "avarie");
assert.equal(run({ nature: "avarie" }).recev, "ouverte");
assert.equal(run({ nature: "avarie", transport: "aucun" }).qualif, "apparent");
assert.equal(run({ reserves: "generales" }).recev, "incertaine");
assert.equal(C(run({ reserves: "generales" }), "reserves")?.statut, "warn");
assert.equal(run({ reserves: "precises" }).recev, "ouverte");
assert.equal(run({ reserves: "refus" }).recev, "ouverte");
const sansPreuve = run({ preuve: "rien" });
assert.equal(sansPreuve.recev, "incertaine");
assert.equal(C(sansPreuve, "preuve")?.statut, "bad");
assert.equal(sansPreuve.etat, "bad");
assert.ok(sansPreuve.verdict.startsWith("À reprendre avant de répondre au client"));
assert.equal(C(run({ preuve: "bonphotos" }), "preuve")?.statut, "ok");
assert.equal(run({ preuve: "bonphotos" }).recev, "couverte");

for (const contrat of ["international", "consommateur"]) {
  const hors = run({ contrat });
  assert.equal(hors.horschamp, true);
  assert.equal(hors.qualif, "horschamp");
  assert.equal(hors.recev, "horschamp");
  assert.equal(C(hors, "champ")?.statut, "bad");
  assert.ok(hors.verdict.startsWith("Hors du champ de l'outil"));
  assert.ok(hors.message.startsWith("Objet : votre réclamation sur la livraison"));
  assert.equal(hors.message.includes("signé sans réserve"), false);
}
assert.equal(C(run({ contrat: "fabrication" }), "champ")?.statut, "info");

assert.equal(run({ notification: "lrar3" }).recours, "preserve");
assert.equal(C(run({ notification: "lrar3" }), "transport")?.statut, "ok");
assert.equal(run({ notification: "expertise" }).recours, "preserve");
assert.equal(run({ jours: "3" }).recours, "asecuriser");
assert.equal(run({ jours: "4" }).recours, "eteint");
assert.equal(run({ jours: "4", notification: "lrartard" }).recours, "eteint");
assert.equal(run({ jours: "4", reserves: "precises" }).recours, "averifier");
assert.equal(run({ transport: "aucun" }).recours, "sansobjet");
assert.equal(C(run({ transport: "aucun" }), "transport")?.statut, "info");
assert.equal(run({ nature: "usage" }).recours, "sansobjet");
assert.notEqual(run({ nature: "quantite" }).recours, "sansobjet");

assert.equal(C(run({ notification: "aucune" }), "mise")?.statut, "info");
assert.ok(C(run({ notification: "mail" }), "mise")?.texte.includes("article 1226"));
assert.ok(C(run({ notification: "lrar3" }), "mise")?.texte.includes("article 1226"));

const delaiCache = run({ nature: "usage", jours: "800" });
assert.equal(C(delaiCache, "delais")?.statut, "warn");
assert.ok(C(delaiCache, "delais")?.texte.includes("article 1648"));
const delaiCinq = run({ jours: "2000" });
assert.equal(C(delaiCinq, "delais")?.statut, "warn");
assert.ok(C(delaiCinq, "delais")?.texte.includes("L. 110-4"));
assert.equal(C(run({ jours: "800" }), "delais")?.statut, "ok");

const sansClause = run({ clauseJours: "0" });
assert.equal(C(sansClause, "clause")?.statut, "warn");
assert.ok(sansClause.clause.includes("dans un délai de 8 jours à compter de sa découverte"));
assert.ok(sansClause.actions.some((item) => item.includes("clause de réception")));
const clauseNonOpposable = run({ clauseJours: "5", clauseOpposable: "non" });
assert.equal(C(clauseNonOpposable, "clause")?.statut, "warn");
assert.ok(C(clauseNonOpposable, "clause")?.texte.includes("pas été acceptée"));
assert.equal(C(run({ clauseJours: "10", jours: "6" }), "clause")?.statut, "ok");
assert.ok(C(run({ clauseJours: "5", jours: "6" }), "clause")?.texte.includes("article 2254"));
assert.ok(C(run({ clauseJours: "1", clauseOpposable: "non" }), "clause")?.texte.includes("1 jour"));

const utilisee = run({ usage: "oui" });
assert.equal(C(utilisee, "usage")?.statut, "warn");
assert.ok(utilisee.actions.some((item) => item.includes("posée ou transformée")));
const trop = run({ conteste: "20000" });
assert.equal(C(trop, "montant")?.statut, "bad");
assert.equal(trop.etat, "bad");
const annexes = run({ annexe: "9000" });
assert.equal(C(annexes, "montant")?.statut, "warn");
assert.ok(C(annexes, "montant")?.texte.includes("1231-3"));
assert.equal(run({ annexe: "0", conteste: "0" }).expoMax, 0);
const incomplet = run({ prix: "" });
assert.equal(incomplet.incomplet, true);
assert.ok(incomplet.verdict.startsWith("Indiquez le prix"));

const propre = run({
  reserves: "aucune",
  preuve: "bonphotos",
  transport: "aucun",
  notification: "aucune",
  clauseJours: "5",
  jours: "2",
  clauseOpposable: "oui",
  usage: "non",
  annexe: "0",
});
assert.equal(propre.nbBad, 0);
assert.equal(propre.nbWarn, 0);
assert.equal(propre.etat, "ok");
assert.ok(propre.verdict.startsWith("Le dossier est solide"));
const pire = run({ contrat: "vente", preuve: "rien", usage: "oui", conteste: "50000", clauseJours: "0", jours: "9" });
assert.ok(pire.nbBad >= 2);
assert.equal(pire.etat, "bad");

const selectKeys = ["contrat", "transport", "nature", "apparence", "reserves", "notification", "preuve", "usage", "clauseOpposable"];
const sizes = selectKeys.map((key) => Object.keys((LABEL_SETS as Record<string, Record<string, string>>)[key] ?? {}));
const total = sizes.reduce((acc, values) => acc * values.length, 1);
const amounts = [
  {},
  { prix: "0" },
  { conteste: "0", annexe: "0" },
  { conteste: "99999" },
  { annexe: "99999" },
  { jours: "0" },
  { jours: "3" },
  { jours: "4" },
  { jours: "731" },
  { jours: "1826" },
  { clauseJours: "0" },
  { clauseJours: "3", jours: "5" },
  { prix: "1e3" },
  { prix: "abc", conteste: "x" },
  { prix: "1000000000", conteste: "1000000000", annexe: "1000000000" },
];
const BADVAL = /undefined|NaN|Infinity|null|\[object/;
const recoursOk = ["sansobjet", "preserve", "asecuriser", "averifier", "eteint"];
let combos = 0;
for (let rep = 0; rep < amounts.length; rep += 1) {
  for (let i = 0; i < total; i += 1) {
    let rest = i;
    const overrides: Record<string, string> = {};
    for (let j = 0; j < selectKeys.length; j += 1) {
      const values = sizes[j] ?? [];
      overrides[selectKeys[j] ?? ""] = values[rest % values.length] ?? "";
      rest = Math.floor(rest / values.length);
    }
    const res = computeReclamation({ ...DEFAULTS, ...overrides, ...amounts[rep] }) as unknown as Resultat;
    combos += 1;
    assert.equal(res.controles.length, 10);
    assert.equal(res.nbOk + res.nbWarn + res.nbBad + res.nbInfo, 10);
    assert.equal(res.etat, res.nbBad > 0 ? "bad" : res.nbWarn > 0 ? "warn" : "ok");
    assert.ok(["apparent", "discutable", "cache", "avarie", "horschamp"].includes(res.qualif));
    assert.ok(["couverte", "incertaine", "ouverte", "horschamp"].includes(res.recev));
    assert.ok(recoursOk.includes(res.recours));
    assert.ok(res.expoMax >= 0 && res.expoSiReception >= 0 && res.expoProbable >= 0);
    assert.ok(res.expoSiReception <= res.expoMax + 0.001 && res.expoProbable <= res.expoMax + 0.001);
    assert.ok(res.recev !== "couverte" || res.expoProbable === 0);
    assert.ok(res.recev !== "couverte" || res.qualif === "apparent");
    if (overrides.contrat === "international" || overrides.contrat === "consommateur") {
      assert.equal(res.horschamp, true);
      assert.equal(res.recev, "horschamp");
      assert.ok(res.nbBad >= 1);
    }
    assert.ok(res.actions.length >= 2 && res.actions.every((item) => item.length > 20));
    assert.ok(res.clause.startsWith("Réception.") && res.clause.includes("1641 et suivants"));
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
}
assert.equal(combos, total * amounts.length);
assert.ok(combos >= 20000);
