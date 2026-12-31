import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_FORMATION_OPCO,
  BLOG_TOOL_INDEXATION_CARBURANT,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  DEFAULT_CHECKS,
  DEFAULTS,
  SLUG,
  buildView,
  diagnoseFormationDevis,
  formatEuro,
  formatPct,
  generateFormationMentions,
  scoreMentionsConvention,
  simulateFormationDevis,
  type ContextId,
  type FormationInput,
} from "./verificateur-devis-formation-opco-tva";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "devis-formation-professionnelle-b2b-convention-opco-qualiopi-tva";
const BLOG_PATH = "/blog/devis-formation-professionnelle-b2b-convention-opco-qualiopi-tva";
const TOOL_PATH = "/outils/verificateur-devis-formation-opco-tva";
const PRIOR_TOOL = "/outils/calculateur-indexation-carburant-pied-facture-devis";
const DAY = "2026-12-24";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur de devis formation professionnelle B2B : convention, OPCO et TVA";
const TOOL_TEXT =
  "Vérifiez si le devis peut tenir lieu de convention (L. 6353-1 et D. 6353-1), le taux de distanciel, la TVA (CGI 261-4-4°a), la part OPCO, le reste à charge et une inexécution partielle (L. 6354-1), puis copiez 3 clauses. Outil d'aide, pas un avis fiscal.";
const HUB_138 = "Cent quarante-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_137 = "Cent trente-sept outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

