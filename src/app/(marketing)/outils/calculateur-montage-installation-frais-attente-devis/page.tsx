import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurMontageInstallationFraisAttenteDevisCalculator } from "@/components/marketing/calculateur-montage-installation-frais-attente-devis-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-montage-installation-frais-attente-devis";
const H1 = "Calculateur de montage, mise en service et frais d'attente sur site";
const TITLE = "Calculateur de montage, mise en service et frais d'attente sur site (devis B2B)";
const DESCRIPTION =
  "Chiffrez le montage sur site et la mise en service sur un devis B2B, calculez les frais d'attente d'équipe, un deuxième déplacement en cas de report ou une majoration hors heures ouvrées, et générez la clause à copier.";
const LEAD =
  "Chiffrez le budget de pose et de mise en service d'un équipement B2B, mesurez l'impact réel des heures d'attente ou d'un report de chantier, et générez une clause claire à coller dans votre devis.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurMontageInstallationFraisAttenteDevisPage() {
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
        <CalculateurMontageInstallationFraisAttenteDevisCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">Guides et outils complémentaires</h2>
        <ul className="mt-4 space-y-2 text-[16px] leading-7">
          <li>
            <Link
              href="/blog/montage-installation-mise-en-service-frais-attente-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              {"Montage, installation sur site et mise en service sur un devis B2B : accès, frais d'attente et décalage"}
            </Link>
          </li>
          <li>
            <Link
              href="/blog/intervention-nuit-week-end-jour-ferie-majoration-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Intervention de nuit, le week-end ou un jour férié sur un devis B2B : majorations, astreinte et déplacement
            </Link>
          </li>
          <li>
            <Link
              href="/blog/plan-prevention-entreprise-exterieure-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Plan de prévention pour entreprise extérieure sur un devis B2B
            </Link>
          </li>
          <li>
            <Link
              href="/blog/reception-travaux-proces-verbal-reserves-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Réception des travaux, procès-verbal et réserves sur un devis B2B
            </Link>
          </li>
          <li>
            <Link
              href="/blog/zone-intervention-frais-deplacement-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              {"Zone d'intervention et frais de déplacement sur un devis B2B"}
            </Link>
          </li>
          <li>
            <Link href="/outils" className="font-medium text-mk-accent underline-offset-2 hover:underline">
              Tous les outils gratuits QuoteBuilder
            </Link>
          </li>
        </ul>
        <p className="mt-6 text-[16px] leading-7 text-mk-muted">
          Outil indicatif à usage professionnel B2B. Calculs réalisés en local dans votre navigateur sans envoi de données. Les montants TTC supposent le taux normal de TVA de 20 % (article 278 du code général des impôts).
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
