import type { Metadata } from "next";
import Link from "next/link";
import { SimulateurPlanPaiementEchelonneClientEnRetardCalculator } from "@/components/marketing/simulateur-plan-paiement-echelonne-client-en-retard-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/simulateur-plan-paiement-echelonne-client-en-retard";
const H1 =
  "Simulateur de plan de paiement échelonné pour un client en retard : échéancier daté, pénalités, coût de portage, comparaison avec le plan du client et points à écrire avant de signer";
const TITLE = H1;
const DESCRIPTION =
  "Un client en retard vous demande un délai ou des mensualités. Saisissez la facture, l'échéance d'origine, l'acompte, le nombre d'échéances, vos taux : l'outil dresse l'échéancier daté, chiffre les pénalités et le coût de portage, compare avec le plan du client et un plan sur 24 mois, et contrôle dix points à écrire.";
const LEAD =
  "Votre client ne paie pas et vous écrit qu'il aimerait « étaler ». Avant de répondre, il faut savoir ce que chaque version du plan vous coûte, ce que vous abandonnez, et ce que le papier doit contenir pour que le plan vaille quelque chose. Saisissez la facture, les dates et vos taux : l'outil dresse l'échéancier, compare avec le plan que le client demande et avec 24 échéances égales, puis contrôle dix points.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function SimulateurPlanPaiementEchelonneClientEnRetardPage() {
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
        <SimulateurPlanPaiementEchelonneClientEnRetardCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos saisies, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel. Les taux, l'acompte et les dates sont à remplacer par les vôtres."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Pour aller plus loin :{" "}
          <Link
            href="/blog/plan-de-paiement-echelonne-delai-de-grace-client-en-retard-reconnaissance-de-dette-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            plan de paiement et délai de grâce demandés par un client en retard
          </Link>
          {" · "}
          <Link
            href="/blog/conditions-paiement-penalites-retard-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            conditions de paiement et pénalités de retard
          </Link>
          {" · "}
          <Link
            href="/blog/prescription-facture-impayee-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"prescription d'une facture impayée"}
          </Link>
          {" · "}
          <Link
            href="/blog/client-procedure-collective-declaration-creance-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            client en procédure collective
          </Link>
          {" · "}
          <Link
            href="/outils/calculateur-penalites-retard-paiement"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            calculateur de pénalités de retard
          </Link>
          {" · "}
          <Link
            href="/outils/calculateur-prescription-facture-impayee"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            calculateur de prescription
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
