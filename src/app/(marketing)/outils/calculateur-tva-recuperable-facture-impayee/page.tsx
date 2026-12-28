import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurTvaRecuperableFactureImpayee } from "@/components/marketing/calculateur-tva-recuperable-facture-impayee";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-tva-recuperable-facture-impayee";
const H1 = "Calculateur de TVA récupérable sur facture impayée et de TVA sur acompte";
const TITLE = "Calculateur TVA récupérable facture impayée et TVA sur acompte (CGI 269 et 272)";
const DESCRIPTION =
  "Calculez au centime la TVA récupérable sur une facture B2B impayée (biens, services sur encaissements ou débits, liquidation judiciaire) et la TVA due sur un acompte et le solde. Mention de duplicata prête à copier.";
const LEAD =
  "Deux calculs au centime : la TVA que vous pouvez récupérer sur une facture restée impayée (CGI, art. 272), selon que vous vendez des biens ou des services, et la TVA due sur un acompte puis sur le solde (CGI, art. 269). Calcul indicatif, à valider avec votre expert-comptable.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const RELATED = [
  [
    "/blog/tva-facture-impayee-creance-irrecouvrable-recuperation-devis-b2b",
    "Guide : TVA sur facture impayée et créance irrécouvrable",
  ],
  [
    "/blog/tva-acompte-exigibilite-livraison-biens-prestation-services-devis-b2b",
    "Guide : TVA sur acompte, biens ou services",
  ],
  ["/blog/client-procedure-collective-declaration-creance-devis-b2b", "Client en procédure collective : déclarer sa créance"],
  ["/outils/calculateur-declaration-creance-procedure-collective", "Calculateur de déclaration de créance"],
  ["/blog/prescription-facture-impayee-devis-b2b", "Prescription d'une facture impayée"],
  ["/outils/calculateur-prescription-facture-impayee", "Calculateur de prescription"],
  ["/blog/acomptes-echeances-devis-b2b", "Acomptes et échéances sur un devis B2B"],
  ["/outils/calculateur-acompte-devis", "Calculateur d'acompte"],
  ["/blog/tva-ht-ttc-devis-b2b-france", "TVA, HT et TTC sur un devis B2B"],
  ["/outils/calculateur-tva-devis-ht-ttc", "Calculateur TVA HT / TTC"],
  ["/blog/conditions-paiement-penalites-retard-devis-b2b", "Conditions de paiement et pénalités de retard"],
  ["/outils/calculateur-penalites-retard-paiement", "Calculateur de pénalités de retard"],
] as const;

export default function CalculateurTvaRecuperableFactureImpayeePage() {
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
        <CalculateurTvaRecuperableFactureImpayee />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">{"Posez l'acompte et le calendrier dès la demande"}</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {
            "Récupérez le type de besoin, le calendrier et les conditions déjà discutées dans un parcours structuré. Les pièces passent par ces zones dédiées : « Plan (PDF ou image) » et « Compléter la demande »."
          }
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/signup?plan=free"
            className="rounded-full bg-mk-accent px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
          >
            Essayer QuoteBuilder gratuitement
          </Link>
          <Link
            href="/c/demo/rayonnage"
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-mk-ink ring-1 ring-mk-border hover:bg-mk-band"
          >
            Voir une démo publique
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
            "Outil d'aide au calcul, pas un avis fiscal. QuoteBuilder n'émet pas de facture d'acompte, ne facture pas, n'encaisse pas et ne suit pas les impayés : le parcours recueille la demande, la facture et la déclaration restent dans votre outil de facturation. Le PDF d'une demande reste indicatif et non contractuel."
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
