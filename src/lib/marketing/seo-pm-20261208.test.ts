import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import sitemap from "../../app/sitemap";
import { articleHtml } from "./article-html";
import {
  BLOG_DEMO_SHOTS,
  BLOG_POSTS,
  BLOG_TAG_DEFS,
  BLOG_TOOL_ANTICORRUPTION_FOURNISSEUR,
  BLOG_TOOL_SOUS_TRAITANCE_RGPD,
  BLOG_TOOLS,
  outilsHubIntro,
} from "./blog";
import { BLOG_FAQ } from "./blog-faq";
import { stripFrontmatter } from "./load-post";
import { MARKETING_ROUTES } from "./routes";
import { QUOTE_STATUSES } from "../crm/seed";
import {
  DEFAULTS,
  LABEL_SETS,
  NUM_BOUNDS,
  NUM_IDS,
  POINTS,
  SLUG,
  STATUT_LABELS,
  clampNum,
  computeQuestionnaire,
  dec,
  fmtEur,
  fmtNum,
  fmtPct,
  fmtQte,
  normalize,
  pluriel,
  round2,
} from "./verificateur-questionnaire-anticorruption-fournisseur";

const FORBIDDEN = /[\u2014\u2013\u2212]/;
const BAD = /undefined|NaN|Infinity|\bnull\b|\[object/;
const blogDir = join(process.cwd(), "src/content/blog");
const BLOG_SLUG = "questionnaire-anticorruption-sapin-2-evaluation-fournisseur-devis-b2b";
const BLOG_PATH = "/blog/questionnaire-anticorruption-sapin-2-evaluation-fournisseur-devis-b2b";
const TOOL_PATH = "/outils/verificateur-questionnaire-anticorruption-fournisseur";
const PRIOR_TOOL = "/outils/verificateur-sous-traitance-rgpd-article-28";
const DAY = "2026-12-08";
const DAY_PATHS = [BLOG_PATH, TOOL_PATH];
const TOOL_TITLE = "Vérificateur de questionnaire anticorruption fournisseur";
const TOOL_TEXT =
  "Le client vous envoie son questionnaire anticorruption avant de commander : quinze points, seuils de l'article 17, coût du cadre, clause du devis et courriel au service achats.";
const HUB_114 = "Cent trente-quatre outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";
const HUB_113 = "Cent treize outils publics. Le logiciel, ensuite, envoie vraiment les e-mails.";

type Controle = { id: string; point: string; statut: string; texte: string };
type Resultat = {
  controles: Controle[];
  nbOk: number;
  nbWarn: number;
  nbBad: number;
  nbInfo: number;
  etat: string;
  niveau: string;
  verdict: string;
  assujetti: boolean;
  coutReponse: number;
  coutMise: number;
  coutSuivi: number;
  coutTotal: number;
  montantDuree: number;
  part: number | null;
  commissionAn: number;
  commissionTotal: number;
  ecartCadeau: number;
  joursManquants: number;
  clause: string;
  actions: string[];
  message: string;
  recap: string;
};

const run = (overrides: Record<string, string> = {}) =>
  computeQuestionnaire({ ...DEFAULTS, ...overrides }) as unknown as Resultat;
const S = (result: Resultat) => result.controles.map((item) => item.statut).join(",");
function C(result: Resultat, id: string) {
  const item = result.controles.find((row) => row.id === id);
  assert.ok(item, id);
  return item;
}

assert.equal(SLUG, "verificateur-questionnaire-anticorruption-fournisseur");
assert.equal(BLOG_TOOL_ANTICORRUPTION_FOURNISSEUR, TOOL_PATH);
assert.equal(BLOG_TOOL_SOUS_TRAITANCE_RGPD, PRIOR_TOOL);
assert.equal(BLOG_POSTS[30]?.slug, BLOG_SLUG);
assert.deepEqual(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.tags, ["funnel", "relances"]);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.ctaHref, "https://www.quotebuilder.co/signup?plan=free");
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.cover, BLOG_DEMO_SHOTS.devisDetail);
assert.equal(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.readingMinutes, 42);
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
assert.ok(paths.indexOf(BLOG_PATH) > paths.indexOf("/blog/produits-defectueux-directive-2024-2853-logiciel-composant-devis-b2b"));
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
assert.ok(llms.includes(`Vérificateur de questionnaire anticorruption fournisseur (loi Sapin II) : https://www.quotebuilder.co${TOOL_PATH}`));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`) > llms.indexOf("https://www.quotebuilder.co/blog/produits-defectueux-directive-2024-2853-logiciel-composant-devis-b2b"));
assert.ok(llms.indexOf(`https://www.quotebuilder.co${TOOL_PATH}`) > llms.indexOf(`https://www.quotebuilder.co${BLOG_PATH}`));

