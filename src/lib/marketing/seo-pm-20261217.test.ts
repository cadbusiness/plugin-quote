import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_LIVRAISON_FACTURATION_PARTIELLE,
  BLOG_TOOL_PRESTATIONS_INCLUSES_EXCLUES,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  CLAUSE,
  DATE_IDS,
  DEFAULTS,
  FONCTIONNEL,
  IMPUTATION,
  LABEL_SETS,
  LOTS_DEFAUT,
  N,
  NUM_BOUNDS,
  NUM_IDS,
  ORIGINE,
  SEL_IDS,
  SLUG,
  compute,
  eur,
  formatPct,
  pct,
} from "./calculateur-livraison-facturation-partielle-devis";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "livraison-partielle-facturation-partielle-devis-b2b";
const BLOG_PATH = "/blog/livraison-partielle-facturation-partielle-devis-b2b";
const TOOL_PATH = "/outils/calculateur-livraison-facturation-partielle-devis";
const PRIOR_TOOL = "/outils/verificateur-prestations-incluses-exclues-devis";
const DAY = "2026-12-17";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE =
  "Calculateur de livraison et facturation partielles d'un devis B2B : chiffrer l'échéancier, la trésorerie bloquée et générer la clause";
const TOOL_TEXT =
  "Lots, acompte, délai de paiement et transport : échéancier de facturation partielle, trésorerie bloquée, surcoût de port, clause et message au client.";
const HUB_128 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_127 = "Cent vingt-sept outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

const run = (overrides: Record<string, string> = {}) => compute({ ...DEFAULTS, ...overrides });

