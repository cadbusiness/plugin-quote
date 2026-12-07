import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurChangementRibFraudeVirementCalculator } from "@/components/marketing/verificateur-changement-rib-fraude-virement-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-changement-rib-fraude-virement";
const H1 = "Vérificateur changement de RIB";
const TITLE = "Vérificateur changement de RIB : faux RIB, virement détourné et clause du devis";
const DESCRIPTION =
  "Un fournisseur vous demande de payer sur un nouveau compte, ou votre client a payé un faux RIB. Indiquez le canal, la vérification faite, le résultat de la vérification du bénéficiaire, le pays du compte et la situation du virement : l'outil contrôle dix points, dit qui supporte la perte en principe, calcule les délais et prépare une clause, un courrier et un récapitulatif.";
const LEAD =
  "Une demande de changement de coordonnées bancaires arrive, ou un virement est déjà parti vers un compte inconnu. Répondez aux questions : l'outil vous dit ce qui manque avant de payer, qui supporte la perte en principe depuis l'arrêt de la Cour de cassation du 17 juin 2026, et prépare la clause à mettre dans vos devis et le courrier à envoyer.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurChangementRibFraudeVirementPage() {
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
        <VerificateurChangementRibFraudeVirementCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Le résultat est indicatif, fondé sur vos réponses, et ne constitue pas un conseil juridique. Ne sont pas traités : clients consommateurs, prélèvements et cartes, droit étranger, assurance cyber, responsabilité de la banque hors vérification du bénéficiaire. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link href="/blog/faux-rib-virement-detourne-facture-payee-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            faux RIB et virement détourné
          </Link>
          {" · "}
          <Link href="/blog/conditions-paiement-penalites-retard-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            conditions de paiement
          </Link>
          {" · "}
          <Link href="/blog/prescription-facture-impayee-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            prescription d&apos;une facture impayée
          </Link>
          {" · "}
          <Link href="/blog/cession-creance-affacturage-dailly-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            cession de créance et affacturage
          </Link>
          {" · "}
          <Link href="/blog/mentions-obligatoires-devis-france" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            mentions du devis
          </Link>
          {" · "}
          <Link href="/blog/envoyer-devis-lien-securise-vs-pdf-email" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            devis par lien ou par PDF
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