const outilsHub = readFileSync(join(process.cwd(), "src/app/(marketing)/outils/page.tsx"), "utf8");
assert.ok(outilsHub.includes("verificateur-questionnaire-anticorruption-fournisseur"));
assert.ok(outilsHub.includes(TOOL_TITLE));
assert.ok(outilsHub.includes(TOOL_TEXT));
assert.ok(outilsHub.includes("vérificateur de questionnaire anticorruption fournisseur"));
{
  const start = outilsHub.indexOf('href: "/outils/verificateur-questionnaire-anticorruption-fournisseur"');
  assert.ok(start > outilsHub.indexOf('href: "/outils/verificateur-sous-traitance-rgpd-article-28"'));
  assert.match(outilsHub.slice(start, start + 700), /eyebrow: "Pilotage"/);
}
assert.ok(outilsHub.includes("outilsHubIntro()"));

assert.equal(BLOG_TOOLS.length, 134);
assert.equal(BLOG_POSTS.length, 155);
assert.equal(outilsHubIntro(), HUB_114);
assert.equal(outilsHubIntro(134), outilsHubIntro());
assert.equal(outilsHubIntro(BLOG_TOOLS.length), outilsHubIntro());
assert.equal(outilsHubIntro(113), HUB_113);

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
  assert.ok((html.match(/<blockquote/g) ?? []).length >= 1, `${slug} citations`);
  assert.ok((html.match(/<ul/g) ?? []).length >= 1, `${slug} bullet lists html`);
}

assertBlog(BLOG_SLUG, [
  "article 17",
  "loi Sapin II",
  "445-1",
  "445-2",
  "évaluation des tiers",
  "84 000",
  "100 800",
  "252 000",
  "770",
  "1 800",
  "1 815",
  "4 385",
  "1,74 %",
  "2 520",
  "7 560",
  "130",
  "10 jours",
  "hypothèses d'exemple",
  "En attente",
  "Document indicatif, non contractuel.",
  "/outils/verificateur-questionnaire-anticorruption-fournisseur",
  "/fonctionnalites/espace-prospect",
  "/signup?plan=free",
  "/c/demo/rayonnage",
]);

const labels: string[] = QUOTE_STATUSES.map((status) => status.label);
assert.deepEqual(labels, ["Commencée", "Nouveau", "Contacté", "En cours", "Gagné", "Perdu", "En attente"]);
assert.equal(QUOTE_STATUSES.find((status) => status.label === "Gagné")?.is_closed, true);
assert.equal(QUOTE_STATUSES.find((status) => status.label === "Perdu")?.is_closed, true);
assert.equal(QUOTE_STATUSES.find((status) => status.label === "En attente")?.is_closed, false);
assert.ok(readFileSync(join(process.cwd(), "src/lib/crm/seed.ts"), "utf8").includes("Commencée"));
assert.ok(readFileSync(join(process.cwd(), "src/lib/pdf/quote-pdf.tsx"), "utf8").includes("Document indicatif, non contractuel."));
const builder = readFileSync(join(process.cwd(), "src/lib/funnels/builder.ts"), "utf8");
assert.equal(builder.includes('type: "date"'), false);
assert.equal(builder.includes('"date"'), false);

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
  for (const needle of ["anticorruption", "sapin", "referencement_fournisseur", "questionnaire_conformite"]) {
    assert.equal(text.includes(needle), false, `${file} contains ${needle}`);
  }
}

