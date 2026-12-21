import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurExpositionPrevisionsCommandeCalculator } from "@/components/marketing/calculateur-exposition-previsions-commande-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-exposition-previsions-commande";
const H1 = "Calculateur d'exposition sur les prévisions de commande : matière engagée, pièces finies et part couverte par votre devis";
const TITLE = "Calculateur d'exposition sur les prévisions de commande : matière engagée, pièces finies et part couverte par votre devis";
const DESCRIPTION =
  "Votre client vous envoie des prévisions, puis baisse ses volumes. Saisissez l'ancienne et la nouvelle prévision, vos zones ferme et matière, votre stock de matière et de pièces finies : l'outil calcule le stock sans emploi, la part couverte par ce qui est écrit, ce qui reste à votre charge, et propose une clause et un courriel.";
const LEAD =
  "Votre client vous envoie chaque mois des prévisions. Vous achetez la matière et vous lancez la fabrication sur cette base. Puis il baisse ses volumes. Qui paie la matière et les pièces déjà faites ? Saisissez l'ancienne et la nouvelle prévision, ce qui est écrit dans votre devis ou votre contrat et votre stock du jour : l'outil calcule ce qui reste sans emploi, la part couverte par l'écrit et ce qui reste à votre charge.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurExpositionPrevisionsCommandePage() {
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
        <CalculateurExpositionPrevisionsCommandeCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos saisies, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Pour aller plus loin :{" "}
          <Link
            href="/blog/previsions-commande-forecast-zone-ferme-matiere-stock-sous-traitant-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            prévisions de commande, zone ferme et zone matière
          </Link>
          {" · "}
          <Link
            href="/blog/rupture-brutale-relations-commerciales-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            rupture brutale des relations commerciales
          </Link>
          {" · "}
          <Link
            href="/outils/calculateur-preavis-rupture-brutale"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            calculateur de préavis de rupture brutale
          </Link>
          {" · "}
          <Link
            href="/blog/contrat-cadre-bordereau-prix-unitaires-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            contrat-cadre et bordereau de prix
          </Link>
          {" · "}
          <Link
            href="/outils/calculateur-frais-stockage-commande-non-retiree"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"frais de stockage d'une commande non retirée"}
          </Link>
          {" · "}
          <Link
            href="/secteurs/funnel-devis-usinage-sous-traitance-pieces"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"funnel de devis pour l'usinage et la sous-traitance"}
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