assert.equal(SLUG, "calculateur-livraison-facturation-partielle-devis");
assert.equal(BLOG_TOOL_LIVRAISON_FACTURATION_PARTIELLE, TOOL_PATH);
assert.equal(BLOG_TOOL_PRESTATIONS_INCLUSES_EXCLUES, PRIOR_TOOL);
assert.equal(BLOG_POSTS[9]?.slug, BLOG_SLUG);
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
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf("/outils/verificateur-prestations-incluses-exclues-devis"));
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
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/verificateur-prestations-incluses-exclues-devis"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("calculateur-livraison-facturation-partielle-devis"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("calculateur de livraison et facturation partielles d'un devis"));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-livraison-facturation-partielle-devis"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-prestations-incluses-exclues-devis"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_128);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(127), HUB_127);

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
  "1342-4",
  "L. 441-9",
  "L. 441-10",
  "36 000,00",
  "20 160,00",
  "50,75",
  "3 600,00",
  "580",
  "hypothèses d'exemple",
  "/outils/calculateur-livraison-facturation-partielle-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("livraison-partielle-facturation-partielle")).length, 1);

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
  for (const needle of ["livraison_partielle", "facturation_partielle", "reliquat_commande"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/calculateur-livraison-facturation-partielle-devis.ts",
  "src/components/marketing/calculateur-livraison-facturation-partielle-devis-calculator.tsx",
  "src/app/(marketing)/outils/calculateur-livraison-facturation-partielle-devis/page.tsx",
  "src/lib/marketing/seo-pm-20261217.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_128, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "", "blog title");
for (const item of BLOG_FAQ[BLOG_SLUG] ?? []) {
  assertNoDashes(item.q, item.q);
  assertNoDashes(item.a, item.q);
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-livraison-facturation-partielle-devis/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/calculateur-livraison-facturation-partielle-devis-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Quand une commande B2B part en plusieurs livraisons"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 4);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 4);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 3);
for (const href of [
  BLOG_PATH,
  "/blog/acomptes-echeances-devis-b2b",
  "/blog/delai-livraison-penalites-retard-execution-devis-b2b",
  "/blog/exception-inexecution-devis-b2b",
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
assert.ok(componentSrc.includes("Acompte à la commande (% HT)"));
assert.ok(componentSrc.includes("Imputation de l'acompte"));
assert.ok(componentSrc.includes("Délai de paiement (jours date de facture, max 60)"));
assert.ok(componentSrc.includes("Ce que dit le devis"));
assert.ok(componentSrc.includes("Origine du découpage"));
assert.ok(componentSrc.includes("Transport pour 1 livraison groupée (€ HT)"));
assert.ok(componentSrc.includes("Transport par livraison partielle (€ HT)"));
assert.ok(componentSrc.includes("Les lots de livraison"));
assert.ok(componentSrc.includes("Le résultat"));
assert.ok(componentSrc.includes("Trésorerie exposée si facturation bloquée"));
assert.ok(componentSrc.includes("Décalage moyen pondéré"));
assert.ok(componentSrc.includes("Surcoût de transport estimé"));
assert.ok(componentSrc.includes("Échéancier lot par lot"));
assert.ok(componentSrc.includes("Récapitulatif"));
assert.ok(componentSrc.includes("Clause de livraison et facturation partielles à adapter"));
assert.ok(componentSrc.includes("Message au client pour proposer la livraison partielle"));
assert.ok(componentSrc.includes("Mode de calcul et textes lus"));
assert.ok(componentSrc.includes("Valeurs par défaut : hypothèses d'exemple (devis de 36 000 € HT en 3 lots), pas un dossier réel."));
assert.ok(componentSrc.includes("Laissez le nom vide, le montant à 0 et la date vide"));
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-livraison-facturation-partielle-devis.ts"), "utf8");
for (const label of [
  "Au prorata de chaque lot (recommandé)",
  "Sur la dernière facture",
  "Devis muet sur la livraison et la facturation partielles",
  "Livraison et facturation partielles autorisées par le devis",
  "Rupture ou délai fabricant côté fournisseur",
  "Oui, utilisable seul",
]) {
  assert.ok(libSrc.includes(label), label);
}

assert.equal(N, 6);
assert.deepEqual(IMPUTATION, {
  prorata: "Au prorata de chaque lot (recommandé)",
  dernier: "Sur la dernière facture",
  premier: "Sur la première facture",
});
assert.deepEqual(CLAUSE, {
  muet: "Devis muet sur la livraison et la facturation partielles",
  liv_seule: "Livraison partielle évoquée, mais rien sur la facturation",
  oui: "Livraison et facturation partielles autorisées par le devis",
});
assert.deepEqual(ORIGINE, {
  fournisseur: "Rupture ou délai fabricant côté fournisseur",
  client: "Demande du client (site ou chantier par tranches)",
});
assert.deepEqual(FONCTIONNEL, { oui: "Oui, utilisable seul", non: "Non, incomplet sans le reste" });
assert.equal(Object.keys(LABEL_SETS).length, 4);
assert.equal(SEL_IDS.length, 9);
assert.equal(NUM_IDS.length, 10);
assert.equal(DATE_IDS.length, 6);
assert.deepEqual(NUM_BOUNDS.acomptePct, [0, 100, "30"]);
assert.deepEqual(NUM_BOUNDS.delaiJours, [0, 60, "45"]);
assert.deepEqual(NUM_BOUNDS.ht1, [0, 100000000, "18000"]);
assert.equal(LOTS_DEFAUT.length, 6);
assert.equal(eur(2016000), "20 160,00 €");
assert.equal(eur(0), "0,00 €");
assert.equal(eur(-360000), "-3 600,00 €");
assert.equal(pct(80), "80,00 %");
assert.equal(formatPct(33.33), "33,33 %");
assert.equal(formatPct(12.5), "12,5 %");
assert.equal(formatPct(30), "30 %");
assert.equal(formatPct(33.33).includes("."), false);
assert.equal(formatPct(12.5).includes("."), false);

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.totalC, 3600000);
assert.equal(d.acompteTotalC, 1080000);
assert.equal(d.soldeTotalC, 2520000);
assert.equal(d.bloqueC, 2016000);
assert.equal(d.decalMoyen, 50.75);
assert.equal(d.surcoutPortC, 58000);
assert.equal(d.verdict.niveau, "bad");
assert.equal(d.hasNeg, false);
assert.equal(d.lignes?.length, 3);
assert.equal(d.lignes?.[0]?.netC, 1260000);
assert.equal(d.lignes?.[0]?.echIso, "2027-01-14");
assert.equal(d.lignes?.[0]?.decalJ, 56);
assert.equal(d.lignes?.[1]?.netC, 756000);
assert.equal(d.lignes?.[1]?.echIso, "2027-01-28");
assert.equal(d.lignes?.[1]?.decalJ, 42);
assert.equal(d.lignes?.[2]?.netC, 504000);
assert.equal(d.lignes?.[2]?.echIso, "2027-03-11");
assert.equal(d.lignes?.[2]?.decalJ, 0);
assert.ok((d.resume ?? "").includes("20 160,00 € HT"));
assert.ok((d.resume ?? "").includes("50,75 jours"));
assert.ok((d.clause ?? "").includes("Livraisons et facturations partielles."));
assert.ok((d.message ?? "").startsWith("Bonjour,"));
for (const text of [d.verdict.texte, d.resume ?? "", d.clause ?? "", d.message ?? "", d.portQui ?? ""]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

assert.equal(run({ clause: "oui" }).verdict.niveau, "ok");
assert.equal(run({ clause: "liv_seule" }).verdict.niveau, "warn");

const rNeg = run({ clause: "oui", imputation: "dernier" });
assert.equal(rNeg.ok, true);
assert.equal(rNeg.hasNeg, true);
assert.equal(rNeg.lignes?.[2]?.netC, -360000);
assert.equal(rNeg.verdict.niveau, "bad");

const rNonF = run({ clause: "oui", fonc1: "non" });
assert.equal(rNonF.ok, true);
assert.equal(rNonF.hasNonFonc, true);
assert.equal(rNonF.verdict.niveau, "warn");

const rCli = run({ clause: "oui", origine: "client" });
assert.ok((rCli.portQui ?? "").includes("imputable au client"));
assert.ok((rCli.clause ?? "").includes("demandé par le client"));

assert.equal(run({ delaiJours: "61" }).ok, false);
assert.equal(run({ delaiJours: "30.5" }).ok, false);
assert.equal(run({ acomptePct: "105" }).ok, false);
assert.equal(run({ date1: "2026-02-30" }).ok, false);
const empty: Record<string, string> = { ...DEFAULTS };
for (let i = 1; i <= 6; i++) {
  empty["nom" + i] = "";
  empty["ht" + i] = "0";
  empty["date" + i] = "";
}
assert.equal(compute(empty).ok, false);

const rProto = run({ clause: "constructor", imputation: "toString", origine: "__proto__" });
assert.equal(rProto.ok, true);
assert.equal(rProto.v?.clause, "muet");
assert.equal(rProto.v?.imputation, "prorata");
assert.equal(rProto.v?.origine, "fournisseur");
for (const k of ["toString", "valueOf", "hasOwnProperty", "__proto__", "isPrototypeOf"]) {
  const pk = run({ clause: k, imputation: k, origine: k, fonc1: k });
  assert.equal(pk.v?.clause, "muet", k);
  assert.equal(pk.v?.imputation, "prorata", k);
  assert.equal(pk.v?.origine, "fournisseur", k);
}

assert.equal(run({ ht1: "18000,50" }).ok, true);
assert.equal(run({ portUnique: "1000000", portParLot: "0" }).surcoutPortC, 0);
assert.equal(run({ nom4: "Lot 4", ht4: "1000", date4: "2027-02-01" }).lignes?.length, 4);

for (const taux of ["12.5", "33.33"]) {
  const affiche = taux.replace(".", ",") + " %";
  for (const imputation of ["prorata", "premier", "dernier"]) {
    const rTaux = run({ acomptePct: taux, imputation, clause: "oui" });
    assert.equal(rTaux.ok, true, taux + " " + imputation);
    for (const text of [rTaux.resume ?? "", rTaux.clause ?? "", rTaux.message ?? ""]) {
      assert.ok(text.includes(affiche), imputation + " " + taux + " missing " + affiche);
      assert.equal(text.includes(taux), false, imputation + " " + taux + " still has a decimal point");
      assert.equal(text.includes(taux + " %"), false, imputation + " " + taux + " still shows a dotted percent");
    }
  }
}
assert.ok((d.resume ?? "").includes("Acompte (30 %) :"));
assert.ok((d.clause ?? "").includes("L'acompte de 30 %"));
assert.ok((d.message ?? "").includes("acompte de 30 %"));

function lotsInactifs(depuis: number): Record<string, string> {
  const out: Record<string, string> = {};
  for (let i = depuis; i <= N; i++) {
    out["nom" + i] = "";
    out["ht" + i] = "0";
    out["date" + i] = "";
  }
  return out;
}

const rReport = run({
  clause: "oui",
  imputation: "premier",
  acomptePct: "30",
  nom1: "Lot 1",
  ht1: "5000",
  date1: "2026-11-30",
  nom2: "Lot 2",
  ht2: "18000",
  date2: "2026-12-14",
  ...lotsInactifs(3),
});
assert.equal(rReport.ok, true);
assert.equal(rReport.totalC, 2300000);
assert.equal(rReport.acompteTotalC, 690000);
assert.equal(rReport.soldeTotalC, 1610000);
assert.equal(rReport.hasNeg, false);
assert.equal(rReport.lignes?.length, 2);
assert.equal(rReport.lignes?.[0]?.impC, 500000);
assert.equal(rReport.lignes?.[0]?.netC, 0);
assert.equal(eur(rReport.lignes?.[0]?.netC ?? -1), "0,00 €");
assert.equal(rReport.lignes?.[1]?.impC, 190000);
assert.equal(eur(rReport.lignes?.[1]?.impC ?? -1), "1 900,00 €");
assert.equal(rReport.lignes?.[1]?.netC, 1610000);
assert.ok((rReport.message ?? "").includes("0,00 € HT"));
assert.equal((rReport.verdict.texte ?? "").includes("facture négative"), false);
{
  const lignes = rReport.lignes ?? [];
  const sumImp = lignes.reduce((sum, ligne) => sum + ligne.impC, 0);
  const sumNet = lignes.reduce((sum, ligne) => sum + ligne.netC, 0);
  assert.equal(sumImp, rReport.acompteTotalC);
  assert.equal(sumNet, rReport.soldeTotalC);
  assert.equal(sumImp + sumNet, rReport.totalC);
}

const rSuite = run({
  clause: "oui",
  imputation: "premier",
  acomptePct: "30",
  nom1: "Lot 1",
  ht1: "2000",
  date1: "2026-11-30",
  nom2: "Lot 2",
  ht2: "1500",
  date2: "2026-12-14",
  nom3: "Lot 3",
  ht3: "19500",
  date3: "2027-01-25",
  ...lotsInactifs(4),
});
assert.equal(rSuite.ok, true);
assert.equal(rSuite.acompteTotalC, 690000);
assert.equal(rSuite.hasNeg, false);
assert.equal(rSuite.lignes?.[0]?.netC, 0);
assert.equal(rSuite.lignes?.[0]?.impC, 200000);
assert.equal(rSuite.lignes?.[1]?.netC, 0);
assert.equal(rSuite.lignes?.[1]?.impC, 150000);
assert.equal(rSuite.lignes?.[2]?.impC, 340000);
assert.equal(rSuite.lignes?.[2]?.netC, 1610000);
{
  const lignes = rSuite.lignes ?? [];
  const sumImp = lignes.reduce((sum, ligne) => sum + ligne.impC, 0);
  const sumNet = lignes.reduce((sum, ligne) => sum + ligne.netC, 0);
  assert.equal(sumImp, rSuite.acompteTotalC);
  assert.equal(sumNet, rSuite.soldeTotalC);
  assert.equal(sumImp + sumNet, rSuite.totalC);
}

const rPremierLarge = run({ clause: "oui", imputation: "premier" });
assert.equal(rPremierLarge.ok, true);
assert.equal(rPremierLarge.hasNeg, false);
assert.equal(rPremierLarge.lignes?.[0]?.impC, 1080000);
assert.equal(rPremierLarge.lignes?.[1]?.impC, 0);
assert.equal(rPremierLarge.lignes?.[2]?.impC, 0);
{
  const lignes = rPremierLarge.lignes ?? [];
  const sumImp = lignes.reduce((sum, ligne) => sum + ligne.impC, 0);
  const sumNet = lignes.reduce((sum, ligne) => sum + ligne.netC, 0);
  assert.equal(sumImp, rPremierLarge.acompteTotalC);
  assert.equal(sumNet, rPremierLarge.soldeTotalC);
}

console.log("seo pm 2026-12-17 tests ok");