const added = [
  "src/lib/marketing/verificateur-questionnaire-anticorruption-fournisseur.ts",
  "src/components/marketing/verificateur-questionnaire-anticorruption-fournisseur-checker.tsx",
  "src/app/(marketing)/outils/verificateur-questionnaire-anticorruption-fournisseur/page.tsx",
  "src/lib/marketing/seo-pm-20261208.test.ts",
  `src/content/blog/${BLOG_SLUG}.md`,
];
for (const rel of added) assertNoDashes(readFileSync(join(process.cwd(), rel), "utf8"), rel);
assertNoDashes(TOOL_TITLE, "tool title");
assertNoDashes(TOOL_TEXT, "tool text");
assertNoDashes(HUB_114, "hub intro");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.title ?? "", "blog title");
assertNoDashes(BLOG_POSTS.find((post) => post.slug === BLOG_SLUG)?.description ?? "", "blog description");
for (const item of BLOG_FAQ[BLOG_SLUG] ?? []) {
  assertNoDashes(item.q, item.q);
  assertNoDashes(item.a, item.q);
}

const pageSrc = readFileSync(
  join(process.cwd(), "src/app/(marketing)/outils/verificateur-questionnaire-anticorruption-fournisseur/page.tsx"),
  "utf8",
);
const componentSrc = readFileSync(
  join(process.cwd(), "src/components/marketing/verificateur-questionnaire-anticorruption-fournisseur-checker.tsx"),
  "utf8",
);
assert.ok(pageSrc.includes("Vérificateur de questionnaire anticorruption fournisseur (loi Sapin II)"));
assert.ok(pageSrc.includes("Le service achats d'un grand compte vous demande de remplir son questionnaire"));
assert.ok(pageSrc.includes("pas un conseil juridique"));
assert.ok(pageSrc.includes("Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."));
assert.ok(pageSrc.includes("Calcul local · aucune donnée envoyée."));
assert.ok(pageSrc.includes("WebApplication"));
assert.ok(pageSrc.includes(TOOL_PATH));
assert.equal(pageSrc.includes("new Date("), false);
assert.equal(componentSrc.includes("new Date("), false);
assert.equal((componentSrc.match(/<NumberField/g) ?? []).length, 14);
assert.equal((componentSrc.match(/<SelectField/g) ?? []).length, 12);
assert.equal((componentSrc.match(/<CopyButton /g) ?? []).length, 3);
for (const href of [
  BLOG_PATH,
  "/blog/agent-commercial-apporteur-affaires-commission-devis-b2b",
  "/blog/obligation-vigilance-attestation-urssaf-devis-b2b",
  "/blog/clause-resolutoire-devis-b2b",
  "/blog/cgv-conditions-achat-client-devis-b2b",
  "/outils/verificateur-changement-rib-fraude-virement",
  "/blog/notes-internes-dossier-devis-equipe-b2b",
  "/signup?plan=free",
  "/c/demo/rayonnage",
  "/tarifs",
]) {
  assert.ok(pageSrc.includes(href), href);
  if (href.startsWith("/blog") || href.startsWith("/outils") || href.startsWith("/tarifs") || href.startsWith("/fonctionnalites")) {
    assert.ok(paths.includes(href.split("?")[0] ?? href), href);
  }
}
assert.ok(componentSrc.includes("lus sur Légifrance le 8 décembre 2026"));
assert.ok(componentSrc.includes("Non traités : devoir de vigilance"));
for (const label of [
  "Le client",
  "Effectif du client ou de son groupe (salariés)",
  "Groupe dont la société mère a son siège en France : comptez l'effectif du groupe.",
  "Chiffre d'affaires du client, consolidé s'il y a lieu (millions d'euros)",
  "Montant annuel du devis (€ HT)",
  "Durée du contrat (ans)",
  "Votre situation",
  "Identification de votre société",
  "Kbis, actionnaires, bénéficiaires effectifs.",
  "Qui signe le questionnaire",
  "Code de conduite",
  "Sensibilisation des personnes exposées",
  "Règle sur les cadeaux et invitations",
  "Intermédiaires dans la relation",
  "Agent commercial, apporteur d'affaires, consultant.",
  "Relations avec des acteurs publics",
  "Poursuites ou condamnations",
  "Sous-traitants sur le contrat",
  "Compte bancaire pour les paiements",
  "Ce que le client vous demande de signer",
  "Clause de résiliation",
  "Clause d'audit",
  "Votre cadeau habituel par personne et par an (€)",
  "Plafond de la politique cadeaux du client (€)",
  "0 si le client interdit tout cadeau.",
  "Délai de réponse demandé par le client (jours)",
  "Délai dont vous avez besoin (jours)",
  "Ce que le cadre vous coûte",
  "Temps de réponse au questionnaire (heures)",
  "Rassembler les pièces, remplir, faire signer.",
  "Taux horaire interne (€)",
  "Mise en place des mesures de base (jours)",
  "Code de conduite, règle cadeaux, contrat de l'agent, sensibilisation.",
  "Tarif journalier de cette mise en place (€)",
  "Suivi pendant le contrat (heures par an)",
  "Questionnaires de mise à jour et accompagnement des audits.",
  "Commission de l'intermédiaire (% du montant HT)",
  "0 s'il n'y a pas d'intermédiaire.",
  "Le résultat",
  "Client au-dessus des seuils de l'article 17",
  "Niveau",
  "Points bloquants / à revoir",
  "Réponse au questionnaire (HT)",
  "Mise en place des mesures de base (HT)",
  "Suivi sur la durée du contrat (HT)",
  "Coût total du cadre (HT)",
  "Part du contrat sur sa durée",
  "Commission de l'intermédiaire par an (HT)",
  "Cadeau au-dessus du plafond du client",
  "Jours qui manquent pour répondre",
  "Le contrôle point par point",
  "La clause à écrire dans votre devis",
  "Ce qu'il faut faire",
  "Le courriel au service achats",
  "Récapitulatif",
]) {
  assert.ok(componentSrc.includes(label), label);
}

