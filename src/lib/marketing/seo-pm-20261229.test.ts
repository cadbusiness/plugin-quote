import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_CONSERVATION_DEVIS_2027,
  BLOG_TOOL_SEUILS_TRAVAUX_2027,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  DEFAULTS_DOC,
  DEFAULTS_DOSSIER,
  PRESET_EX1,
  PRESET_EX2,
  PRESET_LIMITE,
  PRESET_LOT1,
  PRESET_LOT2,
  PRESET_OLD,
  SLUG,
  addYears,
  buildView,
  computeDoc,
  computeDossier,
  fiscalEnd,
  formatDateFr,
  isDocOk,
  isDossierOk,
  isToolOk,
  validDate,
  type DocInput,
  type DossierInput,
} from "./calculateur-duree-conservation-devis-b2b-2027";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const ISO_DATE = /\d{4}-\d{2}-\d{2}/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "conservation-devis-b2b-archives-fiscales-dix-ans-2027";
const BLOG_PATH = "/blog/conservation-devis-b2b-archives-fiscales-dix-ans-2027";
const TOOL_PATH = "/outils/calculateur-duree-conservation-devis-b2b-2027";
const PRIOR_TOOL = "/outils/calculateur-seuils-travaux-publics-2027";
const DAY = "2026-12-29";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Calculateur de durée de conservation d'un devis B2B en 2027";
const TOOL_TEXT =
  "Calculez jusqu'à quand conserver un devis B2B : délai fiscal de 6 ou 10 ans, délai comptable à partir de la clôture et données des prospects non clients.";
const HUB_142 = "Cent quarante-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_141 = "Cent quarante et un outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

assert.equal(SLUG, "calculateur-duree-conservation-devis-b2b-2027");
assert.equal(BLOG_TOOL_CONSERVATION_DEVIS_2027, TOOL_PATH);
assert.equal(BLOG_TOOL_SEUILS_TRAVAUX_2027, PRIOR_TOOL);
assert.equal(BLOG_POSTS[3]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 22);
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
assert.equal(BLOG_TOOLS.at(-3)?.href, TOOL_PATH);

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
assert.ok(outilsHub.includes("calculateur-duree-conservation-devis-b2b-2027"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
{
  const start = outilsHub.indexOf('href: "/outils/calculateur-duree-conservation-devis-b2b-2027"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-seuils-travaux-publics-2027"'));
  assert.match(outilsHub.slice(start, start + 800), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 144);
assert.equal(BLOG_POSTS.length, 170);
assert.equal(outilsHubIntro(), HUB_142);
assert.equal(outilsHubIntro(144), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(141), HUB_141);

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
    if (path.startsWith("/c/") || path.startsWith("/signup") || path.startsWith("/b/") || path.startsWith("/images/")) continue;
    assert.ok(paths.includes(path), `${label} link not in routes.ts: ${path}`);
  }
}

function assertNoDashes(text: string, label: string) {
  assert.equal(FORBIDDEN.test(text), false, `${label} has a long dash or typographic minus`);
}

