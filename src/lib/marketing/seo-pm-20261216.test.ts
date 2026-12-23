import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_AVIS_PENALITE_LOGISTIQUE,
  BLOG_TOOL_PREUVE_FACTURE_NON_CONTESTEE,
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
  NIVEAU_LABELS,
  NUM_BOUNDS,
  NUM_IDS,
  SEL_IDS,
  SLUG,
  STATUT_LABELS,
  computeProof,
  fmtC,
  fmtDate,
  toDay,
} from "./verificateur-preuve-facture-non-contestee-silence-client";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "facture-non-contestee-silence-du-client-acceptation-tacite-preuve-commande-livraison-devis-b2b";
const BLOG_PATH = "/blog/facture-non-contestee-silence-du-client-acceptation-tacite-preuve-commande-livraison-devis-b2b";
const TOOL_PATH = "/outils/verificateur-preuve-facture-non-contestee-silence-client";
const PRIOR_TOOL = "/outils/verificateur-avis-penalite-logistique-distributeur";
const DAY = "2026-12-16";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE =
  "Vérificateur de preuve d'une facture non contestée : accord, supplément, livraison, clause de contestation, silence du client et pièces à retrouver avant de répondre";
const TOOL_TEXT =
  "Devis, supplément, livraison, envoi de la facture, clause de contestation et comportement du client : parties bien prouvées, à l'appréciation du juge ou à prouver autrement, et dix contrôles.";
const HUB_126 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_125 = "Cent vingt-cinq outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { label: string; statut: string; texte: string };
type Resultat = {
  ok: boolean;
  totalC?: number;
  nivA?: string;
  nivB?: string;
  sum?: { solide: number; moyen: number; fragile: number };
  contesteC?: number;
  incontesteC?: number;
  joursFacture?: number;
  echeance?: number;
  joursRetard?: number;
  penIncontesteC?: number;
  penTotalC?: number;
  limite?: number | null;
  tardive?: boolean;
  nbPoints?: number;
  controles: Controle[];
  verdict: { niveau: string; texte: string };
  reponse?: string;
  clause?: string;
  recap?: string;
  v?: { client: string; devis: string };
};