assert.deepEqual(STATUT_LABELS, { ok: "Conforme", warn: "À revoir", bad: "Bloquant", info: "Information" });
assert.equal(Object.keys(DEFAULTS).length, 26);
assert.equal(POINTS.length, 15);
assert.equal(Object.keys(LABEL_SETS).length, 12);
assert.deepEqual([...NUM_IDS], [
  "effectifClient",
  "caClientM",
  "montantAnnuel",
  "dureeAns",
  "heuresReponse",
  "tauxHoraire",
  "joursMiseEnPlace",
  "tarifJour",
  "heuresSuiviAn",
  "commissionPct",
  "valeurCadeau",
  "plafondCadeau",
  "delaiDemande",
  "delaiNecessaire",
]);
assert.deepEqual(NUM_BOUNDS.effectifClient, [0, 1000000, 0]);
assert.deepEqual(NUM_BOUNDS.dureeAns, [1, 20, 1]);
assert.deepEqual(NUM_BOUNDS.delaiDemande, [0, 365, 15]);
assert.equal(fmtNum(1234567.891), "1 234 567,89");
assert.equal(fmtNum(0.5), "0,50");
assert.equal(fmtNum(9.999), "10");
assert.equal(fmtQte(1.5), "1,5");
assert.equal(fmtQte(2300), "2 300");
assert.equal(fmtEur(770), "770 €");
assert.equal(fmtEur(4385), "4 385 €");
assert.equal(fmtEur(1461.67), "1 461,67 €");
assert.equal(fmtPct(1.74), "1,74 %");
assert.equal(fmtPct(3), "3,00 %");
assert.equal(dec("1 234,5"), 1234.5);
assert.ok(Number.isNaN(dec("abc")) && Number.isNaN(dec("")) && Number.isNaN(dec(null)));
const say = pluriel as (n: number, word: string, plural?: string) => string;
assert.equal(say(1, "jour"), "1 jour");
assert.equal(say(10, "jour"), "10 jours");
assert.equal(say(0, "point"), "0 point");
assert.equal(say(2, "point bloquant", "points bloquants"), "2 points bloquants");
assert.equal(round2(1.005 + 1e-9), 1.01);
assert.equal(clampNum("abc", 0, 10, 4), 4);
assert.equal(clampNum("50", 0, 10, 4), 10);
assert.equal(clampNum("-3", 0, 10, 4), 0);

