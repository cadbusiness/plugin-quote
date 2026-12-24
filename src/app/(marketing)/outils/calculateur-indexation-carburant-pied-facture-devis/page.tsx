import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurIndexationCarburantPiedFactureDevis } from "@/components/marketing/calculateur-indexation-carburant-pied-facture-devis";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-indexation-carburant-pied-facture-devis";
const H1 = "Calculateur d'indexation carburant et pied de facture B2B";
const TITLE = "Calculateur d'indexation carburant et pied de facture B2B (formule CNR)";
const DESCRIPTION =
  "Calculez au centime le pied de facture carburant d'un devis ou d'un contrat transport B2B (Code des transports L. 3222-1 et L. 3222-2, formule CNR hausse et baisse, TVA 20 %, projection annuelle et 3 clauses prêtes à copier).";
const LEAD =
  "Calculez au centime le pied de facture carburant d'une course ponctuelle ou d'un contrat annuel selon la formule CNR (Code des transports, articles L. 3222-1, L. 3222-2 et L. 1432-11), à la hausse comme à la baisse, avec TVA et 3 clauses prêtes à copier sur vos devis.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const RELATED = [
  ["/blog/indexation-carburant-pied-de-facture-transport-devis-b2b", "Guide : Indexation carburant et pied de facture B2B"],
  ["/blog/droit-de-retention-fournisseur-materiel-client-impaye-devis-b2b", "Guide : Droit de rétention du fournisseur sur bien impayé"],
  ["/secteurs/funnel-devis-transport-routier-marchandises", "Parcours devis transport routier de marchandises"],
  ["/blog/frais-de-port-franco-emballage-transfert-risques-devis-b2b", "Frais de port, franco, emballage et transfert des risques"],
  ["/outils/calculateur-franco-frais-port-emballage-devis", "Calculateur franco, frais de port et emballage"],
  ["/blog/revision-prix-indexation-devis-b2b", "Clause de révision de prix et indexation sur devis B2B"],
  ["/outils/calculateur-revision-prix-devis", "Calculateur de révision de prix devis B2B"],
  ["/blog/tva-ht-ttc-devis-b2b-france", "TVA, HT et TTC sur un devis B2B en France"],
  ["/outils/calculateur-tva-devis-ht-ttc", "Calculateur TVA HT / TTC devis B2B"],
  ["/blog/debours-frais-refactures-reel-tva-devis-b2b", "Débours et frais refacturés au réel : régime TVA"],
  ["/blog/conditions-paiement-penalites-retard-devis-b2b", "Conditions de paiement et pénalités de retard B2B"],
  ["/blog/cgv-conditions-achat-client-devis-b2b", "CGV fournisseur vs conditions d'achat client (CGA)"],
] as const;

export default function CalculateurIndexationCarburantPiedFactureDevisPage() {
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
        <CalculateurIndexationCarburantPiedFactureDevis />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">Cadrez le transport et le brief dès la demande de devis</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {
            "Collectez le type de course, le trajet et les pièces utiles dès le parcours public, puis gardez l'indice CNR de référence en note interne sur le dossier."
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
            Tester la démo interactive
          </Link>
          <Link
            href="/blog/indexation-carburant-pied-de-facture-transport-devis-b2b"
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
          >
            Lire le guide complet (loi et exemples)
          </Link>
        </div>
        <h2 className="mt-10 text-lg font-semibold tracking-tight">Guides et outils liés</h2>
        <ul className="mt-4 space-y-2 text-[16px] leading-7">
          {RELATED.map(([href, label]) => (
            <li key={href}>
              <Link href={href} className="font-medium text-mk-accent underline-offset-2 hover:underline">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-[16px] leading-7 text-mk-muted">
          {
            "Calculateur indicatif basé sur le Code des transports (art. L. 3222-1, L. 3222-2, L. 1432-11), le Code civil (art. 1103, 1104) et le CGI (art. 256, 267, 289). QuoteBuilder ne calcule pas automatiquement l'indexation carburant et n'ajoute pas de ligne pied de facture CNR."
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
