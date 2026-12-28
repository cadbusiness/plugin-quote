import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurDevisFormationOpcoTva } from "@/components/marketing/verificateur-devis-formation-opco-tva";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-devis-formation-opco-tva";
const H1 = "Vérificateur de devis formation professionnelle B2B : convention, OPCO et TVA";
const TITLE = "Vérificateur de devis formation professionnelle B2B : convention D. 6353-1, OPCO et TVA";
const DESCRIPTION =
  "Contrôlez votre devis de formation professionnelle B2B : mentions obligatoires D. 6353-1 (dont taux de distanciel), Qualiopi, reste à charge OPCO en subrogation, exonération de TVA CGI 261-4-4°a, inexécution L. 6354-1 et clauses prêtes à copier.";
const LEAD =
  "Vérifiez si votre devis peut tenir lieu de convention de formation (articles L. 6353-1 et D. 6353-1 du code du travail), calculez le taux d'enseignements à distance, la TVA (CGI 261-4-4°a), la part OPCO, le reste à charge entreprise et l'impact d'une inexécution partielle (L. 6354-1).";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const RELATED = [
  [
    "/blog/devis-formation-professionnelle-b2b-convention-opco-qualiopi-tva",
    "Guide complet : devis formation B2B, convention, OPCO, Qualiopi et TVA",
  ],
  ["/secteurs/funnel-devis-formation-professionnelle", "Parcours de demande de devis formation professionnelle"],
  ["/blog/mentions-obligatoires-devis-france", "Mentions obligatoires d'un devis en France"],
  ["/blog/tva-ht-ttc-devis-b2b-france", "TVA, HT et TTC sur un devis B2B en France"],
  ["/blog/acomptes-echeances-devis-b2b", "Acomptes et échéances sur un devis B2B"],
  [
    "/blog/annulation-commande-devis-b2b-arrhes-dedit-clause-penale",
    "Annulation de commande, arrhes, dédit et clause pénale",
  ],
  ["/blog/facture-pro-forma-difference-devis-valeur-juridique-tva-b2b", "Facture pro forma ou devis B2B : valeur et TVA"],
  ["/blog/debours-frais-refactures-reel-tva-devis-b2b", "Débours et frais refacturés au réel sur un devis B2B"],
  ["/outils/calculateur-tva-devis-ht-ttc", "Calculateur TVA devis HT et TTC"],
  ["/outils/calculateur-acompte-devis", "Calculateur d'acompte sur devis B2B"],
] as const;

export default function VerificateurDevisFormationOpcoTvaPage() {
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
        <VerificateurDevisFormationOpcoTva />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">{"Qualifiez la demande de formation avant d'émettre le devis"}</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {
            "Récupérez le nombre de stagiaires, le format présentiel ou distanciel et le financement envisagé dans un parcours structuré. Les pièces passent par ces zones dédiées : « Plan (PDF ou image) » et « Compléter la demande »."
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
            "Outil d'aide au chiffrage, pas un avis fiscal ni un accord OPCO. QuoteBuilder ne génère pas de convention de formation signée, n'émet pas de facture OPCO et ne produit pas de feuilles d'émargement : le parcours recueille la demande, le dossier de prise en charge reste dans votre outil de gestion."
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
