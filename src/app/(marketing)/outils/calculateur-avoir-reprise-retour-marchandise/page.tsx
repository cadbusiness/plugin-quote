import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurAvoirRepriseRetourMarchandiseCalculator } from "@/components/marketing/calculateur-avoir-reprise-retour-marchandise-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-avoir-reprise-retour-marchandise";
const H1 = "Calculateur d'avoir de reprise et de frais de restockage";
const TITLE = "Calculateur d'avoir de reprise et de frais de restockage : retour de marchandise entre professionnels";
const DESCRIPTION =
  "Un client B2B veut vous rendre une marchandise livrée conforme. Indiquez le fondement, l'accord, la nature et l'état des pièces, la clause, les quantités, le prix et vos coûts : l'outil calcule l'avoir HT, la TVA, le solde client et le taux de frais qui couvre vos coûts, contrôle dix points et prépare la clause, le courrier et un récapitulatif.";
const LEAD =
  "Un client vous demande de reprendre des pièces livrées et conformes. Avant de répondre, calculez l'avoir, la TVA à corriger, ce que la reprise vous coûte et le taux de frais de restockage qui couvre vos coûts, et préparez la clause à ajouter à vos devis et le courrier au client.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurAvoirRepriseRetourMarchandisePage() {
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
        <CalculateurAvoirRepriseRetourMarchandiseCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos réponses, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link href="/blog/retour-marchandise-reprise-avoir-restockage-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            retour de marchandise, reprise et avoir
          </Link>
          {" · "}
          <Link href="/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            livraison non conforme
          </Link>
          {" · "}
          <Link href="/blog/annulation-commande-devis-b2b-arrhes-dedit-clause-penale" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            annulation de commande
          </Link>
          {" · "}
          <Link href="/blog/clause-reserve-propriete-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            clause de réserve de propriété
          </Link>
          {" · "}
          <Link href="/blog/tva-ht-ttc-devis-b2b-france" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            TVA, HT et TTC
          </Link>
          {" · "}
          <Link href="/blog/compensation-creances-deduction-facture-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            compensation et déduction sur facture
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
