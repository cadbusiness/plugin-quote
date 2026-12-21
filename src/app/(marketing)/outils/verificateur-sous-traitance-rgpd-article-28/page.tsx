import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurSousTraitanceRgpdArticle28Checker } from "@/components/marketing/verificateur-sous-traitance-rgpd-article-28-checker";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-sous-traitance-rgpd-article-28";
const H1 = "Vérificateur de contrat de sous-traitance RGPD (article 28)";
const TITLE = "Vérificateur de contrat de sous-traitance RGPD (article 28) : relire le DPA du client avant le devis";
const DESCRIPTION =
  "Votre client vous envoie son accord de traitement des données (DPA) avant de signer le devis. Indiquez votre rôle et ce que prévoit le document : l'outil contrôle douze points de l'article 28 du RGPD, calcule le temps qu'il reste au client sur ses 72 heures et ce que le cadre RGPD vous coûte, puis prépare la clause du devis, le courriel au client et un récapitulatif.";
const LEAD =
  "Le service achats vous envoie son accord de traitement des données avant de signer votre devis de maintenance, d'hébergement ou de développement. Avant de signer, vérifiez s'il contient ce que l'article 28 du RGPD exige, repérez ce qui dépasse le texte (délai de 12 heures, audits illimités, interdiction de sous-traitants) et chiffrez le temps que ce cadre va vous prendre.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurSousTraitanceRgpdArticle28Page() {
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
        <VerificateurSousTraitanceRgpdArticle28Checker />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos réponses, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link href="/blog/sous-traitance-rgpd-article-28-dpa-devis-prestation-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            sous-traitance RGPD et DPA avant devis
          </Link>
          {" · "}
          <Link href="/blog/rgpd-demande-devis-b2b-consentement-conservation" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            RGPD des demandes de devis
          </Link>
          {" · "}
          <Link href="/blog/clause-limitation-responsabilite-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            clause limitative de responsabilité
          </Link>
          {" · "}
          <Link href="/blog/cgv-conditions-achat-client-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            {"CGV et conditions d'achat du client"}
          </Link>
          {" · "}
          <Link href="/blog/accord-confidentialite-nda-avant-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            NDA avant devis
          </Link>
          {" · "}
          <Link href="/outils/generateur-mention-rgpd-formulaire-devis" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            mention RGPD de formulaire
          </Link>
          {" · "}
          <Link href="/blog/notes-internes-dossier-devis-equipe-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            notes internes du dossier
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
