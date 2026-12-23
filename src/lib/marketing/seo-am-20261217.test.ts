import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_PRESTATIONS_INCLUSES_EXCLUES,
  BLOG_TOOL_PREUVE_FACTURE_NON_CONTESTEE,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  CAT_LABELS,
  CONTRAT,
  DATE_IDS,
  DEFAULTS,
  DEMANDE,
  ETAT,
  LABEL_SETS,
  N,
  NUM_BOUNDS,
  NUM_IDS,
  POSTES_DEFAUT,
  SEL_IDS,
  SLUG,
  compute,
  eur,
  pct,
} from "./verificateur-prestations-incluses-exclues-devis";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_LIMITES = "limites-de-fourniture-prestations-incluses-exclues-devis-b2b";
const BLOG_AUTOFACT = "autofacturation-facture-emise-par-le-client-mandat-mention-devis-b2b";
const BLOG_LIMITES_PATH = "/blog/limites-de-fourniture-prestations-incluses-exclues-devis-b2b";
const BLOG_AUTOFACT_PATH = "/blog/autofacturation-facture-emise-par-le-client-mandat-mention-devis-b2b";
const TOOL_PATH = "/outils/verificateur-prestations-incluses-exclues-devis";
const PRIOR_TOOL = "/outils/verificateur-preuve-facture-non-contestee-silence-client";
const DAY = "2026-12-17";
const DAY_PATHS = [BLOG_LIMITES_PATH, BLOG_AUTOFACT_PATH, TOOL_PATH];
const TOOL_TITLE =
  "Vérificateur des prestations incluses et exclues d'un devis : repérer les postes flous, chiffrer ce qui est en jeu et préparer la liste des limites de fourniture";
const TOOL_TEXT =
  "Jusqu'à dix postes, demande du client et mention du devis : classement des postes, montant exposé, clause de limites de fourniture et message au client.";
const HUB_127 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_126 = "Cent vingt-six outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

const run = (overrides: Record<string, string> = {}) => compute({ ...DEFAULTS, ...overrides });

assert.equal(SLUG, "verificateur-prestations-incluses-exclues-devis");
assert.equal(BLOG_TOOL_PRESTATIONS_INCLUSES_EXCLUES, TOOL_PATH);
assert.equal(BLOG_TOOL_PREUVE_FACTURE_NON_CONTESTEE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[10]?.slug, BLOG_LIMITES);
assert.equal(BLOG_POSTS[11]?.slug, BLOG_AUTOFACT);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_LIMITES)?.tags, ["catalogue", "funnel"]);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_AUTOFACT)?.tags, ["funnel", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_LIMITES)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_AUTOFACT)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_LIMITES)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_AUTOFACT)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_LIMITES)?.readingMinutes, 29);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_AUTOFACT)?.readingMinutes, 22);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_LIMITES)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_AUTOFACT)?.publishedAt, DAY);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_LIMITES)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_AUTOFACT)?.pinned, false);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_LIMITES)?.path, BLOG_LIMITES_PATH);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_AUTOFACT)?.path, BLOG_AUTOFACT_PATH);
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_LIMITES)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.ok(BLOG_POSTS.find((post) => post.slug === BLOG_AUTOFACT)?.tags.every((tag) => BLOG_TAG_DEFS.some((def) => def.slug === tag)));
assert.equal(BLOG_FAQ[BLOG_LIMITES]?.length, 10);
assert.equal(BLOG_FAQ[BLOG_AUTOFACT]?.length, 10);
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
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_LIMITES_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === BLOG_AUTOFACT_PATH)?.priority, 0.8);
assert.equal(MARKETING_ROUTES.find((route) => route.path === TOOL_PATH)?.priority, 0.7);
assert.ok(paths.indexOf(BLOG_LIMITES_PATH) > paths.indexOf("/outils/verificateur-preuve-facture-non-contestee-silence-client"));
assert.ok(paths.indexOf(BLOG_AUTOFACT_PATH) > paths.indexOf(BLOG_LIMITES_PATH));
assert.ok(paths.indexOf(TOOL_PATH) > paths.indexOf(BLOG_AUTOFACT_PATH));

