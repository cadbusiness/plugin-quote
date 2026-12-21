import type { Metadata } from "next";
import Link from "next/link";
import { SimulateurNotationOffreMarchePublicSimulator } from "@/components/marketing/simulateur-notation-offre-marche-public-simulator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/simulateur-notation-offre-marche-public";
const H1 = "Simulateur de notation d'une offre de marché public : prix, valeur technique et critère environnemental";
const TITLE = "Simulateur de notation d'une offre de marché public : prix, valeur technique et critère environnemental";
const DESCRIPTION =
  "Vous répondez à une consultation en procédure adaptée notée sur le prix, la valeur technique et l'environnement. Saisissez la pondération, la méthode de notation du prix et des hypothèses sur les offres concurrentes : l'outil calcule les notes, votre rang, le prix au-dessus duquel vous perdez la première place, la valeur d'un point en euros et votre rang avec les quatre méthodes de la fiche DAJ, puis prépare le plan du mémoire et le courriel de demande des motifs de rejet.";
const LEAD =
  "Une consultation en procédure adaptée note votre offre sur le prix, la valeur technique et l'environnement. Avant de fixer votre prix, regardez comment la méthode de notation classe les offres, ce que vaut un point en euros et à partir de quel prix vous perdez la première place. Les offres concurrentes sont des hypothèses : personne ne les connaît avant l'attribution.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function SimulateurNotationOffreMarchePublicPage() {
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
        <SimulateurNotationOffreMarchePublicSimulator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos hypothèses, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link
            href="/blog/repondre-marche-public-procedure-adaptee-criteres-notation-prix-memoire-technique-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            répondre à un marché public en procédure adaptée
          </Link>
          {" · "}
          <Link
            href="/blog/devis-acheteur-public-marche-sans-publicite-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            devis pour un acheteur public
          </Link>
          {" · "}
          <Link
            href="/blog/prix-vente-coefficient-debourse-sec-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            prix de vente et déboursé sec
          </Link>
          {" · "}
          <Link href="/blog/analyser-devis-perdus-motifs-perte-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            analyser les devis perdus
          </Link>
          {" · "}
          <Link
            href="/outils/calculateur-interets-moratoires-marche-public"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"calculateur d'intérêts moratoires"}
          </Link>
          {" · "}
          <Link
            href="/secteurs/funnel-devis-nettoyage-proprete-entreprise"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            funnel de devis nettoyage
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
