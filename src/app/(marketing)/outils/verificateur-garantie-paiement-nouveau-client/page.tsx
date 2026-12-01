import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurGarantiePaiementNouveauClientCalculator } from "@/components/marketing/verificateur-garantie-paiement-nouveau-client-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-garantie-paiement-nouveau-client";
const H1 = "Vérificateur garantie de paiement d'un nouveau client";
const TITLE = "Vérificateur garantie de paiement d'un nouveau client dans un devis B2B";
const DESCRIPTION =
  "Un client sans historique commande et vous fabriquez avant d'être payé. Indiquez le profil du client, la commande, la sûreté envisagée (caution du dirigeant, garantie bancaire, lettre d'intention, délégation), l'état de l'acte et les montants : l'outil calcule le solde TTC exposé, le plafond à écrire, l'exposition avec et sans la sûreté, contrôle dix points et prépare une clause, des actions, un courrier et un récapitulatif.";
const LEAD =
  "Vous allez lancer une commande importante pour un client que vous ne connaissez pas. Répondez aux questions : l'outil calcule ce que vous risquez, indique si la sûreté envisagée tient probablement, le plafond à écrire et ce qui manque à l'acte, puis prépare la clause, le courrier au client et un récapitulatif.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurGarantiePaiementNouveauClientPage() {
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
        <VerificateurGarantiePaiementNouveauClientCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Le résultat est indicatif, fondé sur vos réponses, et ne constitue pas un conseil juridique. Non traités : client consommateur, marchés publics, garantie de paiement de l'article 1799-1, sûretés réelles (gage, hypothèque, nantissement), cautionnement d'un crédit bancaire, client étranger, procédure collective du client, conditions d'une police d'assurance-crédit. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link href="/blog/garantie-paiement-nouveau-client-cautionnement-garantie-autonome-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            {"garantir le paiement d'un nouveau client"}
          </Link>
          {" · "}
          <Link href="/blog/acomptes-echeances-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            acomptes et échéances
          </Link>
          {" · "}
          <Link href="/blog/clause-reserve-propriete-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            clause de réserve de propriété
          </Link>
          {" · "}
          <Link href="/blog/garantie-paiement-1799-1-devis-travaux-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            {"garantie de paiement de l'article 1799-1"}
          </Link>
          {" · "}
          <Link href="/blog/retenue-garantie-caution-devis-travaux-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            retenue de garantie et caution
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
