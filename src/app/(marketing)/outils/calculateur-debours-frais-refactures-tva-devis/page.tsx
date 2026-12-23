import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurDeboursFraisRefacturesTvaDevisCalculator } from "@/components/marketing/calculateur-debours-frais-refactures-tva-devis-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-debours-frais-refactures-tva-devis";
const H1 = "Calculateur de débours et frais refacturés (TVA CGI 267)";
const TITLE = "Calculateur de débours et frais refacturés (TVA CGI 267) sur devis B2B";
const DESCRIPTION =
  "Comparez débours strict hors TVA (CGI 267 II 2°), refacturation de frais au réel (CGI 267 I 2°) et forfait frais sur un devis B2B : écart de TVA, impact CA, coût client assujetti ou non assujetti et clause prête à copier.";
const LEAD =
  "Vérifiez les 4 conditions cumulatives de l'article 267 II 2° du CGI, comparez le régime débours strict, la refacturation au réel et le forfait frais, puis copiez une clause de devis B2B adaptée.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurDeboursFraisRefacturesTvaDevisPage() {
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
        <CalculateurDeboursFraisRefacturesTvaDevisCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">Cadrer vos demandes de devis dès le brief</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {
            "Collectez le lieu d'intervention, la prise en charge des frais et les coordonnées de facturation dès la demande entrante, avant d'établir votre devis définitif et votre facturation dans votre outil comptable."
          }
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/signup?plan=free"
            className="rounded-full bg-mk-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Créer un compte QuoteBuilder gratuit
          </Link>
          <Link
            href="/c/demo/rayonnage"
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
          >
            Voir la démo interactive
          </Link>
        </div>
        <h2 className="mt-10 text-lg font-semibold tracking-tight">Guides et outils liés</h2>
        <ul className="mt-4 space-y-2 text-[16px] leading-7">
          <li>
            <Link
              href="/blog/debours-frais-refactures-reel-tva-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Guide complet : débours et frais refacturés au réel sur un devis B2B (CGI 267 II 2°)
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
          <li>
            <Link
              href="/outils/calculateur-tva-devis-ht-ttc"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Calculateur TVA devis HT / TTC
            </Link>
          </li>
          <li>
            <Link
              href="/blog/zone-intervention-frais-deplacement-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              {"Zone d'intervention et frais de déplacement sur un devis B2B"}
            </Link>
          </li>
          <li>
            <Link
              href="/outils/calculateur-frais-deplacement-devis"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Calculateur de frais de déplacement sur devis
            </Link>
          </li>
          <li>
            <Link
              href="/blog/acomptes-echeances-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              Acomptes et échéances sur un devis B2B
            </Link>
          </li>
          <li>
            <Link
              href="/blog/mentions-obligatoires-devis-france"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              {"Mentions obligatoires d'un devis en France"}
            </Link>
          </li>
          <li>
            <Link
              href="/blog/prix-vente-coefficient-debourse-sec-devis-b2b"
              className="font-medium text-mk-accent underline-offset-2 hover:underline"
            >
              {"Prix de vente et coefficient sur déboursé sec en devis B2B"}
            </Link>
          </li>
        </ul>
        <p className="mt-6 text-[16px] leading-7 text-mk-muted">
          {
            "Outil indicatif, sans valeur contractuelle. QuoteBuilder ne génère pas de facture, ne calcule pas la TVA comptable et ne gère pas de compte de tiers (467)."
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