const empty = normalize({}) as { identite: string; delaiDemande: number; dureeAns: number; montantAnnuel: number };
assert.equal(empty.identite, "partiel");
assert.equal(empty.delaiDemande, 15);
assert.equal(empty.dureeAns, 1);
assert.equal(empty.montantAnnuel, 0);
const clamped = normalize({
  ...DEFAULTS,
  delaiDemande: "9999",
  dureeAns: "0",
  heuresReponse: "1.3",
  joursMiseEnPlace: "-2",
  identite: "pirate",
  tauxHoraire: "55,456",
  effectifClient: "499.6",
}) as {
  delaiDemande: number;
  dureeAns: number;
  heuresReponse: number;
  joursMiseEnPlace: number;
  identite: string;
  tauxHoraire: number;
  effectifClient: number;
};
assert.equal(clamped.delaiDemande, 365);
assert.equal(clamped.dureeAns, 1);
assert.equal(clamped.heuresReponse, 1.5);
assert.equal(clamped.joursMiseEnPlace, 0);
assert.equal(clamped.identite, "partiel");
assert.equal(clamped.tauxHoraire, 55.46);
assert.equal(clamped.effectifClient, 500);
assert.equal((normalize(null) as { caClientM: number }).caClientM, 0);

const d = run({});
assert.equal(d.assujetti, true);
assert.equal(S(d), "info,warn,ok,warn,warn,warn,ok,ok,ok,ok,ok,warn,warn,ok,warn");
assert.equal(d.nbBad, 0);
assert.equal(d.nbWarn, 7);
assert.equal(d.nbInfo, 1);
assert.equal(d.nbOk, 7);
assert.equal(d.niveau, "À cadrer");
assert.equal(d.etat, "warn");
assert.equal(d.verdict, "Réponse possible après mise à niveau : 7 points à revoir.");
assert.equal(d.coutReponse, 770);
assert.equal(d.coutMise, 1800);
assert.equal(d.coutSuivi, 1815);
assert.equal(d.coutTotal, 4385);
assert.equal(d.montantDuree, 252000);
assert.equal(d.part, 1.74);
assert.equal(d.commissionAn, 2520);
assert.equal(d.commissionTotal, 7560);
assert.equal(d.ecartCadeau, 130);
assert.equal(d.joursManquants, 10);
assert.equal(d.actions.length, 8);
assert.deepEqual(
  d.controles.filter((item) => item.statut === "warn").map((item) => item.id),
  ["identite", "codeConduite", "cadeaux", "cadeauMontant", "resiliation", "audit", "delai"],
);
assert.ok(d.clause.includes("inclus à hauteur de 11 heures par an") && d.clause.includes("facturé 55 € HT de l'heure"));
assert.ok(d.clause.includes("intermédiaire rémunéré par le prestataire") && d.clause.includes("Les sous-traitants prévus sont"));
assert.ok(d.message.includes("sous 25 jours au lieu de 15 jours"));
assert.ok(d.message.includes("les cas de résiliation") && d.message.includes("la fréquence, le préavis et les frais des audits"));
assert.ok(d.recap.includes("total 4 385 € HT (1,74 % du contrat)"));
assert.ok(d.recap.includes("commission 2 520 € par an, 7 560 € sur la durée"));
assert.deepEqual(
  d.controles.map((item) => item.id),
  POINTS.map((point) => point.id),
);

