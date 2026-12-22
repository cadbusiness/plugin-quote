import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurEchantillonPrototypeDeductibleDevisCalculator } from "@/components/marketing/calculateur-echantillon-prototype-deductible-devis-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-echantillon-prototype-deductible-devis";
const H1 = "Calculateur d'échantillon, maquette ou prototype payant déductible sur devis B2B";
const TITLE = "Calculateur d'échantillon ou prototype payant déductible sur devis B2B";
const DESCRIPTION =
  "Calculez le coût de revient réel d'un échantillon, d'une maquette ou d'un prototype avant commande B2B, la marge ou le reste à charge si le prospect ne signe pas, la déduction sur la commande finale, le coût annuel des prototypes non transformés et générez la mention à copier sur votre devis.";
const LEAD =
  "Chiffrez le coût de revient réel d'un prototype avant commande, mesurez ce qu'il reste à votre charge si le prospect ne signe pas, calculez la déduction sur la facture finale et copiez la mention prête à adapter sur votre devis.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurEchantillonPrototypeDeductibleDevisPage() {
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
        <CalculateurEchantillonPrototypeDeductibleDevisCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">Cadrer les demandes de prototype avant de chiffrer</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {"Avec QuoteBuilder, vous ajoutez dans votre formulaire de demande de devis des questions sur le volume visé, l'existant et le besoin de prototype, et le prospect dépose son plan directement sur « Plan (PDF ou image) » avant que le bureau d'études passe une heure dessus."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          {"Calcul indicatif hors taxes (TVA indicative à 20 % sur le net TTC). Ce calculateur est un outil d'aide au chiffrage et ne remplace pas l'avis de votre conseil juridique ou comptable. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Pour aller plus loin :{" "}
          <Link
            href="/blog/echantillon-prototype-maquette-payants-avant-commande-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            échantillon, prototype et maquette payants avant commande B2B
          </Link>
          {" · "}
          <Link
            href="/blog/materiel-occasion-reconditionne-reprise-ancien-materiel-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"matériel d'occasion, reconditionné et reprise d'ancien matériel"}
          </Link>
          {" · "}
          <Link
            href="/blog/devis-payant-etude-prealable-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            devis payant et étude préalable
          </Link>
          {" · "}
          <Link
            href="/blog/accord-confidentialite-nda-avant-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            accord de confidentialité (NDA)
          </Link>
          {" · "}
          <Link
            href="/blog/matiere-fournie-par-le-client-rebut-perte-responsabilite-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            matière fournie par le client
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
