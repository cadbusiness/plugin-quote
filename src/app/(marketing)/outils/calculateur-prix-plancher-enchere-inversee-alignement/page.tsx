import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurPrixPlancherEnchereInverseeAlignementCalculator } from "@/components/marketing/calculateur-prix-plancher-enchere-inversee-alignement-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-prix-plancher-enchere-inversee-alignement";
const H1 =
  "Calculateur de prix plancher avant une enchère inversée ou une demande d'alignement : coût complet, nombre de pas, marge au prix demandé, remise sur le passé et points à vérifier";
const TITLE = H1;
const DESCRIPTION =
  "Votre client lance une enchère inversée, demande un alignement sur un concurrent ou une remise sur l'année passée. Saisissez votre coût variable, vos frais fixes, la marge minimale, le prix de départ, le pas et le prix demandé : l'outil calcule votre prix plancher, le nombre de pas avant de l'atteindre, la marge à chaque prix, le coût d'une remise rétroactive et d'une hausse de la matière, contrôle les règles de l'article L442-8 et propose une clause d'offre et un message au client.";
const LEAD =
  "Une enchère inversée dure trente minutes, une demande d'alignement tient en un coup de fil. Dans les deux cas, le bon réflexe est le même : connaître son prix plancher avant. Saisissez votre coût, vos frais fixes et la marge minimale que vous acceptez : l'outil calcule le plancher, le nombre de pas qui vous en séparent, ce que vous gagnez au prix demandé par le client, ce que coûterait une remise sur l'année passée ou une hausse de la matière, et vérifie ce que l'acheteur doit vous communiquer avant une enchère.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurPrixPlancherEnchereInverseeAlignementPage() {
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
        <CalculateurPrixPlancherEnchereInverseeAlignementCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos saisies, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel. La marge minimale et les frais fixes sont à remplacer par vos propres chiffres."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Pour aller plus loin :{" "}
          <Link
            href="/blog/enchere-inversee-electronique-article-l442-8-prix-plancher-fournisseur-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            enchère inversée électronique et article L442-8
          </Link>
          {" · "}
          <Link
            href="/blog/clause-client-le-plus-favorise-alignement-remise-retroactive-article-l442-3-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            clause du client le plus favorisé, alignement et remise rétroactive
          </Link>
          {" · "}
          <Link
            href="/blog/prix-vente-coefficient-debourse-sec-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            prix de vente et déboursé sec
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
            href="/outils/calculateur-seuil-remise-marge"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            calculateur de seuil de remise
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
