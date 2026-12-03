import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurFabricationPlanClientContrefaconCalculator } from "@/components/marketing/verificateur-fabrication-plan-client-contrefacon-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-fabrication-plan-client-contrefacon";
const H1 = "Vérificateur fabrication sur plan client";
const TITLE = "Vérificateur fabrication sur plan client : contrefaçon, garantie et clause du devis";
const DESCRIPTION =
  "Vous fabriquez une pièce sur le plan d'un client B2B. Indiquez l'origine de la forme, le droit en jeu, le titulaire, la vérification faite, la clause et la destination : l'outil contrôle dix points, calcule la durée du titre et le délai d'action, et prépare une clause de garantie, un courrier au client et un récapitulatif.";
const LEAD =
  "Un client vous envoie un plan, un fichier ou une pièce à reproduire. Avant de lancer l'outillage, répondez aux questions : l'outil vous dit ce qui manque pour ne pas porter seul le risque de contrefaçon, et prépare la clause à mettre dans le devis et le courrier à envoyer au client.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurFabricationPlanClientContrefaconPage() {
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
        <VerificateurFabricationPlanClientContrefaconCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Le résultat est indicatif, fondé sur vos réponses, et ne constitue pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link href="/blog/fabrication-plan-client-contrefacon-garantie-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            fabriquer sur le plan du client
          </Link>
          {" · "}
          <Link href="/blog/outillage-specifique-moule-propriete-amortissement-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            outillage et moule
          </Link>
          {" · "}
          <Link href="/blog/cession-droits-auteur-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            {"cession de droits d'auteur"}
          </Link>
          {" · "}
          <Link href="/blog/clause-limitation-responsabilite-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            limitation de responsabilité
          </Link>
          {" · "}
          <Link href="/blog/accord-confidentialite-nda-avant-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            accord de confidentialité
          </Link>
          {" · "}
          <Link href="/blog/pieces-jointes-plans-photos-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            plans et pièces jointes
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
