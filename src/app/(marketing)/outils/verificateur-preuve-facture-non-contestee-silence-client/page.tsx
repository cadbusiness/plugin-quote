import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurPreuveFactureNonContesteeSilenceClientCalculator } from "@/components/marketing/verificateur-preuve-facture-non-contestee-silence-client-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-preuve-facture-non-contestee-silence-client";
const H1 =
  "Vérificateur de preuve d'une facture non contestée : accord, supplément, livraison, clause de contestation, silence du client et pièces à retrouver avant de répondre";
const TITLE = H1;
const DESCRIPTION =
  "Votre client se tait après la facture, ou la conteste tard. Saisissez le devis, le supplément éventuel, la livraison, l'envoi de la facture, la clause de contestation et ce que le client a fait : l'outil classe chaque partie de la facture (bien prouvée, à l'appréciation du juge, à prouver autrement), contrôle dix points et prépare une réponse.";
const LEAD =
  "Vous avez livré, vous avez facturé, et le client ne dit rien. Ou il répond huit semaines plus tard que le supplément n'a jamais été commandé. Le silence ne prouve pas la commande à lui seul : ce qui compte, ce sont les pièces que vous retrouvez. Saisissez le dossier : l'outil sépare ce qui est bien prouvé de ce qui dépend du juge, contrôle dix points et prépare une réponse.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurPreuveFactureNonContesteeSilenceClientPage() {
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
        <VerificateurPreuveFactureNonContesteeSilenceClientCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos saisies, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Pour aller plus loin :{" "}
          <Link
            href="/blog/facture-non-contestee-silence-du-client-acceptation-tacite-preuve-commande-livraison-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            facture non contestée et silence du client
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
            href="/blog/conditions-paiement-penalites-retard-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            conditions de paiement et pénalités de retard
          </Link>
          {" · "}
          <Link
            href="/blog/travaux-supplementaires-avenant-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            travaux supplémentaires et avenant
          </Link>
          {" · "}
          <Link
            href="/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            réclamation de livraison non conforme
          </Link>
          {" · "}
          <Link
            href="/outils/calculateur-penalites-retard-paiement"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            calculateur de pénalités de retard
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
