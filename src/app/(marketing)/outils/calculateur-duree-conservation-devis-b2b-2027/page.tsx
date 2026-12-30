import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurDureeConservationDevisB2b2027 } from "@/components/marketing/calculateur-duree-conservation-devis-b2b-2027";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-duree-conservation-devis-b2b-2027";
const H1 = "Calculateur de durée de conservation d'un devis B2B";
const TITLE = "Calculateur de durée de conservation d'un devis B2B en 2027";
const DESCRIPTION =
  "Calculez jusqu'à quand conserver un devis B2B : délai fiscal de 6 ou 10 ans, délai comptable à partir de la clôture et données des prospects non clients.";
const LEAD =
  "Indiquez la date d'un devis et ce qu'il est devenu pour trouver jusqu'à quand le conserver, avec le passage de 6 à 10 ans du délai fiscal. Résultat indicatif.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const RELATED = [
  ["/blog/conservation-devis-b2b-archives-fiscales-dix-ans-2027", "Combien de temps conserver un devis B2B"],
  ["/blog/rgpd-demande-devis-b2b-consentement-conservation", "RGPD et demande de devis B2B"],
  ["/blog/versions-historique-devis-b2b", "Versions et historique des devis"],
  ["/blog/validite-expiration-devis-b2b", "Validité et expiration d'un devis"],
  ["/blog/facture-pro-forma-difference-devis-valeur-juridique-tva-b2b", "Facture pro forma et devis"],
  ["/blog/travaux-supplementaires-avenant-devis-b2b", "Travaux supplémentaires et avenant"],
  ["/blog/pieces-jointes-plans-photos-devis-b2b", "Plans et photos joints à une demande"],
  ["/blog/facturation-electronique-2026-devis-b2b-tpe-pme", "Facturation électronique et devis"],
  ["/blog/analyser-devis-perdus-motifs-perte-b2b", "Analyser les devis perdus"],
  ["/outils/generateur-mention-rgpd-formulaire-devis", "Générateur de mention RGPD"],
] as const;

export default function CalculateurDureeConservationDevisB2b2027Page() {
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
        <CalculateurDureeConservationDevisB2b2027 />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">{"Recevez la demande avant d'archiver le dossier"}</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {
            "Récupérez le lieu d'installation, les contraintes d'accès et le plan dans un parcours structuré. Les plans passent par la zone « Plan (PDF ou image) ». Une question personnalisée de type Fichier reste un champ texte."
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
            "Outil d'aide, pas un avis juridique. QuoteBuilder n'est pas un service d'archivage légal, ne calcule pas les dates de fin de conservation et ne supprime pas automatiquement les anciens dossiers. Il ne fait ni facturation, ni encaissement, ni suivi d'impayés, ni signature en ligne. Le PDF récapitulatif affiche : « Ce document récapitule votre demande. Il n'est pas contractuel. »"
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