const sitemapSrc = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8");
assert.ok(sitemapSrc.includes("CONTENT_LASTMOD"));
for (const path of DAY_PATHS) {
  assert.match(sitemapSrc, new RegExp(`"${path}": "${DAY}"`));
  const entry = sitemap().find((item) => item.url === `https://www.quotebuilder.co${path}`);
  assert.ok(entry, `sitemap missing ${path}`);
  assert.equal(entry?.lastModified, DAY);
}

const llms = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
const limitesTitle = BLOG_POSTS.find((post) => post.slug === BLOG_LIMITES)?.title ?? "";
const autofactTitle = BLOG_POSTS.find((post) => post.slug === BLOG_AUTOFACT)?.title ?? "";
assert.ok(llms.includes(`${limitesTitle} : https://www.quotebuilder.co${BLOG_LIMITES_PATH}`));
assert.ok(llms.includes(`${autofactTitle} : https://www.quotebuilder.co${BLOG_AUTOFACT_PATH}`));
assert.ok(llms.includes(`${TOOL_TITLE} : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_LIMITES_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/verificateur-preuve-facture-non-contestee-silence-client"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_AUTOFACT_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_LIMITES_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_AUTOFACT_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-prestations-incluses-exclues-devis"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur des prestations incluses et exclues d'un devis"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-prestations-incluses-exclues-devis"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-preuve-facture-non-contestee-silence-client"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_127);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(126), HUB_126);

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

assertBlog(BLOG_LIMITES, [
  "1103",
  "1112-1",
  "1188",
  "1194",
  "18 400,00",
  "3 730",
  "20,27",
  "20 930",
  "hypothèses d'exemple",
  "/outils/verificateur-prestations-incluses-exclues-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);
assertBlog(BLOG_AUTOFACT, [
  "289",
  "Autofacturation",
  "24 600,00",
  "23 903,00",
  "697,00",
  "836,40",
  "hypothèses d'exemple",
  "/outils/verificateur-prestations-incluses-exclues-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_LIMITES}.md`)), true);
assert.equal(existsSync(join(blogDir, `${BLOG_AUTOFACT}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("limites-de-fourniture-prestations-incluses-exclues")).length, 1);
assert.equal(blogFiles.filter((name) => name.includes("autofacturation-facture-emise-par-le-client")).length, 1);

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
  for (const needle of ["limites_de_fourniture", "autofacturation", "autofacture", "prestations_incluses"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/verificateur-prestations-incluses-exclues-devis.ts",
  "src/components/marketing/verificateur-prestations-incluses-exclues-devis-calculator.tsx",
  "src/app/(marketing)/outils/verificateur-prestations-incluses-exclues-devis/page.tsx",
  "src/lib/marketing/seo-am-20261217.test.ts",
  `src/content/blog/${BLOG_LIMITES}.md`,
  `src/content/blog/${BLOG_AUTOFACT}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_127, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_LIMITES)?.title ?? "", "blog title 1");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_AUTOFACT)?.title ?? "", "blog title 2");
