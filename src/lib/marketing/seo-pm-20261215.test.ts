import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_PLAN_PAIEMENT_ECHELONNE,
  BLOG_TOOL_PRIX_PLANCHER_ENCHERE_INVERSEE,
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
  computePlan,
  fmtC,
  fmtDate,
  normalize,
  toDay,
} from "./simulateur-plan-paiement-echelonne-client-en-retard";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "plan-de-paiement-echelonne-delai-de-grace-client-en-retard-reconnaissance-de-dette-devis-b2b";
const BLOG_PATH = "/blog/plan-de-paiement-echelonne-delai-de-grace-client-en-retard-reconnaissance-de-dette-devis-b2b";
const TOOL_PATH = "/outils/simulateur-plan-paiement-echelonne-client-en-retard";
const PRIOR_TOOL = "/outils/calculateur-prix-plancher-enchere-inversee-alignement";
const DAY = "2026-12-15";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE =
  "Simulateur de plan de paiement échelonné pour un client en retard : échéancier daté, pénalités, coût de portage, comparaison avec le plan du client et points à écrire avant de signer";
const TOOL_TEXT =
  "Facture, dates, acompte, échéances et taux : échéancier daté, pénalités, coût de portage, comparaison avec le plan du client et 24 échéances.";
const HUB_124 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_123 = "Cent vingt-trois outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { label: string; statut: string; texte: string };
type Paiement = { date: number; c: number; jours: number; pen: number; port: number; decale: boolean };
type Resultat = {
  ok: boolean;
  errs?: string[];
  montantC?: number;
  acompteC?: number;
  resteC?: number;
  mensualiteC?: number;
  derniereC?: number;
  finJour?: number;
  joursRetardSignature?: number;
  accrueC?: number;
  indemniteC?: number;
  dureeJours?: number;
  economieVsClientC?: number;
  economieVsJugeC?: number;
  plan?: { pays: Paiement[]; pen: number; port: number; moyen: number; m: number; last: number; fin: number };
  client?: { m: number; pen: number; port: number; moyen: number; fin: number };
  juge?: { m: number; pen: number; port: number; moyen: number; fin: number };
  controles: Controle[];
  verdict: { niveau: string; texte: string };
  clause?: string;
  message?: string;
  recap?: string;
  v?: { ecrit: string };
};

