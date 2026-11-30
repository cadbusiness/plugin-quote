import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurObligationMoyensResultatCalculator } from "@/components/marketing/verificateur-obligation-moyens-resultat-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-obligation-moyens-resultat";
const H1 = "Vérificateur obligation de moyens ou de résultat";
const TITLE = "Vérificateur obligation de moyens ou de résultat dans un devis B2B";
const DESCRIPTION = "Votre devis promet-il un résultat ou seulement des moyens ? Indiquez la prestation, ce que dit le devis, l'aléa, le rôle du client, vos preuves et votre plafond de responsabilité : l'outil donne la qualification probable, la charge de la preuve, l'exposition avec et sans la clause, contrôle dix points et prépare une clause, des actions, un courrier et un récapitulatif.";
const LEAD = "Un client vous reproche un résultat, ou vous préparez un devis et vous voulez savoir ce que vous promettez vraiment. Répondez aux questions : l'outil indique si l'engagement ressemble plutôt à une obligation de moyens ou de résultat, qui devra prouver quoi, ce que vaut votre plafond de responsabilité, et prépare la clause et le courrier.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurObligationMoyensResultatPage() {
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
        <VerificateurObligationMoyensResultatCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Le résultat est indicatif, fondé sur vos réponses, et ne constitue pas un conseil juridique. Ne sont pas traités : les garanties légales des constructeurs (articles 1792 et suivants), les vices cachés, les produits défectueux, les contrats avec un consommateur, le transport soumis à un régime propre, l'assurance. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link href="/blog/obligation-moyens-resultat-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            obligation de moyens ou de résultat dans un devis B2B
          </Link>
          {" · "}
          <Link href="/blog/clause-limitation-responsabilite-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            clause de limitation de responsabilité
          </Link>
          {" · "}
          <Link href="/blog/devoir-conseil-information-client-professionnel-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            devoir de conseil envers un client professionnel
          </Link>
          {" · "}
          <Link href="/blog/force-majeure-imprevision-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            force majeure et imprévision
          </Link>
          {" · "}
          <Link href="/outils/verificateur-clause-limitation-responsabilite" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            vérificateur de clause de limitation de responsabilité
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
