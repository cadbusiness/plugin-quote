import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurFactureProFormaDevisB2b } from "@/components/marketing/verificateur-facture-pro-forma-devis-b2b";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-facture-pro-forma-devis-b2b";
const H1 = "Vérificateur de facture pro forma et devis B2B";
const TITLE = "Vérificateur de facture pro forma et devis B2B : document recommandé, TVA et mentions";
const DESCRIPTION =
  "Choisissez votre contexte B2B (acompte, export, financement, intracommunautaire, échantillon), obtenez le document recommandé, vérifiez les 6 garde-fous d'une pro forma, calculez l'acompte et la TVA, et copiez les mentions.";
const LEAD =
  "Choisissez votre contexte, vérifiez les garde-fous d'une facture pro forma (mention, numérotation PF-, absence de comptabilisation, validité, export), calculez l'acompte et la TVA exigible, et copiez les mentions prêtes à coller. Outil d'aide, pas un avis fiscal.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const RELATED = [
  ["/blog/facture-pro-forma-difference-devis-valeur-juridique-tva-b2b", "Guide complet : facture pro forma ou devis B2B"],
  ["/blog/acomptes-echeances-devis-b2b", "Acomptes et échéances sur devis B2B"],
  ["/outils/calculateur-acompte-devis", "Calculateur d'acompte sur devis"],
  ["/blog/tva-client-etranger-ue-export-devis-b2b", "TVA d'un devis pour un client étranger (UE ou export)"],
  ["/outils/verificateur-tva-client-etranger-devis", "Vérificateur de TVA pour client étranger"],
  [
    "/blog/location-financiere-credit-bail-client-devis-fournisseur-pv-livraison-b2b",
    "Location financière ou crédit-bail demandé par le client",
  ],
  ["/blog/condition-suspensive-commande-financement-devis-b2b", "Condition suspensive de financement"],
  ["/blog/mentions-obligatoires-devis-france", "Mentions obligatoires d'un devis en France"],
  ["/outils/checklist-mentions-devis-france", "Checklist des mentions d'un devis"],
  ["/blog/tva-ht-ttc-devis-b2b-france", "TVA, HT et TTC sur un devis B2B en France"],
] as const;

export default function VerificateurFactureProFormaDevisB2bPage() {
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
        <VerificateurFactureProFormaDevisB2b />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">
          Gardez la demande, le devis et la pro forma dans le même dossier
        </h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {
            "Notez en interne qui demande la pro forma et pourquoi, et suivez les devis en attente d'acompte ou de bon de commande."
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
            "Outil d'aide, pas un avis fiscal. QuoteBuilder ne génère pas de facture pro forma, ni de facture d'acompte, ni de facture définitive : ces documents restent émis dans votre outil de facturation."
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