const run = (overrides: Record<string, string> = {}) => computePlan({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
function C(result: Resultat, label: string) {
  const item = result.controles.find((row) => row.label === label);
  assert.ok(item, label);
  return item;
}

assert.equal(SLUG, "simulateur-plan-paiement-echelonne-client-en-retard");
assert.equal(BLOG_TOOL_PLAN_PAIEMENT_ECHELONNE, TOOL_PATH);
assert.equal(BLOG_TOOL_PRIX_PLANCHER_ENCHERE_INVERSEE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[15]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["funnel", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 37);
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
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf("/outils/calculateur-prix-plancher-enchere-inversee-alignement"));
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
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf("https://www.quotebuilder.co/outils/calculateur-prix-plancher-enchere-inversee-alignement"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("simulateur-plan-paiement-echelonne-client-en-retard"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("simulateur de plan de paiement échelonné pour un client en retard"));
{
  const start = outilsHub.indexOf('href: "/outils/simulateur-plan-paiement-echelonne-client-en-retard"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-prix-plancher-enchere-inversee-alignement"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_124);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(123), HUB_123);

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
  "1343-5",
  "2240",
  "19-12.404",
  "19-16.210",
  "22-19.635",
  "58 320",
  "1 134,70",
  "2 425,20",
  "4 471,99",
  "hypothèses d'exemple",
  "/outils/simulateur-plan-paiement-echelonne-client-en-retard",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("plan-de-paiement-echelonne")).length, 1);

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
  for (const needle of ["plan_paiement", "delai_grace", "reconnaissance_dette", "echeancier_paiement"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/simulateur-plan-paiement-echelonne-client-en-retard.ts",
  "src/components/marketing/simulateur-plan-paiement-echelonne-client-en-retard-calculator.tsx",
  "src/app/(marketing)/outils/simulateur-plan-paiement-echelonne-client-en-retard/page.tsx",
  "src/lib/marketing/seo-pm-20261215.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_124, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "", "blog title");
for (const item of BLOG_FAQ[BLOG_SLUG] ?? []) {
  assertNoDashes(item.q, item.q);
  assertNoDashes(item.a, item.q);
}

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/simulateur-plan-paiement-echelonne-client-en-retard/page.tsx"), "utf8");
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/simulateur-plan-paiement-echelonne-client-en-retard-calculator.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Votre client ne paie pas et vous écrit"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("Les taux, l'acompte et les dates sont à remplacer par les vôtres."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 8);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 9);
assert.equal((componentSrc.match(/<DateField/g) ?? []).length, 3);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
assert.equal((componentSrc.match(/<Metric/g) ?? []).length, 9);
for (const href of [
  BLOG_PATH,
  "/blog/conditions-paiement-penalites-retard-devis-b2b",
  "/blog/prescription-facture-impayee-devis-b2b",
  "/blog/client-procedure-collective-declaration-creance-devis-b2b",
  "/outils/calculateur-penalites-retard-paiement",
  "/outils/calculateur-prescription-facture-impayee",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("Textes lus le 15 décembre 2026"));
for (const label of [
  "La facture et les dates",
  "Somme due, TTC (€)",
  "Échéance d'origine de la facture",
  "Date de signature du plan",
  "Date du premier paiement (acompte)",
  "Acompte à la signature (€)",
  "Nombre d'échéances après l'acompte",
  "Jour du mois des échéances (1 à 28)",
  "Nombre d'échéances demandées par le client",
  "Vos taux (hypothèses d'exemple)",
  "Taux annuel des pénalités de retard de vos conditions (%)",
  "Coût annuel de votre trésorerie (%)",
  "Indemnité forfaitaire pour frais de recouvrement (€)",
  "Ce que le plan prévoit",
  "Forme de l'accord",
  "Reconnaissance de la dette",
  "Contestation de la facture",
  "Pénalités de retard",
  "Imputation des paiements",
  "Déchéance du terme",
  "Garantie obtenue",
  "Situation du client",
  "Nouvelles livraisons",
  "Le résultat",
  "Reste dû après l'acompte",
  "Échéance",
  "Dernier paiement",
  "Retard moyen",
  "Pénalités déjà acquises",
  "Pénalités sur la durée du plan",
  "Coût de portage du plan proposé",
  "Plan demandé par le client",
  "Vingt-quatre échéances égales",
  "L'échéancier",
  "Le contrôle point par point",
  "La clause à reprendre dans votre plan",
  "Le message au client",
  "Récapitulatif pour la note interne",
]) {
  assert.ok(componentSrc.includes(label), label);
}
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/simulateur-plan-paiement-echelonne-client-en-retard.ts"), "utf8");
for (const label of [
  "Plan signé par une personne dont le pouvoir est vérifié",
  "Plan signé, pouvoir du signataire non vérifié",
  "Simple échange d'e-mails",
  "Accord oral ou par téléphone",
]) {
  assert.ok(libSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Rien à signaler", warn: "À revoir", bad: "Problème", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 20);
assert.equal(Object.keys(LABEL_SETS).length, 9);
assert.equal(NUM_IDS.length, 8);
assert.equal(SEL_IDS.length, 9);
assert.deepEqual(DATE_IDS, ["echeance", "signature", "dateAcompte"]);
assert.deepEqual(NUM_BOUNDS.montant, [0.01, 1000000, "58320"]);
assert.deepEqual(NUM_BOUNDS.acompte, [0, 1000000, "15000"]);
assert.deepEqual(NUM_BOUNDS.nb, [1, 60, "6"]);
assert.deepEqual(NUM_BOUNDS.jour, [1, 28, "5"]);
assert.equal(fmtC(123456789), "1 234 567,89 €");
assert.equal(fmtC(-5), "-0,05 €");
assert.equal(fmtC(0), "0,00 €");
assert.equal(toDay("2026-02-30"), null);
assert.equal(toDay("2027-02-29"), null);
assert.equal(toDay(""), null);
assert.equal(fmtDate(toDay("2026-12-18") ?? 0), "vendredi 18 décembre 2026");
assert.equal(fmtDate(toDay("2027-06-07") ?? 0), "lundi 7 juin 2027");

const d = run({});
assert.equal(d.ok, true);
assert.equal(d.montantC, 5832000);
assert.equal(d.acompteC, 1500000);
assert.equal(d.resteC, 4332000);
assert.equal(d.mensualiteC, 722000);
assert.equal(d.derniereC, 722000);
assert.equal(d.plan?.pays.length, 7);
assert.deepEqual(d.plan?.pays.map((p) => p.jours), [32, 50, 81, 109, 140, 170, 203]);
assert.deepEqual(d.plan?.pays.map((p) => p.pen), [15781, 11868, 19227, 25873, 33232, 40353, 48186]);
assert.deepEqual(d.plan?.pays.map((p) => p.port), [9205, 6923, 11216, 15093, 19385, 23539, 28109]);
assert.equal(d.plan?.pen, 194520);
assert.equal(d.plan?.port, 113470);
assert.equal(d.plan?.moyen, 101);
assert.equal(d.plan?.pays[6]?.decale, true);
assert.equal(fmtDate(d.finJour ?? 0), "lundi 7 juin 2027");
assert.equal(d.joursRetardSignature, 25);
assert.equal(d.accrueC, 47934);
assert.equal(d.indemniteC, 4000);
assert.equal(d.dureeJours, 178);
assert.equal(d.client?.m, 486000);
assert.equal(d.client?.pen, 415750);
assert.equal(d.client?.port, 242520);
assert.equal(d.client?.moyen, 217);
assert.equal(fmtDate(d.client?.fin ?? 0), "lundi 6 décembre 2027");
assert.equal(d.juge?.m, 243000);
assert.equal(d.juge?.pen, 766631);
assert.equal(d.juge?.port, 447199);
assert.equal(d.juge?.moyen, 400);
assert.equal(fmtDate(d.juge?.fin ?? 0), "mardi 5 décembre 2028");
assert.equal(d.economieVsClientC, 129050);
assert.equal(d.economieVsJugeC, 333729);
assert.deepEqual(
  d.controles.map((item) => item.statut),
  ["ok", "ok", "ok", "ok", "ok", "ok", "warn", "ok", "ok", "ok"],
);
assert.equal(d.verdict.niveau, "warn");
assert.ok((d.verdict.texte ?? "").startsWith("1 point(s) à revoir avant de signer. Acompte de 15 000,00 € le vendredi 18 décembre 2026, puis 6 échéances de 7 220,00 €, dernière le lundi 7 juin 2027. Coût de portage : 1 134,70 €."));
assert.ok((d.clause ?? "").includes("lundi 7 juin 2027 : 7 220,00 € (reportée du week-end)"));
for (const text of [d.verdict.texte, d.clause ?? "", d.message ?? "", d.recap ?? "", ...d.controles.map((item) => item.texte)]) {
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
}

const sansAcompte = run({ acompte: "0", nb: "12" });
assert.equal(sansAcompte.plan?.pays.length, 12);
assert.equal((sansAcompte.verdict.texte ?? "").includes("Acompte"), false);

const reste = run({ montant: "1000", acompte: "0", nb: "7" });
assert.equal(reste.mensualiteC, 14285);
assert.equal(reste.derniereC, 14290);
assert.equal((reste.mensualiteC ?? 0) * 6 + (reste.derniereC ?? 0), 100000);

const une = run({ nb: "1", acompte: "0" });
assert.equal(une.plan?.pays.length, 1);
assert.ok((une.verdict.texte ?? "").includes("1 échéance de"));

const pasRetard = run({ echeance: "2026-12-11", signature: "2026-12-11", dateAcompte: "2026-12-11" });
assert.equal(pasRetard.joursRetardSignature, 0);
assert.equal(pasRetard.accrueC, 0);
assert.equal(pasRetard.indemniteC, 0);
assert.equal(pasRetard.plan?.pays[0]?.jours, 0);
assert.equal(pasRetard.plan?.pays[0]?.port, 0);

assert.equal(C(run({ ecrit: "nonverifie" }), "Écrit signé").statut, "warn");
assert.equal(C(run({ ecrit: "email" }), "Écrit signé").statut, "warn");
assert.equal(C(run({ ecrit: "oral" }), "Écrit signé").statut, "bad");
assert.equal(C(run({ reconnaissance: "non" }), "Reconnaissance de la dette").statut, "warn");
assert.equal(C(run({ contestation: "oui" }), "Contestation de la facture").statut, "warn");
assert.equal(C(run({ renonciation: "definitive" }), "Pénalités et indemnité").statut, "warn");
assert.equal(C(run({ renonciation: "aucune" }), "Pénalités et indemnité").statut, "ok");
assert.equal(C(run({ imputation: "non" }), "Imputation des paiements").statut, "warn");
assert.equal(C(run({ decheance: "non" }), "Déchéance du terme").statut, "warn");
assert.equal(C(run({ garantie: "caution" }), "Garantie").statut, "ok");
assert.equal(C(run({ procedure: "conciliation" }), "Procédure collective ou conciliation").statut, "warn");
assert.equal(C(run({ procedure: "collective" }), "Procédure collective ou conciliation").statut, "bad");
assert.equal(C(run({ livraisons: "continuent" }), "Livraisons en cours").statut, "warn");
assert.equal(C(run({ nb: "30", acompte: "0", nbClient: "60" }), "Durée et coût du plan").statut, "warn");
assert.equal(C(run({ nb: "24", acompte: "0", nbClient: "60" }), "Durée et coût du plan").statut, "ok");
assert.equal(C(run({ nb: "25", acompte: "0", nbClient: "60" }), "Durée et coût du plan").statut, "warn");

const tout = run({ garantie: "caution" });
assert.equal(tout.verdict.niveau, "ok");
assert.ok((tout.verdict.texte ?? "").startsWith("Rien de bloquant."));
assert.equal(run({ procedure: "collective" }).verdict.niveau, "bad");
assert.ok((run({ renonciation: "aucune" }).clause ?? "").includes("continuent de courir au taux de 12 % par an"));
assert.ok((run({ renonciation: "definitive" }).clause ?? "").includes("renonce aux pénalités de retard échues à la signature"));
assert.equal((run({ decheance: "non" }).clause ?? "").includes("immédiatement exigible"), false);
assert.ok((run({ garantie: "caution" }).clause ?? "").includes("Garantie : caution"));
assert.ok((run({ livraisons: "continuent" }).message ?? "").includes("contre paiement comptant"));
assert.ok((run({ tauxPen: "12.5" }).clause ?? "").includes("12,5 %"));

for (const [k, v] of [
  ["montant", "abc"],
  ["montant", "0"],
  ["montant", "1000001"],
  ["acompte", "-1"],
  ["acompte", "58320"],
  ["acompte", "60000"],
  ["nb", "0"],
  ["nb", "2.5"],
  ["nb", "61"],
  ["jour", "0"],
  ["jour", "29"],
  ["tauxPen", "31"],
  ["tauxFin", "-1"],
  ["indemnite", "1001"],
  ["nbClient", "0"],
  ["echeance", "2026-02-30"],
  ["echeance", ""],
  ["signature", "2026-11-01"],
  ["dateAcompte", "2026-12-10"],
  ["dateAcompte", "abc"],
] as const) {
  const invalid = run({ [k]: v });
  assert.equal(invalid.ok, false, `${k}=${v}`);
  assert.ok(invalid.errs?.includes(k), `${k}=${v}`);
  assert.equal(BAD.test(invalid.verdict.texte), false);
}
assert.equal(run({ ecrit: "inconnu" }).v?.ecrit, "habilite");
assert.equal(run({ montant: "58320,00" }).montantC, 5832000);
assert.equal((computePlan({}) as unknown as Resultat).ok, false);

const emptyNorm = normalize({}) as unknown as { v: { ecrit: string; montant: number | null } };
assert.equal(emptyNorm.v.ecrit, "habilite");
assert.equal(emptyNorm.v.montant, null);
