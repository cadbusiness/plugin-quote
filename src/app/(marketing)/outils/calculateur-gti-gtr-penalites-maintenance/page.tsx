import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurGtiGtrPenalitesMaintenanceCalculator } from "@/components/marketing/calculateur-gti-gtr-penalites-maintenance-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-gti-gtr-penalites-maintenance";
const H1 = "Calculateur GTI et GTR : délai d'intervention garanti et pénalités de maintenance";
const TITLE = "Calculateur GTI et GTR : délai d'intervention garanti, heures ouvrées et pénalités de maintenance";
const DESCRIPTION =
  "Un client vous demande une GTI de 4 heures et une GTR de 8 heures dans votre contrat de maintenance. Indiquez l'heure de l'appel, votre plage de service et vos jours fériés : l'outil calcule l'heure limite d'intervention et de rétablissement, le retard réel en heures ouvrées, les pénalités et le plafond du mois, compare avec la clause du client en 24 h sur 24, puis prépare la clause du devis et le courriel de négociation.";
const LEAD =
  "Votre client veut une garantie de temps d'intervention (GTI) et une garantie de temps de rétablissement (GTR) dans le contrat de maintenance, avec des pénalités. Avant de signer, regardez à quelle heure vous devez vraiment être sur place, ce que coûte un retard un vendredi soir, et ce que donnerait la même panne avec la clause du client comptée 24 heures sur 24.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurGtiGtrPenalitesMaintenancePage() {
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
        <CalculateurGtiGtrPenalitesMaintenanceCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos réponses, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link
            href="/blog/delai-intervention-garanti-gti-gtr-penalites-contrat-maintenance-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"délai d'intervention garanti dans un devis de maintenance"}
          </Link>
          {" · "}
          <Link href="/blog/obligation-moyens-resultat-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            obligation de moyens ou de résultat
          </Link>
          {" · "}
          <Link href="/blog/clause-limitation-responsabilite-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            clause de limitation de responsabilité
          </Link>
          {" · "}
          <Link
            href="/blog/delai-livraison-penalites-retard-execution-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"pénalités de retard d'exécution"}
          </Link>
          {" · "}
          <Link
            href="/secteurs/funnel-devis-maintenance-industrielle-contrat"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            funnel de devis maintenance industrielle
          </Link>
          {" · "}
          <Link href="/outils/calculateur-penalites-retard-livraison" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            calculateur de pénalités de retard de livraison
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
