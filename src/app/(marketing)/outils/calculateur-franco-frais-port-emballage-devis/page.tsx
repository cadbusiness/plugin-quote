import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurFrancoFraisPortEmballageDevisCalculator } from "@/components/marketing/calculateur-franco-frais-port-emballage-devis-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-franco-frais-port-emballage-devis";
const H1 = "Calculateur de franco de port, frais d'emballage et TVA sur devis B2B";
const TITLE = "Calculateur de franco de port, frais d'emballage et TVA sur devis B2B";
const DESCRIPTION =
  "Calculez l'impact réel d'un seuil de franco de port sur votre marge nette, la TVA sur frais accessoires (article 267 du CGI), le seuil de franco minimal conseillé et la clause de transfert des risques (articles L. 132-7 et L. 133-3 du code de commerce).";
const LEAD =
  "Un franco de port trop bas peut absorber plus de 10 points de marge sur une commande B2B. Saisissez le montant de votre devis, votre marge brute, votre coût réel de transport et d'emballage : l'outil chiffre votre marge nette après logistique, la base TVA (article 267 du CGI), le seuil de franco minimal conseillé et prépare une clause prête à adapter.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurFrancoFraisPortEmballageDevisPage() {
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
        <CalculateurFrancoFraisPortEmballageDevisCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">Pour aller plus loin</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {"Outil indicatif d'aide au chiffrage, ce n'est pas un conseil juridique ni fiscal. Valeurs par défaut : hypothèses d'exemple (commande de 2 400 € HT, franco à 2 000 € HT, 280 € HT de logistique réelle), pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Pour aller plus loin :{" "}
          <Link
            href="/blog/frais-de-port-franco-emballage-transfert-risques-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            Guide complet : frais de port, franco de port, emballage et transfert des risques dans un devis B2B
          </Link>
          {" · "}
          <Link
            href="/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            Livraison non conforme et réclamation à la réception des marchandises
          </Link>
          {" · "}
          <Link href="/blog/tva-ht-ttc-devis-b2b-france" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            TVA, HT et TTC sur un devis B2B en France
          </Link>
          {" · "}
          <Link
            href="/outils/calculateur-tva-devis-ht-ttc"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            Calculateur de TVA HT / TTC pour devis B2B
          </Link>
          {" · "}
          <Link href="/signup?plan=free" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            Créer un funnel de demande de devis B2B gratuit sur QuoteBuilder
          </Link>
          .
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
