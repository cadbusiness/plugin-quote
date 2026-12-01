import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurStockConsignationClientCalculator } from "@/components/marketing/verificateur-stock-consignation-client-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-stock-consignation-client";
const H1 = "Vérificateur stock en consignation chez un client";
const TITLE = "Vérificateur stock en consignation chez un client B2B";
const DESCRIPTION =
  "Vous laissez un stock chez un client professionnel et ne facturez que ce qu'il prélève. Indiquez le montage, l'écrit, l'inventaire, les risques, l'assurance et les montants : l'outil évalue votre revendication si le client tombe en procédure collective, le moment de la TVA, l'exposition, contrôle dix points et prépare une clause, des actions, un courrier et un récapitulatif.";
const LEAD =
  "Vous laissez un stock chez un client professionnel et ne facturez que ce qu'il prélève. Répondez aux questions : l'outil indique si vous pourriez probablement reprendre votre stock en cas de procédure collective, quand la TVA est due, ce que vous risquez en euros, puis prépare une clause, un courrier et un récapitulatif.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurStockConsignationClientPage() {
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
        <VerificateurStockConsignationClientCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Le résultat est indicatif, fondé sur vos réponses, et ne constitue pas un conseil juridique. Non traités : stocks envoyés dans un autre État membre, client consommateur, dépôt-vente au public, entreposage par un prestataire logistique, location et crédit-bail, règles propres à un secteur, rang des créances nées après l'ouverture. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link href="/blog/stock-consignation-depot-chez-client-propriete-inventaire-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            stock en consignation chez le client
          </Link>
          {" · "}
          <Link href="/blog/clause-reserve-propriete-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            clause de réserve de propriété
          </Link>
          {" · "}
          <Link href="/blog/client-procedure-collective-declaration-creance-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            client en procédure collective
          </Link>
          {" · "}
          <Link href="/outils/calculateur-declaration-creance-procedure-collective" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            calculateur de déclaration de créance
          </Link>
          {" · "}
          <Link href="/signup?plan=free" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            Créer un compte Free
          </Link>
          {" · "}
          <Link href="/c/demo/rayonnage" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            démo rayonnage
          </Link>
          {" · "}
          <Link href="/tarifs" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            tarifs
          </Link>
          .
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
