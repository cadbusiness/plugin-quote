import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurDevisDeviseEtrangereCalculator } from "@/components/marketing/verificateur-devis-devise-etrangere-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-devis-devise-etrangere";
const H1 = "Vérificateur devis en devise étrangère";
const TITLE = "Vérificateur devis en devise étrangère B2B";
const DESCRIPTION =
  "Un client professionnel vous demande un prix en dollars, en francs suisses ou en livres. Indiquez la devise, le client, le mode de paiement, la clause, la couverture et vos coûts : l'outil vérifie si le paiement en devise est permis, calcule votre marge en euros si le cours bouge et le cours de rupture, contrôle dix points et prépare une clause, des actions, un courrier et un récapitulatif.";
const LEAD =
  "Un client vous demande un prix en dollars, en francs suisses ou en livres. Répondez aux questions : l'outil indique si le paiement en devise est permis, ce que vaut votre devis en euros, ce que devient votre marge si le cours bouge, à quel cours vous ne gagnez plus rien, puis prépare une clause, un courrier et un récapitulatif.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurDevisDeviseEtrangerePage() {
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
        <VerificateurDevisDeviseEtrangereCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Le résultat est indicatif, fondé sur vos réponses, et ne constitue pas un conseil juridique ni financier. Non traités : client consommateur, crypto-actifs, instruments financiers autres que le change à terme et l'assurance change, frais bancaires, comptabilisation des écarts de change, régime de TVA de l'opération. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link href="/blog/devis-devise-etrangere-clause-change-paiement-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            devis en devise étrangère
          </Link>
          {" · "}
          <Link href="/blog/tva-client-etranger-ue-export-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            {"TVA d'un client étranger"}
          </Link>
          {" · "}
          <Link href="/blog/revision-prix-indexation-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            révision de prix et indexation
          </Link>
          {" · "}
          <Link href="/outils/verificateur-tva-client-etranger-devis" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            vérificateur TVA client étranger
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