assert.equal(SLUG, "verificateur-devis-formation-opco-tva");
assert.equal(BLOG_TOOL_FORMATION_OPCO, TOOL_PATH);
assert.equal(BLOG_TOOL_INDEXATION_CARBURANT, PRIOR_TOOL);
assert.equal(BLOG_POSTS[9]?.slug, BLOG_SLUG);
assert.equal(BLOG_POSTS[10]?.slug, "indexation-carburant-pied-de-facture-transport-devis-b2b");
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["catalogue", "funnel"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 35);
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
assert.equal(BLOG_TOOLS.at(-7)?.href, TOOL_PATH);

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
assert.ok(outilsHub.includes("verificateur-devis-formation-opco-tva"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur de devis formation professionnelle B2B"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-devis-formation-opco-tva"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/calculateur-indexation-carburant-pied-facture-devis"'));
  assert.match(outilsHub.slice(start, start + 800), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 144);
assert.equal(BLOG_POSTS.length, 170);
assert.equal(outilsHubIntro(), HUB_138);
assert.equal(outilsHubIntro(144), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(137), HUB_137);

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
assert.equal(blogBody.split(/\s+/).filter(Boolean).length, 7057);
assert.equal(faqQuestionCount(blogBody), 10);
assert.deepEqual(faqFromMarkdown(blogBody), BLOG_FAQ[BLOG_SLUG]);
assertNoDashes(blogRaw, "blog md");
assertInternalLinks(blogBody, BLOG_SLUG);
assert.doesNotMatch(blogBody, /Qualifié/);
assert.ok(blogBody.includes("ces zones dédiées"));
assert.ok(blogBody.includes("Plan (PDF ou image)"));
assert.ok(blogBody.includes("Compléter la demande"));
assert.ok(blogBody.includes("ne génère pas de convention de formation signée"));
assert.ok(blogBody.includes("ne calcule pas la TVA ni les plafonds OPCO"));
assert.ok(blogBody.includes(TOOL_PATH));
assert.ok(blogBody.includes("/signup?plan=free"));
assert.ok(blogBody.includes("/c/demo/rayonnage"));
assert.ok(blogBody.includes("Commencée"));
assert.ok(blogBody.includes("En attente"));
assert.ok(blogBody.includes("3 200,00"));
assert.ok(blogBody.includes("33,3"));
assert.ok(blogBody.includes("3 104,00"));
assert.ok(blogBody.includes("L. 6353-1"));
assert.ok(blogBody.includes("D. 6353-1"));
assert.ok(blogBody.includes("L. 6354-1"));
const html = articleHtml(blogBody);
assert.ok((blogBody.match(/^[-*] /gm) ?? []).length >= 1);
assert.ok((html.match(/<ul/g) ?? []).length >= 1);
assert.equal(existsSync(join(blogDir, `${BLOG_SLUG}.md`)), true);

const labels: string[] = QUOTE_STATUSES.map((status) => status.label);
assert.deepEqual(labels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);

const EX1 = {
  contexte: "opco_subrogation",
  ndaActif: true,
  qualiopiActif: true,
  attestationTvaDreets: true,
  franchiseTva: false,
  fraisAnnexesLies: false,
  montantPedagoHt: 3200,
  fraisAnnexesHt: 0,
  dureeTotaleH: 14,
  heuresDistancielH: 0,
  plafondOpcoHt: 2100,
  heuresNonRealiseesH: 0,
  tauxDeditPct: 50,
};
const d1 = diagnoseFormationDevis(EX1);
assert.equal(d1.statut, "ok");
assert.equal(d1.regimeTva, "exonere_261");
const s1 = simulateFormationDevis(EX1);
assert.equal(s1.tauxFoadPct, 0);
assert.equal(s1.totalHt, 3200);
assert.equal(s1.totalTva, 0);
assert.equal(s1.totalTtc, 3200);
assert.equal(s1.partOpcoHt, 2100);
assert.equal(s1.resteAChargeEntrepriseHt, 1100);
assert.equal(s1.resteAChargeEntrepriseTtc, 1100);

const EX2 = {
  contexte: "opco_subrogation",
  ndaActif: true,
  qualiopiActif: true,
  attestationTvaDreets: false,
  franchiseTva: false,
  fraisAnnexesLies: false,
  montantPedagoHt: 4500,
  fraisAnnexesHt: 420,
  dureeTotaleH: 21,
  heuresDistancielH: 7,
  plafondOpcoHt: 2800,
  heuresNonRealiseesH: 0,
  tauxDeditPct: 50,
};
const d2 = diagnoseFormationDevis(EX2);
assert.equal(d2.statut, "ok");
assert.equal(d2.regimeTva, "tva_20");
const s2 = simulateFormationDevis(EX2);
assert.equal(s2.tauxFoadPct, 33.3);
assert.equal(s2.totalHt, 4920);
assert.equal(s2.totalTva, 984);
assert.equal(s2.totalTtc, 5904);
assert.equal(s2.partOpcoHt, 2800);
assert.equal(s2.resteAChargeEntrepriseHt, 2120);
assert.equal(s2.resteAChargeEntrepriseTtc, 3104);
const s2b = simulateFormationDevis({ ...EX2, heuresNonRealiseesH: 7 });
assert.equal(s2b.montantRealiseHt, 3000);
assert.equal(s2b.montantInexecuteHt, 1500);
assert.equal(s2b.indemniteDeditClient, 750);
assert.equal(s2b.partOpcoHt, 2800);

assert.equal(diagnoseFormationDevis({ ...EX1, qualiopiActif: false }).statut, "bad");
assert.equal(diagnoseFormationDevis({ ...EX1, ndaActif: false }).statut, "bad");
assert.equal(diagnoseFormationDevis({ ...EX1, contexte: "fonds_propres", qualiopiActif: false }).statut, "warn");
assert.equal(diagnoseFormationDevis({ ...EX1, contexte: "sous_traitance" }).statut, "warn");
assert.equal(simulateFormationDevis({ ...EX1, contexte: "fonds_propres" }).partOpcoHt, 0);

const fullChecks = { ...DEFAULT_CHECKS };
assert.equal(scoreMentionsConvention(fullChecks).score, 7);
assert.equal(scoreMentionsConvention(fullChecks).statut, "ok");
assert.equal(scoreMentionsConvention({ ...fullChecks, dureeTauxFoad: false, clauseL6354: false }).statut, "warn");
assert.equal(scoreMentionsConvention({ nda: true }).statut, "bad");

const edge = simulateFormationDevis({ ...EX1, montantPedagoHt: -100, dureeTotaleH: 0, heuresDistancielH: 10, tauxDeditPct: 150 });
assert.equal(edge.totalHt, 0);
assert.equal(edge.tauxFoadPct, 0);
assert.equal(formatEuro(-125.5), "-125,50 €");
assert.equal(formatEuro(-125.5).includes("- "), false);
assert.equal(formatPct(33.3), "33,3 %");
assert.equal(formatPct(0), "0 %");
assert.equal(formatPct(50), "50 %");
assert.equal(formatEuro(0), "0,00 €");
assert.equal(formatEuro(3104), "3 104,00 €");
const clausesEx2 = generateFormationMentions(EX2, s2);
assert.ok(clausesEx2.convention.includes("33,3 %"));
assert.ok(clausesEx2.opcoTva.includes("3 104,00 €"));
assert.ok(clausesEx2.dedit.includes("L. 6354-1"));

function cents(n: number) {
  return Math.round(n * 100);
}

function assertCoherent(input: FormationInput, label: string) {
  const view = buildView({ ...input, checks: input.checks ?? fullChecks });
  const { sim, money, clauses, diag } = view;
  const texts = [
    diag.titre,
    diag.resume,
    ...diag.alertes,
    ...diag.notes,
    view.badge,
    view.scoreLine,
    view.inexecText ?? "",
    view.tvaLabel,
    clauses.convention,
    clauses.opcoTva,
    clauses.dedit,
    formatEuro(sim.totalTtc),
    formatEuro(sim.totalTva),
    formatEuro(money.partOpcoHt),
    formatEuro(money.aReglerTtc),
    formatEuro(money.resteHt),
    formatPct(sim.tauxFoadPct),
  ];
  for (const text of texts) {
    assert.equal(BAD.test(text), false, label + " " + text);
    assertNoDashes(text, label);
    assert.equal(/(^|[\s:])-\s+\d/.test(text), false, label + " spaced minus " + text);
  }
  assert.equal(cents(money.partOpcoHt + money.resteHt), cents(sim.totalFacturableHt), label + " split HT");
  assert.equal(cents(money.resteTtc), cents(money.resteHt + sim.tvaFacturable), label + " reste TTC");
  assert.equal(cents(sim.totalTtc), cents(sim.totalHt + sim.totalTva), label + " total TTC");
  assert.equal(cents(sim.totalTtcFacturable), cents(sim.totalFacturableHt + sim.tvaFacturable), label + " total facturable TTC");
  if (sim.nonRealH === 0) {
    assert.equal(sim.totalFacturableHt, sim.totalHt, label + " facturable inchangé");
    assert.equal(sim.tvaFacturable, sim.totalTva, label + " tva inchangée");
    assert.equal(sim.totalTtcFacturable, sim.totalTtc, label + " ttc inchangé");
  } else {
    assert.equal(cents(sim.totalFacturableHt), cents(sim.montantRealiseHt + sim.fraisHt), label + " facturable");
    assert.ok(money.resteHt <= sim.fraisHt + 0.001 || money.partOpcoHt < sim.montantRealiseHt, label + " heures non réalisées hors reste");
    assert.ok(clauses.opcoTva.includes("facturation distincte à la seule charge de l'entreprise"), label + " dédit séparé");
    assert.equal(clauses.opcoTva.includes("intégralité du prix (" + formatEuro(sim.totalTtc) + ")"), false, label + " fallback devis initial");
  }
  assert.equal(cents(sim.montantRealiseHt + sim.montantInexecuteHt), cents(sim.pedagoHt), label + " heures");
  assert.ok(sim.partOpcoHt <= sim.montantRealiseHt + 0.001, label + " part vs réalisé");
  assert.ok(sim.tauxFoadPct >= 0 && sim.tauxFoadPct <= 100, label + " foad");
  assert.ok(clauses.convention.includes(formatPct(sim.tauxFoadPct)), label + " clause foad");
  if (sim.nonRealH > 0) assert.ok(clauses.convention.includes(formatEuro(sim.totalFacturableHt)), label + " clause facturable");
  else assert.ok(clauses.convention.includes(formatEuro(sim.totalHt)), label + " clause ht");
  assert.ok(clauses.opcoTva.includes(formatEuro(money.partOpcoHt)) || !diag.isOpco, label + " clause part");
  assert.ok(clauses.opcoTva.includes(formatEuro(money.aReglerTtc)), label + " clause a regler");
  assert.ok(clauses.dedit.includes("L. 6354-1"), label);
  assert.equal(clauses.dedit.includes("OPCO"), true, label);
  if (diag.regimeTva === "tva_20") {
    assert.ok(clauses.convention.includes("TVA au taux normal de 20 % (" + formatEuro(sim.tvaFacturable) + ")"), label + " tva 20");
  } else {
    assert.equal(clauses.convention.includes("TVA au taux normal de 20 %"), false, label);
  }
  if (sim.tauxTvaFrais > 0 && sim.fraisHt > 0) {
    assert.ok(clauses.convention.includes("20 %"), label + " frais taxés");
    assert.ok(clauses.convention.includes(formatEuro(sim.tvaFrais)), label + " tva frais");
  }
  if (diag.isOpco && (!diag.nda || !diag.qualiopi)) {
    assert.equal(diag.statut, "bad", label);
    assert.equal(money.blocked, true, label);
    assert.equal(money.partOpcoHt, 0, label);
    assert.equal(view.badge, "Blocage probable", label);
    assert.ok(diag.alertes.length > 0, label);
    assert.equal(diag.titre.includes("fonds propres") && diag.contexte !== "fonds_propres", false, label);
  }
  if (!diag.isOpco) {
    assert.equal(sim.partOpcoHt, 0, label);
    assert.equal(money.partOpcoHt, 0, label);
  }
  if (diag.contexte === "fonds_propres" && diag.nda && !diag.qualiopi) {
    assert.equal(diag.statut, "warn", label);
    assert.equal(diag.titre.includes("OPCO"), false, label + " titre fonds propres");
    assert.ok(clauses.opcoTva.includes("non éligible") || clauses.opcoTva.includes("non certifié Qualiopi"), label);
  }
  if (diag.contexte === "opco_direct" && !money.blocked) {
    assert.equal(money.aReglerTtc, sim.totalTtcFacturable, label);
    assert.equal(money.showNet, true, label);
    assert.ok(clauses.opcoTva.includes("règle la totalité"), label);
  }
  if (diag.contexte === "opco_subrogation" && !money.blocked) {
    assert.equal(money.aReglerTtc, money.resteTtc, label);
    assert.equal(money.showNet, false, label);
    assert.ok(clauses.opcoTva.includes("Reste à charge"), label);
  }
  if (diag.contexte === "sous_traitance") {
    assert.ok(clauses.opcoTva.includes("donneur d'ordre"), label);
    if (!diag.nda) assert.equal(diag.titre.includes("prise en charge OPCO"), false, label);
  }
  if (sim.nonRealH > 0) {
    assert.ok(view.inexecText?.includes(formatEuro(sim.montantRealiseHt)), label);
    assert.ok(view.inexecText?.includes(formatEuro(sim.montantInexecuteHt)), label);
    assert.ok(view.inexecText?.includes(formatEuro(sim.indemniteDeditClient)), label);
    assert.ok(view.inexecText?.includes("entreprise cliente uniquement"), label);
  } else {
    assert.equal(view.inexecText, null, label);
  }
  if (diag.regimeTva === "exonere_261" && sim.tvaFacturable === 0) assert.ok(clauses.convention.includes("Exonération de TVA"), label);
  if (diag.regimeTva === "franchise_293b") assert.ok(clauses.convention.includes("293 B"), label);
  if (diag.alertes.some((item) => item.includes("refusera la prise en charge")) && money.partOpcoHt > 0) {
    assert.fail(label + " alerte de refus avec une part OPCO positive");
  }
}

const contexts: ContextId[] = ["opco_subrogation", "opco_direct", "fonds_propres", "sous_traitance"];
const flags = [false, true];
const numerics = [
  { montantPedagoHt: 3200, fraisAnnexesHt: 0, dureeTotaleH: 14, heuresDistancielH: 0, plafondOpcoHt: 2100, heuresNonRealiseesH: 0, tauxDeditPct: 50 },
  { montantPedagoHt: 4500, fraisAnnexesHt: 420, dureeTotaleH: 21, heuresDistancielH: 7, plafondOpcoHt: 2800, heuresNonRealiseesH: 7, tauxDeditPct: 50 },
  { montantPedagoHt: 0, fraisAnnexesHt: 0, dureeTotaleH: 0, heuresDistancielH: 0, plafondOpcoHt: 0, heuresNonRealiseesH: 0, tauxDeditPct: 0 },
  { montantPedagoHt: -50, fraisAnnexesHt: -10, dureeTotaleH: 0, heuresDistancielH: 8, plafondOpcoHt: -5, heuresNonRealiseesH: 4, tauxDeditPct: 150 },
  { montantPedagoHt: 1000, fraisAnnexesHt: 200, dureeTotaleH: 10, heuresDistancielH: 10, plafondOpcoHt: 5000, heuresNonRealiseesH: 10, tauxDeditPct: 100 },
  { montantPedagoHt: 800, fraisAnnexesHt: 0, dureeTotaleH: 8, heuresDistancielH: 3, plafondOpcoHt: 900, heuresNonRealiseesH: 5, tauxDeditPct: 0 },
];
for (const contexte of contexts) {
  for (const ndaActif of flags) {
    for (const qualiopiActif of flags) {
      for (const attestationTvaDreets of flags) {
        for (const franchiseTva of flags) {
          for (const fraisAnnexesLies of flags) {
            for (const numbers of numerics) {
              assertCoherent(
                {
                  contexte,
                  ndaActif,
                  qualiopiActif,
                  attestationTvaDreets,
                  franchiseTva,
                  fraisAnnexesLies,
                  ...numbers,
                  checks: fullChecks,
                },
                [contexte, ndaActif, qualiopiActif, attestationTvaDreets, franchiseTva, fraisAnnexesLies, numbers.montantPedagoHt, numbers.heuresNonRealiseesH].join("/"),
              );
            }
          }
        }
      }
    }
  }
}

const repro7 = buildView({ ...EX1, heuresNonRealiseesH: 7, checks: fullChecks });
assert.equal(repro7.sim.montantRealiseHt, 1600);
assert.equal(repro7.sim.montantInexecuteHt, 1600);
assert.equal(repro7.money.partOpcoHt, 1600);
assert.equal(repro7.money.resteHt, 0);
assert.equal(repro7.money.resteTtc, 0);
assert.equal(repro7.sim.tvaFacturable, 0);
assert.equal(repro7.clauses.opcoTva.includes("1 600,00 €") && repro7.clauses.opcoTva.includes("Reste à charge estimé entreprise (TTC, TVA incluse) : 1 600,00 €"), false);
assert.equal(repro7.clauses.opcoTva.includes("intégralité du prix (3 200,00 €)"), false);
assert.ok(repro7.clauses.opcoTva.includes("Reste à charge estimé entreprise (TTC, TVA incluse) : 0,00 €"));
assert.ok(repro7.clauses.opcoTva.includes("facturation distincte à la seule charge de l'entreprise"));
assert.ok(repro7.inexecText?.includes("1 600,00 €"));

const repro14 = buildView({ ...EX1, heuresNonRealiseesH: 14, checks: fullChecks });
assert.equal(repro14.sim.montantRealiseHt, 0);
assert.equal(repro14.sim.montantInexecuteHt, 3200);
assert.equal(repro14.money.partOpcoHt, 0);
assert.equal(repro14.money.resteHt, 0);
assert.equal(repro14.money.resteTtc, 0);
assert.equal(repro14.clauses.opcoTva.includes("intégralité du prix (3 200,00 €)"), false);
assert.ok(repro14.clauses.opcoTva.includes("0,00 €"));

const repro10 = buildView({ ...EX2, heuresNonRealiseesH: 10, checks: fullChecks });
assert.equal(repro10.sim.montantRealiseHt, 2357.14);
assert.equal(repro10.sim.fraisHt, 420);
assert.equal(repro10.sim.totalFacturableHt, 2777.14);
assert.equal(repro10.money.partOpcoHt, 2357.14);
assert.equal(repro10.money.resteHt, 420);
assert.equal(repro10.sim.tvaFacturable, 555.43);
assert.equal(repro10.sim.totalTva, 984);
assert.equal(repro10.money.resteTtc, 975.43);
assert.equal(repro10.sim.totalTtcFacturable, 3332.57);
assert.ok(repro10.clauses.convention.includes("555,43 €"));
assert.equal(repro10.clauses.convention.includes("984,00 €"), false);
assert.ok(repro10.clauses.opcoTva.includes("975,43 €"));

const zeroHour = buildView({ ...EX1, heuresNonRealiseesH: 0, checks: fullChecks });
assert.equal(zeroHour.sim.totalFacturableHt, zeroHour.sim.totalHt);
assert.equal(zeroHour.money.resteHt, 1100);
assert.equal(zeroHour.money.resteTtc, 1100);
assert.ok(zeroHour.clauses.opcoTva.includes("intégralité du prix (3 200,00 €)"));

const defaultView = buildView({ ...DEFAULTS, checks: fullChecks });
assert.equal(defaultView.diag.statut, "ok");
assert.equal(defaultView.sim.partOpcoHt, 2100);
assert.equal(formatEuro(defaultView.money.aReglerTtc), "1 100,00 €");
assert.equal(formatPct(defaultView.sim.tauxFoadPct), "0 %");
assert.equal(defaultView.score.score, 7);

const pageSrc = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/verificateur-devis-formation-opco-tva/page.tsx"), "utf8");
const componentSrc = readFileSync(join(process.cwd(), "src/components/marketing/verificateur-devis-formation-opco-tva.tsx"), "utf8");
const libSrc = readFileSync(join(process.cwd(), "src/lib/marketing/verificateur-devis-formation-opco-tva.ts"), "utf8");
assert.ok(pageSrc.includes(TOOL_TITLE));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<ClauseBlock /g) ?? []).length, 3);
assert.ok(componentSrc.includes("<CopyButton "));
assert.ok(pageSrc.includes("ne génère pas de convention de formation signée"));
assert.ok(pageSrc.includes("ces zones dédiées"));
for (const href of [
  BLOG_PATH,
  "/secteurs/funnel-devis-formation-professionnelle",
  "/blog/mentions-obligatoires-devis-france",
  "/blog/tva-ht-ttc-devis-b2b-france",
  "/blog/acomptes-echeances-devis-b2b",
  "/blog/annulation-commande-devis-b2b-arrhes-dedit-clause-penale",
  "/blog/facture-pro-forma-difference-devis-valeur-juridique-tva-b2b",
  "/blog/debours-frais-refactures-reel-tva-devis-b2b",
  "/outils/calculateur-tva-devis-ht-ttc",
  "/outils/calculateur-acompte-devis",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/secteurs")) {
    assert.ok(paths.includes(href), href);
  }
}
for (const rel of [
  "src/lib/marketing/verificateur-devis-formation-opco-tva.ts",
  "src/components/marketing/verificateur-devis-formation-opco-tva.tsx",
  "src/app/(marketing)/outils/verificateur-devis-formation-opco-tva/page.tsx",
  "src/lib/marketing/seo-pm-20261224.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
]) {
  assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
}
assertNoDashes(libSrc, "lib");
assertNoDashes(TOOL_TITLE, "title");
assertNoDashes(TOOL_TEXT, "text");
assertNoDashes(HUB_138, "hub");

console.log("seo pm 2026-12-24 tests ok");