const blogRaw = readFileSync(join(blogDir, `${BLOG_SLUG}.md`), "utf8");
const blogBody = stripFrontmatter(blogRaw);
const title = blogRaw.match(/^title: "([\s\S]*?)"$/m)?.[1];
const description = blogRaw.match(/^description: "([\s\S]*?)"$/m)?.[1];
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title, title);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.description, description);
assert.equal(blogBody.split(/\s+/).filter(Boolean).length, 4423);
assert.equal(faqQuestionCount(blogBody), 10);
assert.deepEqual(faqFromMarkdown(blogBody), BLOG_FAQ[BLOG_SLUG]);
assertNoDashes(blogRaw, `${BLOG_SLUG} md`);
assertInternalLinks(blogBody, BLOG_SLUG);
assert.equal((blogBody.match(/!\[[^\]]*\]\(\/images\/blog\/visite-guidee-parcours-devis-b2b\/[^)]+\)/g) ?? []).length, 6);
const needles = [
  "1er janvier 2027",
  "loi n° 2026-534",
  "L102 B",
  "12 janvier 2021",
  "12 janvier 2031",
  "2 janvier 2021",
  "2 janvier 2031",
  "31 décembre 2020",
  "1er janvier 2021",
  TOOL_PATH,
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "Plan (PDF ou image)",
  "Ce document récapitule votre demande. Il n'est pas contractuel.",
  "Le I bis de l'article L102 B vise toujours les documents de la piste d'audit fiable",
  "Une nouvelle rédaction de ce I bis s'applique au 1er janvier 2027",
  "leur durée de conservation passe elle aussi de six à dix ans",
];
const norm = blogBody.replace(/[\u00a0\u202f]/g, " ");
for (const needle of needles) {
  assert.ok(norm.includes(needle), `${BLOG_SLUG} missing ${needle}`);
}
assert.doesNotMatch(blogBody, /I bis[\s\S]{0,160}abrog/i);
assert.doesNotMatch(blogBody, /abrog[\s\S]{0,160}I bis/i);
assert.doesNotMatch(blogBody, /Qualifié/);
assert.doesNotMatch(blogBody, /anonymis/i);
assert.doesNotMatch(blogBody, /Document indicatif, non contractuel/);
assert.doesNotMatch(blogBody, /1er septembre 2026/);
const html = articleHtml(blogBody);
assert.ok((blogBody.match(/^[-*] /gm) ?? []).length >= 1, `${BLOG_SLUG} bullet lists`);
assert.ok((html.match(/<ul/g) ?? []).length >= 1, `${BLOG_SLUG} bullet lists html`);
assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);
const blogFiles = readdirSync(blogDir).filter((name) => name.endsWith(".md"));
assert.equal(blogFiles.filter((name) => name.includes("conservation-devis-b2b-archives-fiscales")).length, 1);

const labels: string[] = QUOTE_STATUSES.map((status) => status.label);
assert.deepEqual(labels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);

function d(extra: Partial<DocInput> = {}): DocInput {
  return { ...DEFAULTS_DOC, ...extra };
}

assert.equal(formatDateFr("2021-01-12"), "12 janvier 2021");
assert.equal(formatDateFr("2027-01-01"), "1er janvier 2027");
assert.equal(formatDateFr("2031-01-12"), "12 janvier 2031");
assert.equal(validDate("2021-02-29"), false);
assert.equal(validDate("2020-02-29"), true);
assert.equal(addYears("2020-02-29", 6), "2026-02-28");
assert.equal(addYears("2020-02-29", 10), "2030-02-28");
assert.equal(addYears("2020-02-29", 4), "2024-02-29");

assert.equal(fiscalEnd("2020-12-31").end, "2026-12-31");
assert.equal(fiscalEnd("2020-12-31").years, 6);
assert.equal(fiscalEnd("2021-01-01").end, "2027-01-01");
assert.equal(fiscalEnd("2021-01-01").years, 6);
assert.equal(fiscalEnd("2021-01-02").end, "2031-01-02");
assert.equal(fiscalEnd("2021-01-02").years, 10);
assert.equal(fiscalEnd("2021-01-12").end, "2031-01-12");

const r1 = computeDoc(d());
assert.equal(isDocOk(r1), true);
if (isDocOk(r1)) {
  assert.equal(r1.old, "2027-01-12");
  assert.equal(r1.fiscal, "2031-01-12");
  assert.equal(r1.accounting, "2031-12-31");
  assert.equal(r1.final, "2031-12-31");
  assert.equal(r1.years, 10);
  assert.equal(r1.niveau, "ok");
  assert.ok(r1.verdict.includes("12 janvier 2031"));
  assert.ok(r1.verdict.includes("31 décembre 2031"));
  assert.equal(ISO_DATE.test(r1.verdict), false);
}
const noAcc = computeDoc(d({ accounting: "non", close: "" }));
assert.equal(isDocOk(noAcc) && noAcc.final, "2031-01-12");
assert.equal(isDocOk(noAcc) && noAcc.accounting, "");

const old = computeDoc(PRESET_OLD);
assert.equal(isDocOk(old) && old.final, "2026-11-18");
assert.equal(isDocOk(old) && old.years, 6);
assert.equal(isDocOk(old) && old.niveau, "warn");
assert.ok(isDocOk(old) && old.verdict.includes("passée"));

