import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurDevisLocationMaterielProfessionnelCalculator } from "@/components/marketing/calculateur-devis-location-materiel-professionnel-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-devis-location-materiel-professionnel";
const H1 = "Calculateur de devis de location de matériel professionnel B2B";
const TITLE = "Calculateur de devis de location de matériel professionnel B2B";
const DESCRIPTION =
  "Calculez le loyer net HT, la contribution bris de machine, la TVA, le dépôt de garantie hors TVA, les suppléments de retour et générez une clause de location B2B prête à copier.";
const LEAD =
  "Chiffrez un devis de location courte ou moyenne durée (loyer net, contribution bris de machine, transport, TVA, dépôt de garantie hors TVA), simulez un retour avec retard ou heures supplémentaires et copiez votre clause prête à l'emploi.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurDevisLocationMaterielProfessionnelPage() {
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
        <CalculateurDevisLocationMaterielProfessionnelCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">Guides et outils associés</h2>
        <ul className="mt-4 space-y-2 text-[16px] leading-7">
          <li>
            <Link
              href="/blog/location-materiel-professionnel-depot-garantie-bris-machine-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Guide complet : location de matériel professionnel sur un devis B2B
            </Link>
          </li>
          <li>
            <Link
              href="/secteurs/funnel-devis-location-materiel-btp"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Funnel de devis pour la location de matériel BTP
            </Link>
          </li>
          <li>
            <Link
              href="/secteurs/funnel-devis-location-evenementiel"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Funnel de devis pour la location événementielle
            </Link>
          </li>
          <li>
            <Link
              href="/secteurs/funnel-devis-location-espaces"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              {"Funnel de devis pour la location d'espaces"}
            </Link>
          </li>
          <li>
            <Link
              href="/blog/pret-materiel-essai-demonstration-vente-a-l-essai-pret-a-usage-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              {"Prêt de matériel à l'essai et démonstration sur un devis B2B"}
            </Link>
          </li>
          <li>
            <Link
              href="/blog/location-financiere-credit-bail-client-devis-fournisseur-pv-livraison-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Location financière et crédit-bail sur un devis fournisseur
            </Link>
          </li>
          <li>
            <Link
              href="/outils/calculateur-cout-essai-pret-materiel-demonstration"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              {"Calculateur de coût d'essai et prêt de matériel"}
            </Link>
          </li>
          <li>
            <Link
              href="/outils/calculateur-acompte-devis"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              {"Calculateur d'acompte sur devis B2B"}
            </Link>
          </li>
          <li>
            <Link
              href="/outils/calculateur-tva-devis-ht-ttc"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Calculateur TVA HT / TTC pour devis
            </Link>
          </li>
          <li>
            <Link href="/signup?plan=free" className="font-medium text-mk-accent underline-offset-2 hover:underline">
              Créer un funnel de demande de location sur QuoteBuilder (gratuit)
            </Link>
          </li>
        </ul>
        <p className="mt-6 text-[16px] leading-7 text-mk-muted">
          {"Outil indicatif à usage professionnel B2B. Calculs réalisés en local dans votre navigateur sans envoi de données. Les montants TTC suivent le taux de TVA saisi. Le dépôt de garantie reste hors TVA tant qu'il conserve sa nature de sûreté restituable."}
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
