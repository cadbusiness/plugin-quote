import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurEcoParticipationDeeePmcbDevisCalculator } from "@/components/marketing/calculateur-eco-participation-deee-pmcb-devis-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-eco-participation-deee-pmcb-devis";
const H1 = "Calculateur d'éco-participation DEEE et PMCB sur devis B2B";
const TITLE = "Calculateur d'éco-participation DEEE et PMCB sur devis B2B";
const DESCRIPTION =
  "Calculez l'éco-participation DEEE et PMCB d'un devis B2B, la remise appliquée au prix produit uniquement, l'écart si la remise touche l'éco-participation, la TVA, le TTC et l'impact annuel d'une éco-participation oubliée.";
const LEAD =
  "Présentez l'éco-participation séparément du prix des produits, appliquez une remise sur le prix produit uniquement, mesurez l'écart si la remise touche l'éco-participation et estimez ce qu'une éco-participation oubliée coûte sur une année. Les montants unitaires sont des hypothèses d'exemple, pas des barèmes officiels.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurEcoParticipationDeeePmcbDevisPage() {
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
        <CalculateurEcoParticipationDeeePmcbDevisCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">Pour aller plus loin</h2>
        <ul className="mt-4 space-y-2 text-[16px] leading-7">
          <li>
            <Link
              href="/blog/eco-participation-rep-deee-pmcb-mention-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Éco-participation REP sur un devis B2B
            </Link>
          </li>
          <li>
            <Link
              href="/blog/consigne-palettes-emballages-reutilisables-restitution-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Consigne des palettes et emballages réutilisables
            </Link>
          </li>
          <li>
            <Link
              href="/blog/tva-ht-ttc-devis-b2b-france"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              TVA, HT et TTC sur un devis B2B
            </Link>
          </li>
          <li>
            <Link
              href="/outils/calculateur-tva-devis-ht-ttc"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Calculateur TVA HT / TTC
            </Link>
          </li>
          <li>
            <Link
              href="/blog/remise-commerciale-marge-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Remise commerciale et marge
            </Link>
          </li>
          <li>
            <Link
              href="/blog/mention-dechets-devis-travaux-bordereau-depot-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Mention des déchets sur un devis de travaux
            </Link>
          </li>
          <li>
            <Link href="/signup?plan=free" className="font-medium text-mk-accent underline-offset-2 hover:underline">
              Créer un compte Free sur QuoteBuilder
            </Link>
          </li>
        </ul>
        <p className="mt-6 text-[16px] leading-7 text-mk-muted">
          {
            "Outil indicatif, sans valeur contractuelle. Vérifiez les barèmes de vos éco-organismes et vos obligations de filière."
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