for (const slug of [BLOG_LIMITES, BLOG_AUTOFACT]) {
  for (const item of BLOG_FAQ[slug] ?? []) {
    assertNoDashes(item.q, item.q);
    assertNoDashes(item.a, item.q);
  }
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-prestations-incluses-exclues-devis/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-prestations-incluses-exclues-devis-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Un devis qui dit fourniture et pose"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 1);
assert.equal((componentSrc.match(/<RadioGroup/g) ?? []).length, 3);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 3);
for (const href of [
  BLOG_LIMITES_PATH,
  BLOG_AUTOFACT_PATH,
  "/blog/travaux-supplementaires-avenant-devis-b2b",
  "/blog/obligation-moyens-resultat-devis-b2b",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Textes lus le 17 décembre 2026"));
assert.ok(componentSrc.includes("Montant du devis (€ HT)"));
assert.ok(componentSrc.includes("Type de contrat"));
assert.ok(componentSrc.includes("options={ETAT}"));
assert.ok(componentSrc.includes("options={CONTRAT}"));
assert.ok(componentSrc.includes("Les postes"));
assert.ok(componentSrc.includes("Le résultat"));
assert.ok(componentSrc.includes("Montant exposé (risque fort et moyen)"));
assert.ok(componentSrc.includes("Dont postes demandés par le client et pas écrits clairement"));
assert.ok(componentSrc.includes("Part du devis"));
assert.ok(componentSrc.includes("Le contrôle poste par poste"));
assert.ok(componentSrc.includes("Récapitulatif"));
assert.ok(componentSrc.includes("La clause de limites de fourniture à adapter"));
assert.ok(componentSrc.includes("Le message pour clarifier avec le client"));
assert.ok(componentSrc.includes("Comment le doute s'interprète"));
assert.ok(componentSrc.includes("Mode de calcul"));
assert.ok(componentSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(componentSrc.includes("Effacez le nom et mettez le coût à 0"));
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/verificateur-prestations-incluses-exclues-devis.ts"), "utf8");
for (const label of [
  "Contrat de gré à gré (négocié)",
  "Contrat d'adhésion (conditions non négociables proposées par une partie)",
  "Formule vague (installation complète, ensemble terminé, etc.)",
  "le juge cherchera la commune intention (article 1188)",
]) {
  assert.ok(libSrc.includes(label), label);
}

assert.equal(N, 10);
assert.deepEqual(DEMANDE, { oui: "Demandée par le client", non: "Pas demandée", inconnu: "On ne sait pas" });
assert.deepEqual(ETAT, {
  inclus: "Écrite comme incluse",
  exclu: "Écrite comme exclue",
  absent: "Pas écrite du tout",
  vague: "Formule vague (installation complète, ensemble terminé, etc.)",
});
assert.deepEqual(CONTRAT, {
  gre: "Contrat de gré à gré (négocié)",
  adhesion: "Contrat d'adhésion (conditions non négociables proposées par une partie)",
  inconnu: "On ne sait pas",
});
assert.deepEqual(CAT_LABELS, { inclus: "Inclus", exclu: "Exclu", fort: "Risque fort", moyen: "Risque moyen", faible: "Risque faible" });
assert.equal(Object.keys(LABEL_SETS).length, 1);
assert.equal(SEL_IDS.length, 21);
assert.equal(NUM_IDS.length, 11);
assert.deepEqual(DATE_IDS, []);
assert.deepEqual(NUM_BOUNDS.montant, [0, 100000000, "18400"]);
assert.deepEqual(NUM_BOUNDS.cout4, [0, 100000000, "640"]);
assert.equal(POSTES_DEFAUT.length, 10);
assert.equal(eur(373000), "3 730,00 €");
assert.equal(eur(0), "0,00 €");
assert.equal(pct(2027), "20,27 %");

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.nbPostes, 10);
assert.deepEqual(
  d.lignes.map((row) => row.cat),
  ["inclus", "inclus", "fort", "fort", "fort", "fort", "fort", "faible", "faible", "exclu"],
);
assert.equal(d.fortC, 373000);
assert.equal(d.faibleC, 123000);
assert.equal(d.moyenC, 0);
assert.equal(d.exposeC, 373000);
assert.equal(d.partBp, 2027);
assert.equal(d.nbFort, 5);
assert.equal(d.nbFaible, 2);
assert.equal(d.nbInclus, 2);
assert.equal(d.nbExclu, 1);
assert.equal(d.verdict.niveau, "bad");
assert.equal(
  d.verdict.texte,
  "5 postes demandés par le client ne sont ni inclus ni exclu clairement dans le devis : 3 730,00 € HT en jeu sur ces postes.",
);
assert.ok((d.resume ?? "").includes("3 730,00 € HT, soit 20,27 % du devis"));
assert.ok((d.clause ?? "").includes("Sont compris dans le prix : Fourniture et pose du rayonnage ; Plans d'implantation."));
assert.ok((d.clause ?? "").includes("Ne sont pas compris : Formation des magasiniers, sauf"));
assert.ok((d.message ?? "").startsWith("Bonjour,"));
assert.ok((d.interpretation ?? "").startsWith("Contrat de gré à gré"));
for (const text of [d.verdict.texte, d.resume ?? "", d.clause ?? "", d.message ?? "", d.interpretation ?? "", ...d.lignes.map((row) => row.note)]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

assert.ok((run({ contrat: "adhesion" }).interpretation ?? "").startsWith("Contrat d'adhésion"));
assert.ok((run({ contrat: "inconnu" }).interpretation ?? "").startsWith("Type de contrat inconnu"));

const clair: Record<string, string> = {};
for (let i = 1; i <= 10; i++) clair["etat" + i] = i % 2 ? "inclus" : "exclu";
assert.equal(run(clair).verdict.niveau, "ok");
assert.equal(run(clair).exposeC, 0);

const faible: Record<string, string> = {};
for (let i = 1; i <= 10; i++) {
  faible["etat" + i] = "absent";
  faible["dem" + i] = "non";
}
assert.equal(run(faible).verdict.niveau, "warn");

const moyen: Record<string, string> = {};
for (let i = 1; i <= 10; i++) {
  moyen["etat" + i] = "vague";
  moyen["dem" + i] = "inconnu";
}
const rm = run(moyen);
assert.equal(rm.verdict.niveau, "warn");
assert.equal(rm.faibleC, 0);
assert.ok((rm.moyenC ?? 0) > 0 && rm.exposeC === rm.moyenC);

const un: Record<string, string> = {};
for (let i = 1; i <= 10; i++) un["etat" + i] = "inclus";
un.etat4 = "absent";
assert.equal(run(un).verdict.texte, "1 poste demandé par le client n'est ni inclus ni exclu clairement dans le devis : 640,00 € HT en jeu sur ces postes.");

const vide: Record<string, string> = { montant: "0", contrat: "gre" };
for (let i = 1; i <= 10; i++) {
  vide["nom" + i] = "";
  vide["dem" + i] = "inconnu";
  vide["etat" + i] = "absent";
  vide["cout" + i] = "0";
}
const rv = compute(vide);
assert.equal(rv.nbPostes, 0);
assert.equal(rv.verdict.niveau, "neutral");
assert.equal(rv.partBp, null);
assert.equal(compute({ ...vide, montant: "1000", dem1: "oui" }).lignes[0]?.nom, "Poste 1");
assert.equal(compute({ ...vide, montant: "1000", dem1: "oui" }).lignes[0]?.cat, "fort");
assert.equal(compute({ ...vide, montant: "1000", dem1: "non" }).lignes[0]?.cat, "faible");
assert.equal(compute({ ...vide, montant: "1000", cout1: "12" }).lignes[0]?.cat, "moyen");
assert.equal(compute({ ...vide, montant: "1000", etat1: "vague" }).lignes[0]?.cat, "moyen");

assert.equal(run({ montant: "0" }).partBp, null);
const vg = run({ cout4: "640,50", montant: "18400,25" });
assert.equal(vg.fortC, 373050);
assert.equal(vg.montantC, 1840025);

const p1 = { ...vide, montant: "3", nom1: "A", dem1: "oui", cout1: "1" };
assert.equal(compute(p1).partBp, 3333);
assert.equal(compute({ ...p1, cout1: "2" }).partBp, 6667);
assert.equal(compute({ ...p1, montant: "20000", cout1: "1" }).partBp, 1);

assert.equal(run({ montant: "100000000", cout4: "100000000" }).ok, true);
for (const bad of [
  { montant: "" },
  { montant: "abc" },
  { montant: "-1" },
  { montant: "100000000.01" },
  { cout1: "" },
  { cout2: "x" },
  { cout3: "-0.5" },
  { cout10: "100000000.01" },
] as Array<Record<string, string>>) {
  const invalid = run(bad);
  assert.equal(invalid.ok, false, JSON.stringify(bad));
  assert.equal(invalid.verdict.niveau, "bad");
  assert.equal(BAD.test(invalid.verdict.texte), false);
}

const inc = run({ dem4: "zzz", etat5: "constructor", contrat: "constructor" });
assert.equal(inc.ok, true);
assert.equal(inc.v?.contrat, "gre");
assert.equal(inc.lignes[3]?.dem, "inconnu");
assert.equal(inc.lignes[3]?.cat, "moyen");
assert.equal(inc.lignes[4]?.etat, "absent");
for (const k of ["toString", "valueOf", "hasOwnProperty", "__proto__", "isPrototypeOf"]) {
  const pk = run({ dem4: k, etat5: k, contrat: k });
  assert.equal(pk.v?.contrat, "gre", k);
  assert.equal(pk.lignes[3]?.dem, "inconnu", k);
  assert.equal(pk.lignes[4]?.etat, "absent", k);
}