const run = (overrides: Record<string, string> = {}) => computeProof({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
function C(result: Resultat, label: string) {
  const item = result.controles.find((row) => row.label === label);
  assert.ok(item, label);
  return item;
}

assert.equal(SLUG, "verificateur-preuve-facture-non-contestee-silence-client");
assert.equal(BLOG_TOOL_PREUVE_FACTURE_NON_CONTESTEE, TOOL_PATH);
assert.equal(BLOG_TOOL_AVIS_PENALITE_LOGISTIQUE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[12]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["funnel", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 39);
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
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf("/outils/verificateur-avis-penalite-logistique-distributeur"));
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
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/verificateur-avis-penalite-logistique-distributeur"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-preuve-facture-non-contestee-silence-client"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur de preuve d'une facture non contestée"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-preuve-facture-non-contestee-silence-client"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-avis-penalite-logistique-distributeur"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_126);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(125), HUB_125);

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
  "1120",
  "1353",
  "1363",
  "49 800,00",
  "3 840,00",
  "53 640,00",
  "425,69",
  "hypothèses d'exemple",
  "/outils/verificateur-preuve-facture-non-contestee-silence-client",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("facture-non-contestee-silence-du-client")).length, 1);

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
  for (const needle of ["facture_non_contestee", "silence_client", "acceptation_tacite", "preuve_facture"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/verificateur-preuve-facture-non-contestee-silence-client.ts",
  "src/components/marketing/verificateur-preuve-facture-non-contestee-silence-client-calculator.tsx",
  "src/app/(marketing)/outils/verificateur-preuve-facture-non-contestee-silence-client/page.tsx",
  "src/lib/marketing/seo-pm-20261216.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_126, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "", "blog title");
for (const item of BLOG_FAQ[BLOG_SLUG] ?? []) {
  assertNoDashes(item.q, item.q);
  assertNoDashes(item.a, item.q);
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-preuve-facture-non-contestee-silence-client/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-preuve-facture-non-contestee-silence-client-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Vous avez livré, vous avez facturé"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 6);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 9);
assert.equal((componentSrc.match(/<DateField/g) ?? []).length, 2);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 8);
for (const href of [
  BLOG_PATH,
  "/blog/prescription-facture-impayee-devis-b2b",
  "/blog/conditions-paiement-penalites-retard-devis-b2b",
  "/blog/travaux-supplementaires-avenant-devis-b2b",
  "/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b",
  "/outils/calculateur-penalites-retard-paiement",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Textes lus le 16 décembre 2026"));
for (const label of [
  "La facture",
  "Date d'envoi de la facture",
  "Date de la contestation, ou date du jour s'il n'y en a pas",
  "Partie couverte par un devis, TTC (€)",
  "Partie hors devis (supplément), TTC (€)",
  "Délai de paiement convenu (jours après la facture)",
  "Taux annuel des pénalités de retard (%)",
  "Les pièces",
  "Le client",
  "Accord sur la partie sous devis",
  "Accord sur la partie hors devis",
  "Preuve de livraison ou d'exécution",
  "Envoi de la facture",
  "Clause de contestation des factures",
  "Délai de contestation de la clause (jours, 0 s'il n'y en a pas)",
  "Ce que le client a fait",
  "Relances envoyées",
  "Commandes antérieures payées sans contestation",
  "Contestation",
  "Le résultat",
  "Total de la facture",
  "Bien prouvé",
  "À l'appréciation du juge",
  "À prouver autrement",
  "Contesté",
  "Délais",
  "Limite de contestation de la clause",
  "Pénalités au jour retenu",
  "Les deux parties de la facture",
  "Le contrôle point par point",
  "La réponse à une contestation",
  "La clause à reprendre dans vos conditions",
  "Récapitulatif pour la note interne",
]) {
  assert.ok(componentSrc.includes(label), label);
}
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/verificateur-preuve-facture-non-contestee-silence-client.ts"), "utf8");
for (const label of [
  "Commerçant (société, entreprise individuelle commerciale)",
  "Non commerçant (association, copropriété, particulier, profession libérale)",
  "Supplément demandé à l'oral ou sur le chantier",
  "le silence du client après la facture ne le prouve pas à lui seul",
]) {
  assert.ok(libSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Rien à signaler", warn: "À renforcer", bad: "Problème", info: "Information" });
assert.deepEqual(NIVEAU_LABELS, { solide: "Bien prouvé", moyen: "À l'appréciation du juge", fragile: "À prouver autrement", aucun: "Aucune somme" });
assert.equal(Object.keys(DEFAULTS).length, 17);
assert.equal(Object.keys(LABEL_SETS).length, 9);
assert.equal(NUM_IDS.length, 6);
assert.equal(SEL_IDS.length, 9);
assert.deepEqual(DATE_IDS, ["dateFacture", "dateRef"]);
assert.deepEqual(NUM_BOUNDS.montantDevis, [0, 10000000, "49800"]);
assert.deepEqual(NUM_BOUNDS.tauxPen, [0, 30, "12"]);
assert.deepEqual(NUM_BOUNDS.delaiPaiement, [0, 120, "30"]);
assert.equal(fmtC(123456789), "1 234 567,89 €");
assert.equal(fmtC(0), "0,00 €");
assert.equal(toDay("2026-02-30"), null);
assert.equal(toDay("2027-02-29"), null);
assert.equal(toDay(""), null);
assert.equal(fmtDate(toDay("2026-10-19") ?? 0), "lundi 19 octobre 2026");
assert.equal(fmtDate(toDay("2026-11-18") ?? 0), "mercredi 18 novembre 2026");

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.totalC, 5364000);
assert.equal(d.nivA, "solide");
assert.equal(d.nivB, "fragile");
assert.deepEqual(d.sum, { solide: 4980000, moyen: 0, fragile: 384000 });
assert.equal(d.contesteC, 384000);
assert.equal(d.incontesteC, 4980000);
assert.equal(d.joursFacture, 56);
assert.equal(d.joursRetard, 26);
assert.equal(fmtDate(d.echeance ?? 0), "mercredi 18 novembre 2026");
assert.equal(d.penIncontesteC, 42569);
assert.equal(d.penTotalC, 45851);
assert.equal(d.limite, null);
assert.equal(d.tardive, false);
assert.equal(d.nbPoints, 6);
assert.equal(d.verdict.niveau, "bad");
assert.equal(
  d.verdict.texte,
  "6 point(s) à renforcer dans ce dossier. Bien prouvé : 49 800,00 €. À l'appréciation du juge : 0,00 €. À prouver autrement : 3 840,00 €. Montant contesté : 3 840,00 €.",
);
assert.ok((d.reponse ?? "").includes("lundi 14 décembre 2026, 56 jours après l'envoi de la facture"));
assert.ok((d.recap ?? "").includes("53 640,00 €"));
assert.equal(d.controles.length, 10);
for (const text of [d.verdict.texte, d.reponse ?? "", d.clause ?? "", d.recap ?? "", ...d.controles.map((item) => item.texte)]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

const clause8 = run({ cgv: "signees", delaiClause: "8" });
assert.equal(clause8.tardive, true);
assert.equal(fmtDate(clause8.limite ?? 0), "mardi 27 octobre 2026");
assert.equal(C(clause8, "Moment de la contestation").statut, "ok");
assert.equal(C(clause8, "Clause de contestation des factures").statut, "ok");

assert.equal(run({ cgv: "signees", delaiClause: "56" }).tardive, false);
assert.equal(C(run({ cgv: "signees", delaiClause: "56" }), "Moment de la contestation").statut, "warn");
assert.equal(run({ cgv: "signees", delaiClause: "55" }).tardive, true);
assert.equal(run({ cgv: "non_signees", delaiClause: "8" }).limite, null);

assert.equal(run({ client: "non_commercant", devis: "oral", nbCommandes: "10" }).nivA, "fragile");
assert.equal(run({ devis: "aucun", nbCommandes: "3", admission: "rien" }).nivA, "moyen");
assert.equal(run({ devis: "aucun", nbCommandes: "2", admission: "rien" }).nivA, "fragile");
assert.equal(run({ devis: "oral", nbCommandes: "0", admission: "rien" }).nivA, "moyen");
assert.equal(run({ admission: "paiement" }).nivB, "fragile");
assert.equal(run({ admission: "ecrit" }).nivB, "moyen");
assert.equal(run({ nbCommandes: "3" }).nivB, "moyen");

assert.equal(run({ dateRef: "2026-10-19", delaiPaiement: "0" }).joursFacture, 0);
assert.equal(run({ montantSupp: "0", contestation: "supplement" }).nivB, "aucun");
assert.equal(run({ montantSupp: "0", contestation: "supplement" }).contesteC, 0);
assert.equal(run({ montantDevis: "0", montantSupp: "100.5" }).nivA, "aucun");
assert.equal(run({ montantDevis: "0", montantSupp: "100.5" }).totalC, 10050);
assert.equal(run({ dateFacture: "2028-02-27", dateRef: "2028-03-01", delaiPaiement: "1", cgv: "signees", delaiClause: "2" }).ok, true);

assert.equal(C(run({ client: "non_commercant" }), "Statut du client").statut, "warn");
assert.equal(C(run({ devis: "oral" }), "Accord sur la partie couverte par le devis").statut, "warn");
assert.equal(C(run({ devis: "aucun" }), "Accord sur la partie couverte par le devis").statut, "bad");
assert.equal(C(run({ supplement: "ecrit" }), "Accord sur la partie hors devis").statut, "ok");
assert.equal(C(run({ livraison: "aucune" }), "Preuve de livraison ou d'exécution").statut, "bad");
assert.equal(C(run({ envoi: "accuse" }), "Envoi de la facture").statut, "ok");
assert.equal(C(run({ envoi: "inconnu" }), "Envoi de la facture").statut, "bad");
assert.equal(C(run({ admission: "ecrit" }), "Comportement du client").statut, "ok");
assert.equal(C(run({ relances: "ecrite" }), "Relances").statut, "ok");
assert.equal(C(run({ nbCommandes: "3" }), "Relations d'affaires suivies").statut, "info");
assert.equal(C(run({ contestation: "aucune" }), "Moment de la contestation").statut, "info");

const toutOk = run({
  supplement: "ecrit",
  envoi: "accuse",
  cgv: "signees",
  delaiClause: "8",
  admission: "ecrit",
  relances: "ecrite",
  nbCommandes: "3",
  contestation: "aucune",
});
assert.equal(toutOk.verdict.niveau, "ok");
assert.ok((toutOk.verdict.texte ?? "").startsWith("Rien de bloquant."));

for (const [k, v] of [
  ["montantDevis", "abc"],
  ["montantDevis", "-1"],
  ["delaiPaiement", "1.5"],
  ["tauxPen", "31"],
  ["nbCommandes", "-1"],
  ["dateRef", "2026-10-18"],
  ["dateFacture", "2026-02-30"],
  ["dateRef", ""],
] as const) {
  const invalid = run({ [k]: v });
  assert.equal(invalid.ok, false, `${k}=${v}`);
  assert.equal(invalid.verdict.niveau, "bad");
  assert.equal(BAD.test(invalid.verdict.texte), false);
}
assert.equal(run({ montantDevis: "0", montantSupp: "0" }).ok, false);
assert.equal(run({ devis: "zzz" }).v?.devis, "signe");
assert.equal(run({ client: "constructor" }).v?.client, "commercant");
assert.equal(run({ montantDevis: "49800,00" }).totalC, 5364000);
