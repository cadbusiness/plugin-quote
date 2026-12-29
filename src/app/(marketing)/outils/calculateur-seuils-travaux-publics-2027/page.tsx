import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurSeuilsTravauxPublics2027 } from "@/components/marketing/calculateur-seuils-travaux-publics-2027";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-seuils-travaux-publics-2027";
const H1 = "Calculateur des seuils de travaux publics avant et après le 1er janvier 2027";
const TITLE = "Calculateur des seuils de travaux publics 2026 et 2027";
const DESCRIPTION =
  "Calculez la valeur estimée d'une opération de travaux publics et comparez-la au seuil de dispense : 100 000 € HT en 2026, 140 000 € HT pour les consultations engagées à partir du 1er janvier 2027. Vérification des petits lots.";
const LEAD =
  "Additionnez les montants d'une opération de travaux, comparez le total au seuil qui dépend de la date de consultation, puis vérifiez le cas des petits lots. Résultat indicatif : c'est l'acheteur public qui qualifie son besoin et choisit la procédure.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const RELATED = [
  ["/blog/seuil-travaux-marche-public-2027-140000-euros-devis-b2b", "Seuil des travaux publics au 1er janvier 2027"],
  [
    "/blog/valeur-estimee-operation-travaux-marche-public-options-petits-lots-devis-b2b",
    "Calculer la valeur estimée d'une opération de travaux",
  ],
  ["/blog/devis-acheteur-public-marche-sans-publicite-b2b", "Devis pour un acheteur public"],
  [
    "/blog/repondre-marche-public-procedure-adaptee-criteres-notation-prix-memoire-technique-b2b",
    "Répondre à un marché en procédure adaptée",
  ],
  ["/blog/options-variantes-alternatives-devis-b2b", "Options et variantes dans un devis"],
  ["/blog/limites-de-fourniture-prestations-incluses-exclues-devis-b2b", "Prestations incluses et exclues"],
  ["/blog/validite-expiration-devis-b2b", "Validité d'un devis"],
  ["/blog/travaux-supplementaires-avenant-devis-b2b", "Travaux supplémentaires et avenant"],
  ["/blog/cotraitance-groupement-entreprises-devis-b2b", "Cotraitance et groupement d'entreprises"],
  ["/outils/simulateur-notation-offre-marche-public", "Simulateur de notation d'une offre publique"],
] as const;

export default function CalculateurSeuilsTravauxPublics2027Page() {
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
        <CalculateurSeuilsTravauxPublics2027 />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">{"Cadrez le périmètre dès la demande"}</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {
            "Récupérez le type de client, le bâtiment et les pièces dans un parcours structuré. Les plans passent par ces zones dédiées : « Plan (PDF ou image) » et « Compléter la demande »."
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
            "Outil d'aide, pas un avis juridique. QuoteBuilder ne détermine pas la procédure d'un marché public, ne gère pas les lots d'un marché et ne regroupe pas plusieurs demandes d'une même opération. Il ne fait ni facturation, ni encaissement, ni suivi d'impayés, ni signature en ligne. Le PDF d'une demande reste indicatif et non contractuel."
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
