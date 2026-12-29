import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurFaculteRemplacementArticle1222 } from "@/components/marketing/verificateur-faculte-remplacement-article-1222";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-faculte-remplacement-article-1222";
const H1 = "Vérificateur de faculté de remplacement (article 1222 du code civil)";
const TITLE = "Vérificateur de faculté de remplacement : conditions et surcoût (article 1222)";
const DESCRIPTION =
  "Vérifiez les conditions de la faculté de remplacement (article 1222 : mise en demeure, délai et coût raisonnables) et calculez au centime le surcoût réclamable : sommes engagées moins prix restant dû.";
const LEAD =
  "Votre client dit avoir fait faire par une autre entreprise à vos frais ? Vérifiez les conditions de l'article 1222 (mise en demeure, délai, coût raisonnable, autorisation du juge pour une destruction) et calculez au centime le surcoût qui peut vous être réclamé : sommes engagées moins prix restant dû sur la partie remplacée. Résultat indicatif, à faire valider par votre conseil.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const RELATED = [
  ["/blog/faculte-remplacement-article-1222-execution-frais-debiteur-devis-b2b", "Guide : faculté de remplacement (article 1222)"],
  ["/blog/reduction-prix-execution-imparfaite-article-1223-devis-b2b", "Réduction du prix pour exécution imparfaite"],
  ["/outils/calculateur-reduction-prix-execution-imparfaite", "Calculateur de réduction du prix"],
  ["/blog/exception-inexecution-devis-b2b", "Exception d'inexécution"],
  ["/outils/verificateur-exception-inexecution", "Vérificateur d'exception d'inexécution"],
  ["/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b", "Livraison non conforme et réclamation"],
  ["/outils/verificateur-reclamation-livraison-non-conforme", "Vérificateur de réclamation pour livraison non conforme"],
  ["/blog/clause-resolutoire-devis-b2b", "Clause résolutoire"],
  ["/blog/delai-livraison-penalites-retard-execution-devis-b2b", "Délai de livraison et pénalités de retard d'exécution"],
  ["/outils/calculateur-penalites-retard-livraison", "Calculateur de pénalités de retard de livraison"],
  ["/blog/reception-travaux-proces-verbal-reserves-devis-b2b", "Réception des travaux, procès-verbal et réserves"],
  ["/blog/clause-limitation-responsabilite-devis-b2b", "Clause de limitation de responsabilité"],
] as const;

export default function VerificateurFaculteRemplacementArticle1222Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: H1,
    url: `${SITE_URL}${PATH}`,
    description: DESCRIPTION,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "fr-FR",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    publisher: { "@type": "Organization", name: "QuoteBuilder", url: SITE_URL },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="px-6 pb-6 pt-12 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-mk-accent">Outil</p>
          <h1 className="mt-3 text-[1.85rem] font-semibold tracking-tight sm:text-4xl">{H1}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-mk-muted sm:text-lg">{LEAD}</p>
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-6 pb-10">
        <VerificateurFaculteRemplacementArticle1222 />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">{"Cadrez le périmètre et les délais dès la demande"}</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {
            "Récupérez le délai souhaité et le périmètre dans un parcours structuré. Les pièces passent par ces zones dédiées : « Plan (PDF ou image) » et « Compléter la demande »."
          }
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/signup?plan=free"
            className="rounded-full bg-mk-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Essayer QuoteBuilder gratuitement
          </Link>
          <Link
            href="/c/demo/rayonnage"
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
          >
            Voir une démo publique
          </Link>
        </div>
        <h2 className="mt-10 text-lg font-semibold tracking-tight">Guides et outils liés</h2>
        <ul className="mt-4 space-y-2 text-[16px] leading-7">
          {RELATED.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="font-medium text-mk-accent underline-offset-2 hover:underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[16px] leading-7 text-mk-muted">
          {
            "Outil d'aide, pas un avis juridique. QuoteBuilder ne gère ni litige, ni mise en demeure, ni suivi de chantier, ni facturation : le parcours recueille la demande, le devis accepté se signe hors de l'outil. Le PDF d'une demande reste indicatif et non contractuel."
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
