import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_ECHEANCIER_ESSAIS_RECEPTION_EQUIPEMENT,
  BLOG_TOOL_REGIME_MACHINE_2027,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  DATE_IDS,
  DEFAULTS,
  LABEL_SETS,
  NUM_BOUNDS,
  NUM_IDS,
  SEL_IDS,
  SLUG,
  STATUT_LABELS,
  addYears,
  computeRegime,
  fmtDate,
  fmtEur,
  fmtJours,
  fmtPct,
  normalize,
  toDay,
} from "./verificateur-regime-machine-directive-reglement-2027";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "machine-vendue-entreprise-marquage-ce-declaration-conformite-notice-reglement-machines-2027-devis-b2b";
const BLOG_PATH = "/blog/machine-vendue-entreprise-marquage-ce-declaration-conformite-notice-reglement-machines-2027-devis-b2b";
const TOOL_PATH = "/outils/verificateur-regime-machine-directive-reglement-2027";
const PRIOR_TOOL = "/outils/calculateur-echeancier-essais-reception-equipement";
const DAY = "2026-12-11";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE =
  "Vérificateur du régime applicable à une machine vendue : directive 2006/42/CE ou règlement (UE) 2023/1230, date de première livraison et documents à fournir";
const TOOL_TEXT =
  "Date de première livraison, rôle et report : texte applicable, franchissement du 20 janvier 2027, surcoût de dossier, documents et clause du devis.";
const HUB_120 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_119 = "Cent dix-neuf outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; label: string; statut: string; texte: string };
type Resultat = {
  ok: boolean;
  regime?: string;
  regimeLabel?: string;
  jourLivraison?: string;
  ecartSeuil?: number;
  report: number | null;
  franchit?: boolean;
  inverse?: boolean;
  iniLabel?: string | null;
  cout1?: number;
  cout2?: number;
  surcout?: number;
  pctPrix: number | null;
  margeEur?: number;
  pctMarge: number | null;
  totalAvenant?: number;
  margeApres?: number;
  ecartOptions: number | null;
  pctAvance?: number | null;
  semaines: number | null;
  penPctEff?: number | null;
  penEur: number | null;
  totalFournisseur?: number | null;
  pctFournisseur?: number | null;
  l4311Label?: string;
  conservLabel?: string;
  conservOk?: boolean;
  cmdAvantSeuil?: number | null;
  procedure?: string;
  documents: string[];
  controles: Controle[];
  verdict: { niveau: string; texte: string };
  clause?: string;
  message?: string;
  recap?: string;
  erreurs?: string[];
  entree: Record<string, unknown>;
};

