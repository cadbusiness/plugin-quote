import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurChronologieDevisPrimeCeeChecker } from "@/components/marketing/verificateur-chronologie-devis-prime-cee-checker";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-chronologie-devis-prime-cee";
const H1 = "Vérificateur de chronologie d'un devis avec prime CEE : dates, mention et montant estimé";
const TITLE = "Vérificateur de chronologie d'un devis avec prime CEE : dates, mention et montant estimé";
const DESCRIPTION =
  "Votre client est une entreprise et veut une prime CEE sur votre devis. Saisissez les dates du dossier, la preuve du rôle actif et incitatif et les moteurs concernés : l'outil contrôle l'ordre des dates, la mention dans le devis, le contrat de partenariat, le signataire et le délai de dépôt, estime la prime selon la fiche IND-UT-102 et prépare le texte de la mention et le courriel à l'acheteur.";
const LEAD =
  "Votre client est une entreprise et veut une prime CEE sur votre devis. La prime n'existe que si la contribution de l'obligé est écrite avant que le client s'engage. Saisissez les dates du dossier, la façon dont la contribution est prouvée et les moteurs concernés : l'outil contrôle l'ordre des dates, la forme de la mention, le partenariat, le signataire et le délai de dépôt, puis estime la prime selon la fiche IND-UT-102.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurChronologieDevisPrimeCeePage() {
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
        <VerificateurChronologieDevisPrimeCeeChecker />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos saisies, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link
            href="/blog/prime-cee-devis-entreprise-role-actif-incitatif-date-engagement-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            prime CEE sur un devis pour une entreprise
          </Link>
          {" · "}
          <Link
            href="/blog/pouvoir-signataire-devis-delegation-mandat-apparent-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"pouvoir du signataire d'un devis"}
          </Link>
          {" · "}
          <Link href="/blog/mentions-obligatoires-devis-france" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            {"mentions obligatoires d'un devis"}
          </Link>
          {" · "}
          <Link href="/blog/visite-technique-avant-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            visite technique avant devis
          </Link>
          {" · "}
          <Link
            href="/outils/verificateur-pouvoir-signataire-devis"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            vérificateur du pouvoir du signataire
          </Link>
          {" · "}
          <Link
            href="/secteurs/funnel-devis-maintenance-industrielle-contrat"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            funnel de devis maintenance industrielle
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
