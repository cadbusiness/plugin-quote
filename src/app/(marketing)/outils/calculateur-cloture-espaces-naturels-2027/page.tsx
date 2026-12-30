import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurClotureEspacesNaturels2027 } from "@/components/marketing/calculateur-cloture-espaces-naturels-2027";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-cloture-espaces-naturels-2027";
const H1 = "Calculateur de clôture en espace naturel 2027";
const TITLE = "Calculateur de clôture en espace naturel 2027";
const DESCRIPTION =
  "Analysez jusqu'à trois tronçons d'une clôture en espace naturel selon l'article L. 372-1 et comparez deux chiffrages HT et TTC.";
const LEAD =
  "Découpez un chantier en trois tronçons au maximum, vérifiez les caractéristiques prévues par l'article L. 372-1 du code de l'environnement et comparez deux chiffrages. Résultat indicatif.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const RELATED = [
  ["/blog/devis-cloture-espaces-naturels-2027-zone-n-b2b", "Devis d'une clôture neuve en espace naturel"],
  ["/blog/mise-en-conformite-clotures-existantes-2027-devis-b2b", "Mise en conformité des clôtures existantes avant 2027"],
  ["/secteurs/funnel-devis-cloture-portail", "Demandes de devis pour clôtures et portails"],
  ["/secteurs/funnel-devis-paysagiste-amenagement-jardin", "Demandes de devis en aménagement paysager"],
  ["/blog/visite-technique-avant-devis-b2b", "Préparer une visite technique avant devis"],
  ["/blog/options-variantes-alternatives-devis-b2b", "Présenter des options et des variantes"],
  ["/blog/mention-dechets-devis-travaux-bordereau-depot-b2b", "Déchets de travaux dans un devis"],
  ["/blog/limites-de-fourniture-prestations-incluses-exclues-devis-b2b", "Prestations incluses et exclues"],
  ["/fonctionnalites/funnel", "Funnel de demande de devis"],
  ["/blog/reception-travaux-proces-verbal-reserves-devis-b2b", "Réception des travaux et réserves"],
] as const;

export default function CalculateurClotureEspacesNaturels2027Page() {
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
        <CalculateurClotureEspacesNaturels2027 />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">{"Recevez la demande avant de découper les tronçons"}</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {
            "Récupérez la commune, la longueur et l'usage du terrain dans un parcours structuré. Les plans passent par la zone « Plan (PDF ou image) ». Une question personnalisée de type Fichier reste un champ texte."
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
            "Outil d'aide, pas un avis juridique. QuoteBuilder ne consulte pas les documents d'urbanisme, ne mesure pas les distances, ne vérifie pas la conformité d'une clôture ni les justificatifs d'ancienneté, et ne dépose aucune déclaration. Il ne fait ni facturation, ni encaissement, ni suivi d'impayés, ni signature en ligne. Le PDF récapitulatif affiche : « Ce document récapitule votre demande. Il n'est pas contractuel. »"
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
