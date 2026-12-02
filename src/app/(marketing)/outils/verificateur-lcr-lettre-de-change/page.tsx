import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurLcrLettreDeChangeCalculator } from "@/components/marketing/verificateur-lcr-lettre-de-change-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-lcr-lettre-de-change";
const H1 = "Vérificateur LCR et lettre de change";
const TITLE = "Vérificateur LCR et lettre de change : échéance, acceptation, escompte et impayé";
const DESCRIPTION =
  "Vous faites payer un devis B2B par LCR, lettre de change ou billet à ordre. Indiquez la forme de l'effet, l'acceptation, l'aval, le délai convenu, les dates et les montants : l'outil compare l'échéance au plafond légal, dit si vous avez un vrai titre, estime l'escompte et les pénalités, contrôle dix points et prépare une clause, un courrier et un récapitulatif.";
const LEAD =
  "Vous allez faire régler un devis par un effet de commerce, ou un effet vient de revenir impayé. Répondez aux questions : l'outil calcule l'échéance maximale de votre formule de délai, vérifie que l'effet tient, estime ce que coûte l'escompte, et prépare la clause, le courrier au client et un récapitulatif.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurLcrLettreDeChangePage() {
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
        <VerificateurLcrLettreDeChangeCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Le résultat est indicatif, fondé sur vos réponses, et ne constitue pas un conseil juridique. Non traités : délais propres à certains secteurs (transport, denrées périssables), export et outre-mer, chèque, virement, prélèvement SEPA, protêt et ses frais, effets à l'étranger, procédure collective du client au-delà de la déclaration de créance. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link href="/blog/lcr-lettre-de-change-billet-a-ordre-paiement-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            LCR, lettre de change et billet à ordre
          </Link>
          {" · "}
          <Link href="/blog/conditions-paiement-penalites-retard-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            conditions de paiement et pénalités
          </Link>
          {" · "}
          <Link href="/blog/acomptes-echeances-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            acomptes et échéances
          </Link>
          {" · "}
          <Link href="/blog/cession-creance-affacturage-dailly-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            cession de créance et affacturage
          </Link>
          {" · "}
          <Link href="/blog/prescription-facture-impayee-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            facture impayée et prescription
          </Link>
          {" · "}
          <Link href="/outils/calculateur-acompte-devis" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            {"calculateur d'acompte"}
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
