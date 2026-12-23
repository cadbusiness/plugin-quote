import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurMinimumCommandeFraisPetiteCommandeDevisCalculator } from "@/components/marketing/calculateur-minimum-commande-frais-petite-commande-devis-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-minimum-commande-frais-petite-commande-devis";
const H1 = "Calculateur de minimum de commande (MOQ) et frais de petite commande B2B";
const TITLE = "Calculateur minimum de commande (MOQ) et frais de petite commande B2B";
const DESCRIPTION =
  "Calculez votre seuil de rentabilité par commande, comparez MOQ ferme, forfait fixe et complément dégressif avec TVA (CGI 267 I 2°), et générez votre clause devis/CGV prête à copier.";
const LEAD =
  "Mesurez votre seuil de rentabilité par commande, comparez l'impact annuel de quatre stratégies (sans règle, forfait fixe, complément dégressif ou MOQ ferme) avec TVA selon l'article 267 I 2° du CGI, et copiez votre clause prête à coller sur vos devis et CGV.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurMinimumCommandeFraisPetiteCommandeDevisPage() {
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
        <CalculateurMinimumCommandeFraisPetiteCommandeDevisCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">Annoncez vos seuils et forfaits dès la demande de devis</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {
            "Structurez vos demandes entrantes et repérez les petites commandes avant de passer du temps à les chiffrer."
          }
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/signup?plan=free"
            className="rounded-full bg-mk-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Créer un compte gratuit
          </Link>
          <Link
            href="/c/demo/rayonnage"
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
          >
            Voir la démo publique
          </Link>
        </div>
        <h2 className="mt-10 text-lg font-semibold tracking-tight">Guides et outils liés</h2>
        <ul className="mt-4 space-y-2 text-[16px] leading-7">
          <li>
            <Link
              href="/blog/minimum-de-commande-frais-petite-commande-forfait-traitement-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Guide complet : minimum de commande et frais de petite commande B2B
            </Link>
          </li>
          <li>
            <Link
              href="/blog/remise-fin-annee-rfa-ristourne-volume-avoir-annuel-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              {"Remise de fin d'année (RFA), ristourne sur volume et avoir annuel"}
            </Link>
          </li>
          <li>
            <Link
              href="/blog/frais-de-port-franco-emballage-transfert-risques-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Frais de port, franco et emballage sur devis B2B
            </Link>
          </li>
          <li>
            <Link
              href="/outils/calculateur-franco-frais-port-emballage-devis"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Calculateur de franco, frais de port et emballage
            </Link>
          </li>
          <li>
            <Link
              href="/blog/remise-commerciale-marge-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Remise commerciale et marge sur un devis B2B
            </Link>
          </li>
          <li>
            <Link
              href="/outils/calculateur-seuil-remise-marge"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Calculateur de seuil de remise et marge
            </Link>
          </li>
          <li>
            <Link
              href="/blog/contrat-cadre-bordereau-prix-unitaires-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Contrat-cadre et bordereau de prix unitaires B2B
            </Link>
          </li>
          <li>
            <Link
              href="/outils/calculateur-remise-volume-contrat-cadre"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Calculateur de remise volume en contrat-cadre
            </Link>
          </li>
          <li>
            <Link
              href="/blog/tva-ht-ttc-devis-b2b-france"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              TVA, HT et TTC sur un devis B2B en France
            </Link>
          </li>
        </ul>
        <p className="mt-6 text-[16px] leading-7 text-mk-muted">
          {
            "Outil indicatif, sans valeur contractuelle. QuoteBuilder n'applique pas automatiquement un minimum de commande ni un forfait de petite commande, ne génère pas de facture et ne calcule pas la TVA."
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