const limite = computeDoc(PRESET_LIMITE);
assert.equal(isDocOk(limite) && limite.final, "2031-01-02");
assert.equal(isDocOk(limite) && limite.years, 10);

const d2020 = computeDoc(d({ date: "2020-12-31", accounting: "non", close: "", review: "2026-12-29" }));
assert.equal(isDocOk(d2020) && d2020.years, 6);
assert.equal(isDocOk(d2020) && d2020.final, "2026-12-31");
const d2021a = computeDoc(d({ date: "2021-01-01", accounting: "non", close: "", review: "2026-12-29" }));
assert.equal(isDocOk(d2021a) && d2021a.years, 6);
assert.equal(isDocOk(d2021a) && d2021a.final, "2027-01-01");
const d2021b = computeDoc(d({ date: "2021-01-02", accounting: "non", close: "", review: "2026-12-29" }));
assert.equal(isDocOk(d2021b) && d2021b.years, 10);

const leap = computeDoc(d({ date: "2020-02-29", accounting: "oui", close: "2020-12-31", review: "2026-12-29" }));
assert.equal(isDocOk(leap) && leap.old, "2026-02-28");
assert.equal(isDocOk(leap) && leap.fiscal, "2026-02-28");
assert.ok(isDocOk(leap) && leap.verdict.includes("29 février"));

const prospect = computeDoc(PRESET_EX2);
assert.equal(isDocOk(prospect) && prospect.final, "2028-02-06");
assert.equal(isDocOk(prospect) && prospect.fiscal, "");
assert.equal(isDocOk(prospect) && prospect.years, 3);
assert.ok(isDocOk(prospect) && prospect.verdict.includes("6 février 2028"));
assert.equal(isDocOk(prospect) && prospect.verdict.includes("dix ans"), false);

const hold = computeDoc(d({ hold: "oui" }));
assert.equal(isDocOk(hold) && hold.held, true);
assert.equal(isDocOk(hold) && hold.niveau, "neg");
assert.ok(isDocOk(hold) && hold.verdict.includes("Ne détruisez pas"));
assert.equal(isDocOk(hold) && hold.verdict.includes("passée"), false);

const holdProspect = computeDoc({ ...PRESET_EX2, hold: "oui", date: "2020-01-01", contact: "2020-01-01" });
assert.equal(isDocOk(holdProspect) && holdProspect.niveau, "neg");

const L: DossierInput = { ...PRESET_LOT1 };
const lots1 = computeDossier(L);
assert.equal(isDossierOk(lots1), true);
if (isDossierOk(lots1)) {
  assert.deepEqual(lots1.ends, ["2031-01-12", "2031-03-04", "", "2031-04-22"]);
  assert.equal(lots1.count, 3);
  assert.equal(lots1.final, "2031-12-31");
  assert.ok(lots1.verdict.includes("31 décembre 2031"));
  assert.equal(lots1.verdict.includes("livraison"), false);
}
const lots2 = computeDossier(PRESET_LOT2);
assert.equal(isDossierOk(lots2) && lots2.count, 3);
assert.equal(isDossierOk(lots2) && lots2.final, "2036-09-30");
assert.equal(isDossierOk(lots2) && lots2.verdict.includes("avenant"), false);

for (const bad of ["", "abc", "2021-02-29", "2021-02-30", "1989-12-31", "2101-01-01"]) {
  assert.ok(computeDoc(d({ date: bad })).error, "Date acceptee : " + bad);
}
assert.ok(computeDoc(d({ type: "autre" })).error);
assert.ok(computeDoc(d({ close: "" })).error);
assert.ok(computeDoc(d({ close: "2020-12-31" })).error);
assert.ok(computeDoc(d({ review: "2020-01-01" })).error);
assert.ok(computeDoc(d({ accounting: "?" })).error);
assert.ok(computeDoc(d({ hold: "?" })).error);
assert.ok(computeDoc(d({ review: "" })).error);
assert.ok(computeDoc({ ...PRESET_EX2, contact: "" }).error);
assert.ok(computeDoc({ ...PRESET_EX2, contact: "2027-01-01" }).error);
assert.ok(computeDossier({ ...L, d1: "", d2: "", d4: "" }).error);
assert.ok(computeDossier({ ...L, d3: "2022-01-01" }).error);
assert.ok(computeDossier({ ...L, close: "x" }).error);
assert.ok(computeDossier({ ...L, d1: "2021-02-30" }).error);

