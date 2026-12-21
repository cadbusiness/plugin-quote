import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurAvisPenaliteLogistiqueDistributeurCalculator } from "@/components/marketing/verificateur-avis-penalite-logistique-distributeur-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-avis-penalite-logistique-distributeur";
const H1 =
  "Vérificateur d'avis de pénalité logistique : plafond de 2 %, délai d'un an, preuves, rupture de stock, déduction d'office et réponse au distributeur";
const TITLE = H1;
const DESCRIPTION =
  "Un distributeur vous envoie un avis de pénalité logistique ou déduit une somme de votre facture. Saisissez la valeur commandée, les manquants, les retards, les dates et ce que l'avis contient : l'outil calcule le plafond de 2 % de l'article L441-17, écarte les incidents de plus d'un an, chiffre le montant défendable et contrôle dix points.";
const LEAD =
  "Le distributeur vous envoie un avis de pénalité, ou il a déjà retenu une somme sur votre facture. Avant de payer ou de laisser faire, vérifiez ce que l'article L441-17 du code de commerce permet : un plafond de 2 % de la valeur des produits commandés de la catégorie, pas d'incident de plus d'un an, la preuve du manquement et du préjudice jointe à l'avis, une rupture de stock ou un préjudice écrit, et jamais de déduction d'office. Saisissez l'avis tel qu'il est : l'outil chiffre ce qui peut se défendre et prépare votre réponse.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurAvisPenaliteLogistiqueDistributeurPage() {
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
        <VerificateurAvisPenaliteLogistiqueDistributeurCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos saisies, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Pour aller plus loin :{" "}
          <Link
            href="/blog/penalites-logistiques-distributeur-article-l441-17-plafond-deduction-d-office-fournisseur-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"pénalités logistiques d'un distributeur et article L441-17"}
          </Link>
          {" · "}
          <Link
            href="/blog/facture-impayee-entre-commercants-recouvrement-creances-commerciales-incontestees-ou-injonction-de-payer-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            facture impayée entre commerçants : nouvelle procédure ou injonction de payer
          </Link>
          {" · "}
          <Link
            href="/blog/compensation-creances-deduction-facture-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            compensation et déduction sur facture
          </Link>
          {" · "}
          <Link
            href="/blog/tolerance-quantite-livree-surplus-manquant-facturation-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            tolérance de quantité livrée
          </Link>
          {" · "}
          <Link
            href="/blog/delai-livraison-penalites-retard-execution-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            délai de livraison et pénalités de retard
          </Link>
          {" · "}
          <Link
            href="/outils/calculateur-tolerance-quantite-livree"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            calculateur de tolérance de quantité
          </Link>
          {" · "}
          <Link
            href="/outils/verificateur-compensation-creances"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            vérificateur de compensation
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
