import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurToleranceQuantiteLivreeCalculator } from "@/components/marketing/calculateur-tolerance-quantite-livree-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-tolerance-quantite-livree";
const H1 = "Calculateur de tolérance de quantité livrée";
const TITLE = "Calculateur de tolérance de quantité livrée : surplus, manquant et facturation entre professionnels";
const DESCRIPTION =
  "Vous avez livré plus ou moins que la quantité commandée. Indiquez la commande, la livraison, la tolérance et où elle est écrite : l'outil calcule la fourchette admise, la quantité et le montant à facturer, le surplus ou le manquant hors tolérance et ce qu'il vous coûte, contrôle huit points et prépare la clause, le courrier et un récapitulatif.";
const LEAD =
  "Vous avez livré 5 320 étuis pour une commande de 5 000, ou 4 380 seulement. Avant de facturer, vérifiez si l'écart reste dans la tolérance, ce que vous pouvez facturer, ce que le client peut refuser, et préparez la clause à écrire dans vos devis et le courrier qui accompagne la facture.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurToleranceQuantiteLivreePage() {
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
        <CalculateurToleranceQuantiteLivreeCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos réponses, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link href="/blog/tolerance-quantite-livree-surplus-manquant-facturation-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            tolérance de quantité, surplus et manquant
          </Link>
          {" · "}
          <Link href="/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            livraison non conforme
          </Link>
          {" · "}
          <Link href="/blog/cgv-conditions-achat-client-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            {"CGV et conditions d'achat du client"}
          </Link>
          {" · "}
          <Link href="/blog/reduction-prix-execution-imparfaite-article-1223-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            réduction du prix
          </Link>
          {" · "}
          <Link href="/blog/retour-marchandise-reprise-avoir-restockage-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            retour de marchandise et avoir
          </Link>
          {" · "}
          <Link href="/blog/bon-a-tirer-bat-validation-avant-production-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            bon à tirer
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
