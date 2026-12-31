import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurTaxePubliciteExterieure2027 } from "@/components/marketing/calculateur-taxe-publicite-exterieure-2027";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-taxe-publicite-exterieure-2027";
const H1 = "Calculateur de taxe sur la publicité extérieure 2027";
const TITLE = "Calculateur de taxe sur la publicité extérieure 2027";
const DESCRIPTION =
  "Estimez la taxe sur la publicité extérieure de 2027 pour des enseignes, des préenseignes et des publicités, avec les tarifs normaux ou majorés.";
const LEAD =
  "Estimez la taxe annuelle de trois groupes de supports au maximum et gardez cette estimation séparée du prix de votre devis. Résultat indicatif.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const RELATED = [
  ["/blog/devis-enseigne-taxe-publicite-exterieure-2027-b2b", "Devis d'enseignes et taxe sur la publicité extérieure en 2027"],
  ["/blog/devis-expert-comptable-fin-regime-simplifie-tva-2027", "Fin du régime simplifié de TVA en 2027"],
  ["/secteurs/funnel-devis-imprimerie-signaletique", "Demandes de devis en imprimerie et signalétique"],
  ["/secteurs/funnel-devis-expert-comptable-lettre-de-mission", "Lettres de mission des experts-comptables"],
  ["/blog/limites-de-fourniture-prestations-incluses-exclues-devis-b2b", "Prestations incluses et exclues"],
  ["/blog/visite-technique-avant-devis-b2b", "Visite technique avant devis"],
  ["/blog/options-variantes-alternatives-devis-b2b", "Options et variantes"],
  ["/blog/validite-expiration-devis-b2b", "Validité d'un devis"],
  ["/fonctionnalites/funnel", "Parcours de demande de devis"],
  ["/fonctionnalites/catalogue", "Catalogue QuoteBuilder"],
] as const;

export default function CalculateurTaxePubliciteExterieure2027Page() {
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
        <CalculateurTaxePubliciteExterieure2027 />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">{"Recevez la demande avant d'estimer la taxe"}</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {
            "Récupérez la commune, les dimensions, le nombre de faces et la date de pose dans un parcours structuré. Les plans passent par la zone « Plan (PDF ou image) ». Après l'envoi, le prospect peut ajouter un fichier depuis « Compléter la demande ». Ces zones dédiées acceptent un fichier. Une question personnalisée de type Fichier reste un champ texte."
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
            "Chaque face de publicité ou de préenseigne est un support distinct. Toutes les faces visibles des enseignes d'une même activité sur le même immeuble forment un seul ensemble. Le tarif de la tranche atteinte s'applique à toute la surface. Un support non numérique qui affiche plusieurs affiches successives voit sa surface multipliée par le nombre d'affiches. Cette multiplication ne concerne pas les supports numériques. La taxe est proportionnelle au nombre de mois au premier jour desquels le support est taxable, divisé par douze. Un nouveau support est pris en compte à partir du mois suivant sa création. Chaque ligne est arrondie au centime, puis les lignes sont additionnées. La comparaison avec 2026 reprend les mêmes surfaces, les mêmes mois et les mêmes réductions. Pour les enseignes jusqu'à 7 m², le calculateur suit l'article L. 454-66 : tarif nul sauf délibération contraire. Vérifiez la délibération de la collectivité pour 2027. Cette estimation ne remplace pas le titre de recettes."
          }
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          {
            "Outil d'aide, pas un avis juridique. QuoteBuilder ne consulte pas les délibérations des collectivités, ne mesure pas les enseignes et ne dépose ni déclaration de taxe ni demande d'autorisation. Il ne prépare ni ne dépose de déclarations de TVA et ne détermine pas le régime fiscal d'une entreprise. Il ne fait ni facturation, ni encaissement, ni suivi d'impayés, ni signature en ligne. Les statuts de suivi comprennent notamment Commencée, Nouveau, Contacté, En cours, Gagné, Perdu et En attente. Les e-mails automatiques, confirmation comprise, peuvent être activés ou réglés par boutique. Le PDF récapitulatif affiche : « Ce document récapitule votre demande. Il n'est pas contractuel. »"
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