function assertDocCoherent(input: DocInput, label: string) {
  const result = computeDoc(input);
  if (!isDocOk(result)) {
    assert.ok(result.error.length > 0, label);
    assertNoDashes(result.error, label);
    return;
  }
  const texts = [result.verdict, formatDateFr(result.final), formatDateFr(result.fiscal), formatDateFr(result.accounting)];
  for (const text of texts) {
    if (!text) continue;
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
    assert.equal(ISO_DATE.test(text), false, label + " iso " + text);
  }
  if (result.held) {
    assert.equal(result.niveau, "neg", label);
    assert.ok(result.verdict.includes("Ne détruisez pas"), label);
    assert.equal(result.verdict.includes("passée"), false, label);
  } else if (input.review > result.final) {
    assert.equal(result.niveau, "warn", label);
    assert.ok(result.verdict.includes("passée"), label);
    assert.equal(result.verdict.includes("Ne détruisez pas"), false, label);
  } else {
    assert.equal(result.niveau, "ok", label);
    assert.ok(result.verdict.includes("Conservez"), label);
  }
  if (result.type === "prospect") {
    assert.equal(result.fiscal, "", label);
    assert.equal(result.accounting, "", label);
    assert.equal(result.years, 3, label);
  } else {
    assert.equal(result.years === 10, result.extended, label);
    assert.equal(result.fiscal, fiscalEnd(input.date).end, label);
  }
}

function assertViewCoherent(docInput: DocInput, dossierInput: DossierInput, label: string) {
  const view = buildView(docInput, dossierInput);
  if (!isToolOk(view)) {
    assert.ok(view.error.length > 0, label);
    return;
  }
  assert.equal(view.alertes.some((item) => item.includes("Incohérence interne")), false, label);
  const texts = [...view.alertes, ...view.textes.map((item) => item.text), view.doc.verdict, view.dossier.verdict];
  for (const text of texts) {
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
    assert.equal(ISO_DATE.test(text), false, label + " iso " + text);
  }
  const fiche = view.textes[1]?.text ?? "";
  if (!dossierInput.d2) assert.equal(fiche.toLowerCase().includes("avenant"), false, label + " avenant absent");
  if (!dossierInput.d3) assert.equal(fiche.toLowerCase().includes("livraison"), false, label + " livraison absente");
  if (dossierInput.d1) assert.ok(fiche.includes("Devis accepté"), label);
  if (dossierInput.d4) assert.ok(fiche.includes("Facture"), label);
  if (view.doc.held) {
    assert.ok(view.textes[2]?.text.includes("Ne pas détruire"), label);
    assert.equal(view.textes[2]?.text.includes("Aucun contrôle"), false, label);
    assert.ok(view.alertes.some((item) => item.includes("ne détruisez")), label);
  } else {
    assert.ok(view.textes[2]?.text.includes("Aucun contrôle"), label);
    assert.equal(view.textes[2]?.text.includes("Ne pas détruire le dossier avant la fin du contrôle"), false, label);
  }
  assert.ok(view.textes[2]?.text.includes(formatDateFr(view.doc.final)), label + " texte 3 date bloc 1");
  if (view.doc.final !== view.dossier.final) {
    assert.equal(view.textes[2]?.text.includes(formatDateFr(view.dossier.final)), false, label + " texte 3 ne reprend pas la date du bloc 2");
  }
  if (view.doc.type === "prospect") {
    assert.ok(view.textes[0]?.text.includes("trois ans"), label);
    assert.equal(view.textes[0]?.text.includes("échéance fiscale retenue"), false, label);
  } else {
    assert.ok(view.textes[0]?.text.includes("échéance fiscale retenue"), label);
  }
}