const run = (overrides: Record<string, string> = {}) => computeRegime({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}

assert.equal(SLUG, "verificateur-regime-machine-directive-reglement-2027");
assert.equal(BLOG_TOOL_REGIME_MACHINE_2027, TOOL_PATH);
assert.equal(BLOG_TOOL_ECHEANCIER_ESSAIS_RECEPTION_EQUIPEMENT, PRIOR_TOOL);
assert.equal(BLOG_POSTS[21]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["funnel", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 50);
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
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf("/outils/calculateur-echeancier-essais-reception-equipement"));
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
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/calculateur-echeancier-essais-reception-equipement"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-regime-machine-directive-reglement-2027"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur du régime applicable à une machine vendue"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-regime-machine-directive-reglement-2027"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-echeancier-essais-reception-equipement"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_120);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(119), HUB_119);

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
  "2023/1230",
  "2006/42/CE",
  "20 janvier 2027",
  "rectificatif du 4 juillet 2023",
  "16 jours",
  "sept jours avant",
  "L4311-5",
  "21/05027",
  "96 000 € HT",
  "4 770 € HT",
  "hypothèses d'exemple",
  "/outils/verificateur-regime-machine-directive-reglement-2027",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("machine-vendue-entreprise-marquage-ce")).length, 1);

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
  for (const needle of ["regime_applicable", "organisme_notifie", "l4311", "declaration_ue"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/verificateur-regime-machine-directive-reglement-2027.ts",
  "src/components/marketing/verificateur-regime-machine-directive-reglement-2027-calculator.tsx",
  "src/app/(marketing)/outils/verificateur-regime-machine-directive-reglement-2027/page.tsx",
  "src/lib/marketing/seo-pm-20261211.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_120, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "", "blog title");
for (const item of BLOG_FAQ[BLOG_SLUG] ?? []) {
  assertNoDashes(item.q, item.q);
  assertNoDashes(item.a, item.q);
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-regime-machine-directive-reglement-2027/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-regime-machine-directive-reglement-2027-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Le règlement (UE) 2023/1230 sur les machines s'applique à partir du 20 janvier 2027"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("le guide de la Commission n'a pas été lu"));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 9);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 7);
assert.equal((componentSrc.match(/<DateField/g) ?? []).length, 3);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const href of [
  BLOG_PATH,
  "/blog/garantie-vices-caches-sav-devis-b2b",
  "/outils/calculateur-penalites-retard-livraison",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Textes lus le 11 décembre 2026"));
for (const label of [
  "Ce que vous vendez",
  "Objet de la vente",
  "Votre rôle",
  "Catégorie dans l'annexe I du règlement",
  "Machine connectée ou avec logiciel de sécurité",
  "Forme de la notice",
  "Langue de la notice remise",
  "Les dates",
  "Date de la commande",
  "Date de livraison d'origine (vide si pas de report)",
  "Date de première livraison prévue",
  "Cause du report",
  "Les montants (hypothèses d'exemple)",
  "Prix du contrat (€ HT)",
  "Marge visée (% du prix)",
  "Heures de dossier technique et notice",
  "Taux horaire correspondant (€)",
  "Heures de revue du logiciel et des accès",
  "Coût pour tenir la date d'origine (€ HT)",
  "Pénalité de retard (% du prix par semaine entamée)",
  "Plafond des pénalités (% du prix)",
  "Le résultat",
  "Texte applicable à la date de livraison",
  "Jour de la livraison",
  "Écart avec le 20 janvier 2027",
  "Report franchit le 20 janvier 2027",
  "Écart de report",
  "Surcoût de mise en conformité",
  "Part du prix",
  "Part de la marge",
  "Total du contrat avec avenant",
  "Tenir la date d'origine, par rapport à l'avenant",
  "Pénalités si le report vient du fournisseur",
  "Fin du délai de l'article L4311-5",
  "Conservation des documents jusqu'au",
  "Le contrôle point par point",
  "Les documents à remettre",
  "La clause à reprendre dans votre devis",
  "Le message au client",
  "Récapitulatif",
  "Annexe I, partie B (presses, plieuses, injection, protections de détection...)",
  "Annexe I, partie A (ponts élévateurs, systèmes à apprentissage automatique de sécurité...)",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Conforme au texte", warn: "À revoir", bad: "Problème", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 19);
assert.equal(Object.keys(LABEL_SETS).length, 7);
assert.equal(NUM_IDS.length, 9);
assert.equal(SEL_IDS.length, 7);
assert.deepEqual(DATE_IDS, ["dateCommande", "dateInitiale", "dateLivraison"]);
assert.deepEqual(NUM_BOUNDS.prix, [0, 100000000, "96000"]);
assert.deepEqual(NUM_BOUNDS.marge, [0, 100, "18"]);
assert.deepEqual(NUM_BOUNDS.penCap, [0, 100, "10"]);
assert.equal(fmtEur(4770), "4\u202f770,00 €");
assert.equal(fmtPct(4.97), "4,97 %");
assert.equal(fmtJours(1), "1 jour");
assert.equal(fmtJours(23), "23 jours");
assert.equal((toDay("2027-01-20") ?? 0) - (toDay("2027-01-19") ?? 0), 1);
assert.equal(toDay("2028-02-30"), null);
assert.equal(toDay("2027-02-29"), null);
assert.equal(toDay(""), null);
assert.equal(fmtDate(toDay("2027-01-20") ?? 0), "mercredi 20 janvier 2027");
assert.equal(fmtDate(toDay("2027-01-19") ?? 0), "mardi 19 janvier 2027");
assert.equal(fmtDate(toDay("2027-02-01") ?? 0), "lundi 1er février 2027");
assert.equal(fmtDate(addYears(toDay("2028-02-29") ?? 0, 1)), "mercredi 28 février 2029");

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.regime, "reglement");
assert.equal(d.jourLivraison, "vendredi 5 février 2027");
assert.equal(d.ecartSeuil, 16);
assert.equal(d.report, 23);
assert.equal(d.franchit, true);
assert.equal(d.iniLabel, "mercredi 13 janvier 2027");
assert.equal(d.cout1, 3230);
assert.equal(d.cout2, 1540);
assert.equal(d.surcout, 4770);
assert.equal(d.pctPrix, 4.97);
assert.equal(d.margeEur, 17280);
assert.equal(d.pctMarge, 27.6);
assert.equal(d.totalAvenant, 100770);
assert.equal(d.margeApres, 12510);
assert.equal(d.ecartOptions, 430);
assert.equal(d.pctAvance, 5.42);
assert.equal(d.semaines, 4);
assert.equal(d.penPctEff, 4);
assert.equal(d.penEur, 3840);
assert.equal(d.totalFournisseur, 8610);
assert.equal(d.pctFournisseur, 8.97);
assert.equal(d.l4311Label, "samedi 5 février 2028");
assert.equal(d.conservLabel, "jeudi 5 février 2037");
assert.equal(d.cmdAvantSeuil, 62);
assert.equal(d.verdict.niveau, "bad");
assert.equal(C(d, "report").statut, "bad");
assert.equal(C(d, "role").statut, "ok");
assert.equal(C(d, "logiciel").statut, "warn");
assert.equal(C(d, "annexe").statut, "ok");
assert.match(d.procedure ?? "", /module A \(article 25, paragraphe 4\)/);
assert.ok((d.message ?? "").includes("mercredi 13 janvier 2027") && (d.message ?? "").includes("vendredi 5 février 2027") && (d.message ?? "").includes("4\u202f770,00 €"));
assert.ok((d.clause ?? "").includes("20 janvier 2027") && (d.clause ?? "").includes("19 janvier 2027") && (d.clause ?? "").includes("vendredi 5 février 2027"));
assert.ok((d.recap ?? "").includes("16 jours après") && (d.recap ?? "").includes("23 jours"));
for (const text of [d.verdict.texte, d.clause ?? "", d.message ?? "", d.recap ?? "", d.procedure ?? "", ...d.documents, ...d.controles.map((item) => item.texte)]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

assert.equal(run({ dateLivraison: "2027-01-13", dateInitiale: "" }).regime, "directive");
assert.equal(run({ dateLivraison: "2027-01-19", dateInitiale: "" }).regime, "directive");
assert.equal(run({ dateLivraison: "2027-01-20", dateInitiale: "" }).regime, "reglement");
assert.equal(run({ dateLivraison: "2027-01-20", dateInitiale: "2027-01-19" }).franchit, true);
assert.equal(run({ dateLivraison: "2027-01-19", dateInitiale: "2027-01-13" }).franchit, false);
assert.equal(run({ dateLivraison: "2027-01-20", dateInitiale: "2027-01-13" }).franchit, true);
assert.equal(run({ dateLivraison: "2027-03-01", dateInitiale: "2027-01-20" }).franchit, false);

const inv = run({ dateLivraison: "2027-01-13", dateInitiale: "2027-02-05" });
assert.equal(inv.inverse, true);
assert.equal(inv.franchit, false);
assert.equal(inv.surcout, 0);
assert.equal(C(inv, "report").statut, "warn");
assert.equal(inv.report, -23);
assert.equal(inv.semaines, null);

const same = run({ dateLivraison: "2027-01-13", dateInitiale: "2027-01-13" });
assert.equal(same.report, 0);
assert.equal(same.surcout, 0);
assert.equal(C(same, "report").statut, "ok");
assert.equal(same.verdict.niveau, "ok");
assert.equal(same.conservOk, false);

const noRep = run({ dateInitiale: "" });
assert.equal(noRep.report, null);
assert.equal(noRep.surcout, 4770);
assert.equal(noRep.franchit, false);
assert.equal(C(noRep, "report").statut, "info");
assert.equal(noRep.ecartOptions, null);

const noRepDir = run({ dateInitiale: "", dateLivraison: "2026-12-20" });
assert.equal(noRepDir.surcout, 0);
assert.equal(noRepDir.regime, "directive");
assert.equal(noRepDir.verdict.niveau, "ok");

const bad = run({ dateLivraison: "" });
assert.equal(bad.ok, false);
assert.ok(bad.verdict.texte.length > 0);
assert.equal(run({ dateLivraison: "2027-02-30" }).ok, false);
const badIni = run({ dateInitiale: "pas une date" });
assert.equal(badIni.ok, true);
assert.equal(badIni.report, null);
assert.equal(badIni.erreurs?.length, 1);
const badCmd = run({ dateCommande: "2027-99-99" });
assert.equal(badCmd.cmdAvantSeuil, null);
assert.equal(badCmd.controles.some((item) => item.id === "commande"), false);

for (const [role, st] of [
  ["fabricant", "ok"],
  ["donneur", "warn"],
  ["importateur", "warn"],
  ["distributeur", "info"],
  ["distributeur_marque", "bad"],
  ["modificateur", "warn"],
] as const) {
  assert.equal(C(run({ role }), "role").statut, st, role);
}
assert.equal(C(run({ annexe: "A" }), "annexe").statut, "bad");
assert.equal(C(run({ annexe: "B" }), "annexe").statut, "warn");
assert.match(run({ annexe: "A" }).procedure ?? "", /organisme notifié/);
assert.match(run({ annexe: "B" }).procedure ?? "", /paragraphe 3/);
assert.match(run({ objet: "quasi", annexe: "A" }).procedure ?? "", /Quasi-machine/);
const q = run({ objet: "quasi" });
assert.ok(q.documents.some((x) => /incorporation/.test(x)));
assert.ok(q.documents.some((x) => /annexe XI/.test(x)));
assert.equal(q.documents.some((x) => /Déclaration UE de conformité/.test(x)), false);
assert.match(q.clause ?? "", /déclaration UE d'incorporation et notice d'assemblage/);
assert.ok(run({ objet: "occasion" }).documents.some((x) => /R4311-2/.test(x)));
assert.ok(run({ objet: "modif" }).documents.some((x) => /article 18/.test(x)));
assert.ok(run({ notice: "papier" }).documents.some((x) => /sur papier/.test(x)));
assert.ok(run({ notice: "numerique" }).documents.some((x) => /un mois/.test(x)));
assert.equal(C(run({ langue: "autre" }), "langue").statut, "bad");
assert.equal(C(run({ langue: "autre", dateLivraison: "2027-01-05", dateInitiale: "" }), "langue").statut, "ok");
assert.equal(C(run({ connectee: "non" }), "logiciel").statut, "ok");
assert.equal(C(run({ dateLivraison: "2027-01-05", dateInitiale: "" }), "logiciel").statut, "info");
const dirDocs = run({ dateLivraison: "2027-01-05", dateInitiale: "" });
assert.ok(dirDocs.documents.length >= 1 && /directive 2006\/42\/CE/.test(dirDocs.documents[0] ?? ""));
assert.equal(C(run({ dateCommande: "2026-11-19" }), "commande").statut, "warn");
assert.equal(C(run({ dateCommande: "2026-11-19", dateLivraison: "2027-01-05", dateInitiale: "" }), "commande").statut, "ok");
assert.equal(C(run({ dateCommande: "2027-01-20" }), "commande").statut, "info");

const z = run({ prix: "0", marge: "0" });
assert.equal(z.pctPrix, null);
assert.equal(z.pctMarge, null);
assert.equal(z.penEur, 0);
assert.equal(z.totalAvenant, 4770);
const inval = run({ prix: "abc", h1: "", t2: "x" });
assert.ok((inval.entree.invalides as string[]).includes("prix") && (inval.entree.invalides as string[]).includes("h1") && (inval.entree.invalides as string[]).includes("t2"));
assert.equal(inval.surcout, 4770);
const neg = run({ prix: "-5", h1: "-1" });
assert.equal(neg.entree.prix, 0);
assert.equal(neg.entree.h1, 0);
assert.equal(run({ t1: "85,5" }).cout1, 3249);
const cap = run({ penPct: "5", penCap: "10" });
assert.equal(cap.penPctEff, 10);
assert.equal(cap.penEur, 9600);
assert.equal(run({ h1: "0.5", t1: "85" }).cout1, 42.5);
assert.equal(run({ dateInitiale: "2027-01-13", dateLivraison: "2027-01-20" }).semaines, 1);
assert.equal(run({ dateInitiale: "2027-01-13", dateLivraison: "2027-01-21" }).semaines, 2);
assert.equal(run({ role: "inconnu", objet: "zzz" }).entree.role, "fabricant");

const emptyNorm = normalize({}) as { role: string; objet: string; prix: number };
assert.equal(emptyNorm.role, "fabricant");
assert.equal(emptyNorm.objet, "machine");
assert.equal(emptyNorm.prix, 96000);
