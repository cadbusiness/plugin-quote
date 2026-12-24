import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_MINIMUM_COMMANDE,
  BLOG_TOOL_PRO_FORMA,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  CONTEXT_OPTS,
  DEFAULT_GUARDS,
  DEFAULTS,
  GUARDS,
  SLUG,
  TAUX_TVA_OPTS,
  compute,
  diagnoseProforma,
  fmtEur,
  fmtPct,
  fmtPlain,
  formatEuro,
  acompteEffectifPct,
  generateProformaMention,
  scoreGuards,
  simulateProforma,
} from "./verificateur-facture-pro-forma-devis-b2b";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "facture-pro-forma-difference-devis-valeur-juridique-tva-b2b";
const BLOG_PATH = "/blog/facture-pro-forma-difference-devis-valeur-juridique-tva-b2b";
const TOOL_PATH = "/outils/verificateur-facture-pro-forma-devis-b2b";
const PRIOR_TOOL = "/outils/calculateur-minimum-commande-frais-petite-commande-devis";
const DAY = "2026-12-23";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur de facture pro forma et devis B2B";
const TOOL_TEXT =
  "Choisissez votre contexte, vérifiez les garde-fous d'une facture pro forma (mention, numérotation PF-, absence de comptabilisation, validité, export), calculez l'acompte et la TVA exigible, et copiez les mentions prêtes à coller. Outil d'aide, pas un avis fiscal.";
const HUB_136 = "Cent trente-sept outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_135 = "Cent trente-cinq outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

const BASE = {
  contexte: "france_acompte",
  etape: "avant",
  acompteDemande: true,
  acompteEncaisse: false,
  confusionFacture: false,
  montantHt: 18000,
  tauxTva: 20,
  pctAcompte: 30,
  numeroPf: "PF-2026-042",
};

assert.equal(SLUG, "verificateur-facture-pro-forma-devis-b2b");
assert.equal(BLOG_TOOL_PRO_FORMA, TOOL_PATH);
assert.equal(BLOG_TOOL_MINIMUM_COMMANDE, PRIOR_TOOL);
assert.equal(BLOG_POSTS[2]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 29);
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
assert.ok(BLOG_TOOLS.findIndex((item) => item.href === TOOL_PATH) >= 0);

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
assert.ok(outilsHub.includes("verificateur-facture-pro-forma-devis-b2b"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur de facture pro forma et devis B2B"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-facture-pro-forma-devis-b2b"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-minimum-commande-frais-petite-commande-devis"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 137);
assert.equal(BLOG_POSTS.length, 160);
assert.equal(outilsHubIntro(), HUB_136);
assert.equal(outilsHubIntro(137), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(135), HUB_135);

function faqQuestionCount(body: string) {
  const marker = "\n## Questions fréquentes\n";
  const start = body.indexOf(marker);
  assert.ok(start >= 0, "FAQ heading missing");
  const after = body.slice(start + marker.length);
  const next = after.search(/\n## [^#]/);
  const section = next === -1 ? after : after.slice(0, next);
  return section.split("\n").filter((line) => line.startsWith("### ")).length;
}

function faqFromMarkdown(body: string) {
  const marker = "\n## Questions fréquentes\n";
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
  const hrefs = [
    ...(body.match(/https:\/\/www\.quotebuilder\.co[^)\s]*/g) ?? []),
    ...(body.match(/\]\((\/[^)]+)\)/g) ?? []).map((item) => item.slice(2, -1)),
  ];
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
  "1113",
  "1114",
  "L. 441-9",
  "289",
  "269",
  "283, 3",
  "262",
  "242 nonies A",
  "28 500",
  "18 000",
  "6 480,00",
  "15 120,00",
  "/outils/verificateur-facture-pro-forma-devis-b2b",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "outil de facturation",
]);

assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("facture-pro-forma-difference-devis")).length, 1);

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
  for (const needle of ["facture_pro_forma", "verificateur_facture_pro_forma", "proforma_devis"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/verificateur-facture-pro-forma-devis-b2b.ts",
  "src/components/marketing/verificateur-facture-pro-forma-devis-b2b.tsx",
  "src/app/(marketing)/outils/verificateur-facture-pro-forma-devis-b2b/page.tsx",
  "src/lib/marketing/seo-pm-20261223.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_136, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "", "blog title");
for (const item of BLOG_FAQ[BLOG_SLUG] ?? []) {
  assertNoDashes(item.q, item.q);
  assertNoDashes(item.a, item.q);
}

const pageSrc = readFileSync(
  join(process.cwd(), "src/app/(marketing)/outils/verificateur-facture-pro-forma-devis-b2b/page.tsx"),
  "utf8",
);
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-facture-pro-forma-devis-b2b.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("Vérificateur de facture pro forma et devis B2B : document recommandé, TVA et mentions"));
assert.ok(pageSrc.includes("Choisissez votre contexte B2B (acompte, export, financement, intracommunautaire, échantillon)"));
assert.ok(pageSrc.includes("Outil d'aide, pas un avis fiscal"));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.ok(componentSrc.includes("1. Contexte de la vente"));
assert.ok(componentSrc.includes("2. Simulateur d'acompte et de TVA"));
assert.ok(componentSrc.includes("3. Garde-fous de la pro forma"));
assert.ok(componentSrc.includes("Score de conformité"));
assert.ok(componentSrc.includes("Mentions prêtes à copier"));
assert.ok(componentSrc.includes("Copier la mention"));
assert.ok(componentSrc.includes("Réinitialiser l'exemple"));
assert.ok(componentSrc.includes("Montant total HT (€)"));
assert.ok(componentSrc.includes("Taux de TVA (%)"));
assert.ok(componentSrc.includes("Acompte demandé (%)"));
assert.ok(componentSrc.includes("Numéro de pro forma"));
for (const href of [
  BLOG_PATH,
  "/blog/acomptes-echeances-devis-b2b",
  "/outils/calculateur-acompte-devis",
  "/blog/tva-client-etranger-ue-export-devis-b2b",
  "/outils/verificateur-tva-client-etranger-devis",
  "/blog/location-financiere-credit-bail-client-devis-fournisseur-pv-livraison-b2b",
  "/blog/condition-suspensive-commande-financement-devis-b2b",
  "/blog/mentions-obligatoires-devis-france",
  "/outils/checklist-mentions-devis-france",
  "/blog/tva-ht-ttc-devis-b2b-france",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href) || componentSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}

assert.deepEqual(TAUX_TVA_OPTS, {
  "20": "20 % (taux normal)",
  "10": "10 % (taux intermédiaire)",
  "5.5": "5,5 % (taux réduit)",
  "0": "0 % (exonéré)",
});
assert.equal(Object.keys(CONTEXT_OPTS).length, 5);
assert.equal(GUARDS.length, 6);
assert.equal(formatEuro(0), "0,00 €");
assert.equal(formatEuro(-13.2), "-13,20 €");
assert.equal(formatEuro(-13.2).includes("- "), false);
assert.equal(formatEuro(-13.2).includes("\u2212"), false);
assert.equal(fmtEur(21600), "21 600,00 €");
assert.equal(fmtEur(1080), "1 080,00 €");
assert.equal(fmtEur(6480), "6 480,00 €");
assert.equal(fmtPlain(5.5), "5,5");
assert.equal(fmtPlain(20), "20");
assert.equal(fmtPct(5.5), "5,5 %");
assert.equal(fmtPct(0), "0 %");
assert.equal(fmtPct(20), "20 %");

function assertMentionSafe(text: string, label: string) {
  assert.equal(/\d+\.\d+/.test(text), false, label + " decimal point");
  assert.equal(BAD.test(text), false, text);
  assertNoDashes(text, text);
  assert.equal(/-\s+\d/.test(text), false, label + " spaced negative amount");
}

assert.equal(diagnoseProforma(BASE).document, "Facture pro forma");
assert.equal(diagnoseProforma(BASE).risque, "faible");
assert.equal(diagnoseProforma({ ...BASE, acompteDemande: false }).document, "Devis");
assert.equal(diagnoseProforma({ ...BASE, etape: "apres", acompteDemande: false }).document, "Facture pro forma");
const enc = diagnoseProforma({ ...BASE, acompteEncaisse: true });
assert.equal(enc.document, "Facture d'acompte");
assert.ok(enc.explication.includes("289"));
assert.equal(diagnoseProforma({ ...BASE, contexte: "export" }).document, "Facture pro forma");
assert.equal(diagnoseProforma({ ...BASE, contexte: "export" }).risque, "moyen");
assert.equal(diagnoseProforma({ ...BASE, contexte: "financement" }).document, "Facture pro forma");
assert.equal(diagnoseProforma({ ...BASE, contexte: "echantillon" }).document, "Facture pro forma");
assert.equal(diagnoseProforma({ ...BASE, contexte: "intracom", etape: "avant" }).document, "Devis");
assert.equal(diagnoseProforma({ ...BASE, contexte: "intracom", etape: "apres" }).document, "Facture pro forma");
assert.equal(diagnoseProforma({ ...BASE, confusionFacture: true }).risque, "élevé");
assert.equal(diagnoseProforma({ ...BASE, contexte: "inconnu" }).contexte, "france_acompte");

for (const contexte of ["export", "intracom", "financement", "echantillon"] as const) {
  const row = diagnoseProforma({ ...BASE, contexte, acompteEncaisse: true });
  assert.equal(row.document, "Facture d'acompte", contexte);
  assert.ok(row.explication.includes("289"), contexte + " facture d'acompte");
  assert.equal(row.risque, "moyen", contexte);
}
assert.ok(diagnoseProforma({ ...BASE, contexte: "export", acompteEncaisse: true }).explication.includes("262"));
assert.ok(diagnoseProforma({ ...BASE, contexte: "intracom", acompteEncaisse: true }).explication.includes("262 ter"));
assert.equal(diagnoseProforma({ ...BASE, acompteDemande: false, pctAcompte: 30 }).document, "Devis");
assert.equal(diagnoseProforma({ ...BASE, acompteDemande: true, pctAcompte: 0 }).document, "Devis");
assert.equal(diagnoseProforma({ ...BASE, acompteDemande: false, acompteEncaisse: true }).document, "Facture d'acompte");

const s = simulateProforma(BASE);
assert.equal(s.montantHt, 18000);
assert.equal(s.tvaTotale, 3600);
assert.equal(s.proformaTtc, 21600);
assert.equal(s.acompteHt, 5400);
assert.equal(s.tvaAcompte, 1080);
assert.equal(s.acompteTtc, 6480);
assert.equal(s.resteHt, 12600);
assert.equal(s.resteTva, 2520);
assert.equal(s.resteTtc, 15120);
assert.equal(s.alertes.length, 0);
assert.equal(formatEuro(s.proformaTtc), "21 600,00 €");
assert.equal(formatEuro(s.tvaAcompte), "1 080,00 €");
assert.equal(formatEuro(s.acompteTtc), "6 480,00 €");

const exp = simulateProforma({ ...BASE, contexte: "export", montantHt: 28500, tauxTva: 0, pctAcompte: 0 });
assert.equal(exp.proformaTtc, 28500);
assert.equal(exp.tvaTotale, 0);
assert.equal(exp.acompteTtc, 0);
assert.equal(exp.alertes.length, 0);
const expTva = simulateProforma({ ...BASE, contexte: "export", montantHt: 28500, tauxTva: 20 });
assert.equal(expTva.tauxEffectif, 0);
assert.equal(expTva.tvaTotale, 0);
assert.equal(expTva.proformaTtc, 28500);
assert.ok(expTva.alertes.some((a) => a.includes("283, 3")));
assert.ok(expTva.alertes.some((a) => a.includes("20 %")));
for (const c of ["intracom", "echantillon"] as const) {
  const x = simulateProforma({ ...BASE, contexte: c, tauxTva: 20 });
  assert.equal(x.tvaTotale, 0, c);
  assert.equal(x.proformaTtc, 18000, c);
}
assert.equal(simulateProforma({ ...BASE, contexte: "financement" }).tvaTotale, 3600);

const attendu: Record<number, number> = { 0: 0, 5.5: 297, 10: 540, 20: 1080 };
for (const t of [0, 5.5, 10, 20]) {
  const row = simulateProforma({ ...BASE, tauxTva: t });
  assert.equal(row.tvaAcompte, attendu[t], "TVA acompte a " + t);
  assert.equal(row.proformaTtc, Math.round(18000 * (1 + t / 100) * 100) / 100);
  const view = compute({ ...DEFAULTS, tauxTva: String(t) });
  assert.ok(view.mentionFrance.includes("TVA " + fmtPct(t) + " :"), "mention tva " + t);
  assert.equal(view.mentionFrance.includes("5.5"), false);
  assertMentionSafe(view.mentionFrance, "tva " + t);
}
const comma = simulateProforma({ ...BASE, tauxTva: "5,5" });
assert.equal(comma.tauxEffectif, 5.5);
assert.equal(comma.tvaAcompte, 297);

const conf = simulateProforma({ ...BASE, confusionFacture: true });
assert.ok(conf.alertes.some((a) => a.includes("283, 3")));

const z = simulateProforma({ ...BASE, montantHt: 0 });
assert.equal(z.proformaTtc, 0);
assert.equal(z.acompteTtc, 0);
const neg = simulateProforma({ ...BASE, montantHt: -500, pctAcompte: -10 });
assert.equal(neg.montantHt, 0);
assert.equal(neg.acompteTtc, 0);
assert.equal(formatEuro(-500), "-500,00 €");
assert.equal(formatEuro(-500).includes("- "), false);
const over = simulateProforma({ ...BASE, pctAcompte: 150 });
assert.equal(over.acompteTtc, 21600);
assert.equal(over.resteTtc, 0);
const full = simulateProforma({ ...BASE, pctAcompte: 100 });
assert.equal(full.acompteTtc, 21600);
const str = simulateProforma({ ...BASE, montantHt: "18000,50", pctAcompte: "30" });
assert.equal(str.montantHt, 18000.5);
const nan = simulateProforma({ ...BASE, montantHt: "abc", tauxTva: "", pctAcompte: undefined });
assert.equal(nan.proformaTtc, 0);
assert.ok(simulateProforma({ ...BASE, pctAcompte: 0 }).alertes.length >= 1);
const cents = simulateProforma({ ...BASE, montantHt: 1234.57, tauxTva: 5.5, pctAcompte: 33 });
assert.equal(cents.acompteHt, 407.41);
assert.equal(Math.round((cents.acompteTtc + cents.resteTtc) * 100) / 100, cents.proformaTtc);

const all = { mention: true, numerotation: true, compta: true, nonComptable: true, validite: true, export: true };
const s1 = scoreGuards(all, "france_acompte");
assert.equal(s1.total, 5);
assert.equal(s1.ok, 5);
assert.equal(s1.pct, 100);
assert.equal(s1.niveau, "conforme");
const s2 = scoreGuards(all, "export");
assert.equal(s2.total, 6);
assert.equal(s2.niveau, "conforme");
const s3 = scoreGuards({ ...all, export: false }, "export");
assert.equal(s3.ok, 5);
assert.equal(s3.pct, 83);
assert.deepEqual(s3.manquants, ["export"]);
const s4 = scoreGuards({ mention: true, numerotation: true }, "france_acompte");
assert.equal(s4.ok, 2);
assert.equal(s4.pct, 40);
assert.equal(s4.niveau, "risque");
const s5 = scoreGuards({}, "echantillon");
assert.equal(s5.ok, 0);
assert.equal(s5.total, 6);
const s6 = scoreGuards(null, "france_acompte");
assert.equal(s6.ok, 0);

for (const v of ["france", "export", "conversion"] as const) {
  const txt = generateProformaMention(BASE, v);
  assert.ok(txt.length > 150, "Mention trop courte : " + v);
  assert.ok(txt.includes("PF-2026-042"), "Numero absent : " + v);
  assertMentionSafe(txt, v);
}
assert.ok(generateProformaMention(BASE, "france").includes("6 480,00 € TTC"));
assert.ok(generateProformaMention(BASE, "france").includes("21 600,00 € TTC"));
assert.ok(generateProformaMention(BASE, "export").includes("262 I"));
assert.ok(generateProformaMention(BASE, "export").includes("28 500,00 €") === false);
assert.ok(generateProformaMention({ ...BASE, contexte: "export", montantHt: 28500, tauxTva: 0, pctAcompte: 0 }, "export").includes("28 500,00 € HT"));
const conv = generateProformaMention(BASE, "conversion");
assert.ok(conv.includes("15 120,00 € TTC"));
assert.ok(conv.includes("21 600,00 € TTC"));
assert.ok(conv.includes("6 480,00 € TTC"));
assert.ok(generateProformaMention({ ...BASE, numeroPf: "" }, "france").includes("PF-2026-042"));

const d = compute();
assert.equal(d.document, "Facture pro forma");
assert.equal(d.acompteTtc, 6480);
assert.equal(d.score.ok, 5);
assert.equal(d.score.total, 5);
assert.ok(d.mention.includes("6 480,00 € TTC"));
assert.equal(d.kpiTvaAcompte, "1 080,00 €");
assert.deepEqual(d.score, scoreGuards(DEFAULT_GUARDS, "france_acompte"));

assert.equal(acompteEffectifPct({ ...BASE, acompteDemande: false, pctAcompte: 30 }), 0);
assert.equal(acompteEffectifPct({ ...BASE, acompteDemande: true, pctAcompte: 30 }), 30);
assert.equal(acompteEffectifPct({ ...BASE, acompteDemande: false, acompteEncaisse: true, pctAcompte: 30 }), 30);
assert.equal(acompteEffectifPct({ ...BASE, acompteDemande: true, pctAcompte: 0 }), 0);

const unchecked = compute({ ...DEFAULTS, acompteDemande: false, pctAcompte: "30" });
assert.equal(unchecked.document, "Devis");
assert.equal(unchecked.acompteHt, 0);
assert.equal(unchecked.acompteTtc, 0);
assert.equal(unchecked.tvaAcompte, 0);
assert.equal(unchecked.resteTtc, 21600);
assert.equal(formatEuro(unchecked.acompteTtc), "0,00 €");
assert.ok(unchecked.alertes.some((a) => a.includes("décochée")));
assert.ok(unchecked.alertes.some((a) => a.includes("0,00 €")));
assert.equal(unchecked.mentionFrance.includes("6 480,00 € TTC"), false);
assert.equal(unchecked.mentionFrance.includes("Acompte demandé à la commande"), false);
assert.ok(unchecked.mentionConversion.includes("0 %"));
assert.ok(unchecked.mentionConversion.includes("0,00 € TTC"));
assert.equal(unchecked.rows.find((row) => row[0] === "Acompte HT")?.[1], "0,00 €");
assertMentionSafe(unchecked.mentionFrance, "unchecked france");
assertMentionSafe(unchecked.mentionConversion, "unchecked conversion");

const checkedZero = compute({ ...DEFAULTS, acompteDemande: true, pctAcompte: "0" });
assert.equal(checkedZero.document, "Devis");
assert.equal(checkedZero.acompteTtc, 0);
assert.equal(checkedZero.mentionFrance.includes("Acompte demandé à la commande"), false);
assert.ok(checkedZero.alertes.some((a) => a.includes("Aucun acompte demandé")));

const checkedThirty = compute({ ...DEFAULTS, acompteDemande: true, pctAcompte: "30" });
assert.equal(checkedThirty.document, "Facture pro forma");
assert.equal(checkedThirty.acompteTtc, 6480);
assert.ok(checkedThirty.mentionFrance.includes("30 %"));
assert.ok(checkedThirty.mentionFrance.includes("6 480,00 € TTC"));

const collectedUnchecked = compute({
  ...DEFAULTS,
  acompteDemande: false,
  acompteEncaisse: true,
  pctAcompte: "30",
});
assert.equal(collectedUnchecked.document, "Facture d'acompte");
assert.equal(collectedUnchecked.acompteTtc, 6480);
assert.ok(collectedUnchecked.mentionFrance.includes("6 480,00 € TTC"));

assert.ok(componentSrc.includes("Le taux saisi n'est pas appliqué") || componentSrc.includes("le taux saisi n'est pas appliqué"));

const avantZero = compute({ ...DEFAULTS, etape: "avant", acompteDemande: true, acompteEncaisse: false, pctAcompte: "0" });
assert.equal(avantZero.document, "Devis");
assert.ok(avantZero.alertes.some((a) => a.includes("Aucun acompte demandé : un devis suffit en général avant l'accord.")));

const apresUnchecked = compute({
  ...DEFAULTS,
  etape: "apres",
  acompteDemande: false,
  acompteEncaisse: false,
  pctAcompte: "30",
});
assert.equal(apresUnchecked.document, "Facture pro forma");
assert.equal(apresUnchecked.alertes.some((a) => a.includes("Aucun acompte demandé")), false);
assert.equal(apresUnchecked.alertes.some((a) => a.includes("un devis suffit")), false);

const apresCheckedZero = compute({
  ...DEFAULTS,
  etape: "apres",
  acompteDemande: true,
  acompteEncaisse: false,
  pctAcompte: "0",
});
assert.equal(apresCheckedZero.document, "Facture pro forma");
assert.equal(apresCheckedZero.alertes.some((a) => a.includes("Aucun acompte demandé")), false);
assert.equal(apresCheckedZero.alertes.some((a) => a.includes("un devis suffit")), false);

const collectedZeroChecked = compute({
  ...DEFAULTS,
  etape: "avant",
  acompteDemande: true,
  acompteEncaisse: true,
  pctAcompte: "0",
});
assert.equal(collectedZeroChecked.document, "Facture d'acompte");
assert.equal(collectedZeroChecked.alertes.some((a) => a.includes("Aucun acompte demandé")), false);
assert.equal(collectedZeroChecked.alertes.some((a) => a.includes("un devis suffit")), false);

const collectedZeroUnchecked = compute({
  ...DEFAULTS,
  etape: "avant",
  acompteDemande: false,
  acompteEncaisse: true,
  pctAcompte: "0",
});
assert.equal(collectedZeroUnchecked.document, "Facture d'acompte");
assert.equal(collectedZeroUnchecked.alertes.some((a) => a.includes("Aucun acompte demandé")), false);
assert.equal(collectedZeroUnchecked.alertes.some((a) => a.includes("un devis suffit")), false);

console.log("seo pm 2026-12-23 tests ok");