const presets: Array<[DocInput, DossierInput, string]> = [
  [PRESET_EX1, PRESET_LOT1, "ex1"],
  [PRESET_OLD, PRESET_LOT1, "old"],
  [PRESET_LIMITE, PRESET_LOT1, "limite"],
  [PRESET_EX2, PRESET_LOT1, "ex2"],
  [PRESET_EX1, PRESET_LOT2, "lot2"],
  [DEFAULTS_DOC, DEFAULTS_DOSSIER, "defaults"],
];
for (const [docInput, dossierInput, label] of presets) {
  assertDocCoherent(docInput, label + " doc");
  assert.equal(isDossierOk(computeDossier(dossierInput)), true, label + " dossier");
  assertViewCoherent(docInput, dossierInput, label + " view");
}

assertDocCoherent(d({ date: "2020-12-31", accounting: "non", close: "" }), "31/12/2020");
assertDocCoherent(d({ date: "2021-01-01", accounting: "non", close: "" }), "01/01/2021");
assertDocCoherent(d({ date: "2021-01-02", accounting: "non", close: "" }), "02/01/2021");
assertDocCoherent(d({ date: "2020-02-29", close: "2020-12-31" }), "29 fevrier");
assertDocCoherent(PRESET_EX2, "prospect");
assertDocCoherent(d({ hold: "oui" }), "controle");
assertDocCoherent({ ...PRESET_EX2, hold: "oui" }, "litige prospect");
assertViewCoherent(d({ hold: "oui" }), PRESET_LOT1, "hold view");
assertViewCoherent(PRESET_EX2, PRESET_LOT2, "prospect lot2");
assertViewCoherent(PRESET_EX1, { ...PRESET_LOT1, d2: "", d3: "" }, "sans avenant");

assert.equal(isDocOk(computeDoc(PRESET_EX1)), true);
assert.equal(isDossierOk(computeDossier(PRESET_LOT1)), true);
assert.equal(isToolOk(buildView(PRESET_EX1, PRESET_LOT1)), true);

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/calculateur-duree-conservation-devis-b2b-2027/page.tsx"), "utf8");
const componentSrc = readFileSync(join(process.cwd(), "src/components/marketing/calculateur-duree-conservation-devis-b2b-2027.tsx"), "utf8");
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/calculateur-duree-conservation-devis-b2b-2027.ts"), "utf8");
assert.ok(pageSrc.includes(TOOL_TITLE) || pageSrc.includes("Calculateur de durée de conservation d'un devis B2B"));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.equal(pageSrc.includes("new Date("), false);
assert.ok(componentSrc.includes("<CopyButton "));
assert.ok(pageSrc.includes("Plan (PDF ou image)"));
assert.ok(pageSrc.includes("Ce document récapitule votre demande. Il n'est pas contractuel."));
assert.ok(pageSrc.includes("n'est pas un service d'archivage légal"));
for (const href of [
  BLOG_PATH,
  "/blog/rgpd-demande-devis-b2b-consentement-conservation",
  "/blog/versions-historique-devis-b2b",
  "/blog/validite-expiration-devis-b2b",
  "/blog/facture-pro-forma-difference-devis-valeur-juridique-tva-b2b",
  "/blog/travaux-supplementaires-avenant-devis-b2b",
  "/blog/pieces-jointes-plans-photos-devis-b2b",
  "/blog/facturation-electronique-2026-devis-b2b-tpe-pme",
  "/blog/analyser-devis-perdus-motifs-perte-b2b",
  "/outils/generateur-mention-rgpd-formulaire-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils")) {
    assert.ok(paths.includes(href), href);
  }
}
for (const rel of [
  "src/lib/marketing/calculateur-duree-conservation-devis-b2b-2027.ts",
  "src/components/marketing/calculateur-duree-conservation-devis-b2b-2027.tsx",
  "src/app/(marketing)/outils/calculateur-duree-conservation-devis-b2b-2027/page.tsx",
  "src/lib/marketing/seo-pm-20261229.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
]) {
  assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
}
assertNoDashes(libSrc, "lib");
assertNoDashes(TOOL_TITLE, "title");
assertNoDashes(TOOL_TEXT, "text");
assertNoDashes(HUB_142, "hub");

console.log("seo pm 2026-12-29 tests ok");