let r = run({ compte: "tiers" });
assert.equal(r.niveau, "Bloqué");
assert.equal(r.verdict, "À régler avant de répondre : 1 point bloquant, 7 points à revoir.");
assert.equal(C(r, "compte").statut, "bad");
r = run({ identite: "refus" });
assert.equal(C(r, "identite").statut, "bad");
assert.equal(r.niveau, "Bloqué");
r = run({ intermediaires: "opaque" });
assert.equal(C(r, "intermediaires").statut, "bad");
r = run({ antecedents: "enCours" });
assert.equal(C(r, "antecedents").statut, "bad");
r = run({ sousTraitants: "nonDeclares" });
assert.equal(C(r, "sousTraitants").statut, "bad");
r = run({
  identite: "complet",
  codeConduite: "diffuse",
  cadeaux: "ecrite",
  valeurCadeau: "40",
  plafondCadeau: "50",
  resiliation: "miseEnDemeure",
  audit: "pieces",
  delaiDemande: "25",
  delaiNecessaire: "25",
});
assert.equal(r.niveau, "Prêt");
assert.equal(r.verdict, "Dossier prêt à envoyer : aucun point à revoir.");
assert.equal(r.nbWarn, 0);
assert.equal(r.nbBad, 0);
r = run({ effectifClient: "499", caClientM: "900" });
assert.equal(r.assujetti, false);
assert.ok(C(r, "seuils").texte.includes("sous l'un des deux seuils"));
r = run({ effectifClient: "500", caClientM: "100" });
assert.equal(r.assujetti, false);
r = run({ effectifClient: "500", caClientM: "100.1" });
assert.equal(r.assujetti, true);
assert.ok(C(r, "seuils").texte.includes("dépasse les deux seuils"));
r = run({ montantAnnuel: "0" });
assert.equal(r.part, null);
r = run({ valeurCadeau: "180", plafondCadeau: "0" });
assert.equal(C(r, "cadeauMontant").statut, "warn");
assert.ok(C(r, "cadeauMontant").texte.includes("interdit les cadeaux"));
r = run({ valeurCadeau: "50", plafondCadeau: "50" });
assert.equal(C(r, "cadeauMontant").statut, "ok");
r = run({ delaiDemande: "25", delaiNecessaire: "15" });
assert.equal(r.joursManquants, 0);
assert.equal(C(r, "delai").statut, "ok");
assert.equal(r.message.includes("au lieu de"), false);
r = run({ heuresSuiviAn: "0", joursMiseEnPlace: "0", heuresReponse: "0" });
assert.equal(r.coutTotal, 0);

for (const e of [0, 1, 499, 500, 501, 2300]) {
  for (const ca of [0, 99.99, 100, 100.01, 900]) {
    const seuil = run({ effectifClient: String(e), caClientM: String(ca) });
    assert.equal(seuil.assujetti, e >= 500 && ca > 100, `seuil ${e}/${ca}`);
  }
}
for (let dd = 0; dd <= 60; dd += 1) {
  for (const dn of [0, 15, 25, 60]) {
    const delayed = run({ delaiDemande: String(dd), delaiNecessaire: String(dn) });
    assert.equal(delayed.joursManquants, Math.max(0, dn - dd));
    assert.equal(C(delayed, "delai").statut, dn > dd ? "warn" : "ok");
  }
}

const sweepIds = ["identite", "signataire", "codeConduite", "cadeaux", "intermediaires", "compte", "resiliation", "audit"] as const;
const sweepLists = sweepIds.map((key) => Object.keys(LABEL_SETS[key]));
const sweepCombos: Record<string, string>[] = [];
function rec(i: number, acc: Record<string, string>) {
  if (i === sweepIds.length) {
    sweepCombos.push({ ...acc });
    return;
  }
  for (const value of sweepLists[i] ?? []) {
    acc[sweepIds[i] ?? ""] = value;
    rec(i + 1, acc);
  }
}
rec(0, {});
assert.equal(sweepCombos.length, 3 ** 8);
for (const combo of sweepCombos) {
  const result = computeQuestionnaire({ ...DEFAULTS, ...combo }) as unknown as Resultat;
  assert.equal(result.controles.length, 15);
  assert.equal(result.nbBad + result.nbWarn + result.nbOk + result.nbInfo, 15);
  for (const item of result.controles) {
    assert.ok(["ok", "warn", "bad", "info"].includes(item.statut));
    assert.equal(BAD.test(item.texte), false, item.texte);
    assert.equal(FORBIDDEN.test(item.texte), false);
  }
  for (const text of [result.verdict, result.niveau, result.clause, result.message, result.recap, ...result.actions]) {
    assert.equal(BAD.test(text), false, text);
    assert.equal(FORBIDDEN.test(text), false);
  }
  assert.ok(Number.isFinite(result.coutTotal) && Number.isFinite(result.ecartCadeau));
  assert.ok(result.actions.length >= 1);
}

assert.equal(existsSync(join(process.cwd(), "src/content/blog/questionnaire-anticorruption-sapin-2-evaluation-fournisseur-devis-b2b.md")), true);
