import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurGarantieRestitutionAcompteBonneExecutionCalculator } from "@/components/marketing/calculateur-garantie-restitution-acompte-bonne-execution-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-garantie-restitution-acompte-bonne-execution";
const H1 =
  "Calculateur de coût des garanties de restitution d'acompte et de bonne exécution : trimestres entamés, frais d'acte, dates d'expiration demandées ou négociées";
const TITLE = H1;
const DESCRIPTION =
  "Votre client demande une garantie bancaire de restitution d'acompte et une garantie de bonne exécution. Saisissez le prix, l'acompte, le pourcentage de bonne exécution, les conditions de votre banque et les dates d'expiration demandées et négociées : l'outil compte les trimestres entamés, chiffre le coût, le compare au prix et à la marge, contrôle les dates par rapport à la livraison et à la période de garantie, et propose une clause pour le devis.";
const LEAD =
  "Une garantie bancaire se paie tant qu'elle court. La plupart des banques facturent une commission par trimestre entamé sur le montant garanti, plus des frais d'acte. Saisissez vos montants, les conditions de votre banque et les dates d'expiration que demande le client et celles que vous proposez : l'outil compte les trimestres, chiffre l'écart, et vérifie que les garanties couvrent bien la livraison et la période de garantie.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurGarantieRestitutionAcompteBonneExecutionPage() {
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
        <CalculateurGarantieRestitutionAcompteBonneExecutionCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos saisies, pas un conseil juridique ni une offre bancaire. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel. Les taux de commission ne sont pas publics : ceux de l'exemple sont inventés pour montrer le calcul."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Pour aller plus loin :{" "}
          <Link
            href="/blog/garantie-restitution-acompte-bonne-execution-premiere-demande-fournisseur-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"garantie de restitution d'acompte et garantie de bonne exécution"}
          </Link>
          {" · "}
          <Link
            href="/blog/avance-marche-public-montant-remboursement-garantie-premiere-demande-titulaire-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            avance dans un marché public
          </Link>
          {" · "}
          <Link
            href="/blog/garantie-paiement-nouveau-client-cautionnement-garantie-autonome-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"garantie de paiement d'un nouveau client"}
          </Link>
          {" · "}
          <Link
            href="/outils/calculateur-acompte-devis"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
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
