import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurReclamationLivraisonNonConformeCalculator } from "@/components/marketing/verificateur-reclamation-livraison-non-conforme-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-reclamation-livraison-non-conforme";
const H1 = "Vérificateur réclamation pour livraison non conforme";
const TITLE = "Vérificateur réclamation pour livraison non conforme dans un devis B2B";
const DESCRIPTION =
  "Un client conteste une livraison : défaut visible, quantité, casse, vice qui se révèle à l'usage. Indiquez les réserves, vos pièces, le transport, la clause et les montants : l'outil évalue si la réception sans réserve couvre le défaut, l'état de votre recours contre le transporteur, l'exposition, contrôle dix points et prépare une clause de réception, des actions, un courrier et un récapitulatif.";
const LEAD =
  "Un client écrit que la marchandise livrée n'est pas conforme. Répondez aux questions : l'outil indique si la réception sans réserve couvre probablement le défaut, ce qu'il reste de votre recours contre le transporteur, l'exposition en euros, puis prépare la clause de réception, le courrier de réponse et un récapitulatif.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurReclamationLivraisonNonConformePage() {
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
        <VerificateurReclamationLivraisonNonConformeCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Le résultat est indicatif, fondé sur vos réponses, et ne constitue pas un conseil juridique. Ne sont pas traités : vente ou transport international, client consommateur, garantie légale de conformité des consommateurs, produits défectueux, assurance, clauses d'agréage propres à un secteur. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link href="/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            livraison non conforme et réclamation à la réception
          </Link>
          {" · "}
          <Link href="/blog/delai-livraison-penalites-retard-execution-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            délai de livraison, pénalités de retard et exécution
          </Link>
          {" · "}
          <Link href="/blog/garantie-vices-caches-sav-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            vices cachés et SAV
          </Link>
          {" · "}
          <Link href="/blog/clause-limitation-responsabilite-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            clause de limitation de responsabilité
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
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local, aucune donnée envoyée.</p>
      </section>
    </>
  );
}
