import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurFraisChangementFournisseurCloud2027 } from "@/components/marketing/verificateur-frais-changement-fournisseur-cloud-2027";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-frais-changement-fournisseur-cloud-2027";
const H1 = "Vérificateur des frais de changement de fournisseur cloud 2027";
const TITLE = "Vérificateur des frais de changement de fournisseur cloud 2027";
const DESCRIPTION =
  "Classez les lignes d'un devis de sortie ou de migration cloud et SaaS selon le règlement sur les données, et calculez le préavis, la période transitoire et la récupération des données.";
const LEAD =
  "À partir du 12 janvier 2027, un fournisseur cloud ou SaaS ne peut plus imposer de frais de changement de fournisseur. Classez cinq lignes de devis et obtenez un calendrier indicatif. Résultat indicatif.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const RELATED = [
  ["/blog/devis-cloud-saas-frais-changement-fournisseur-data-act-2027", "Frais de changement de fournisseur cloud et devis SaaS en 2027"],
  ["/secteurs/funnel-devis-logiciel-sur-mesure", "Funnel de devis pour le logiciel sur mesure"],
  ["/secteurs/funnel-devis-agence-web-esn", "Funnel de devis pour agence web et ESN"],
  ["/blog/reconduction-tacite-preavis-resiliation-devis-b2b", "Reconduction tacite et préavis de résiliation"],
  ["/outils/calculateur-preavis-reconduction-tacite", "Calculateur de préavis de reconduction tacite"],
  ["/blog/sous-traitance-rgpd-article-28-dpa-devis-prestation-b2b", "Sous-traitance RGPD et article 28"],
  ["/blog/forfait-regie-temps-passe-devis-b2b", "Forfait ou régie dans un devis"],
  ["/blog/clause-limitation-responsabilite-devis-b2b", "Clause de limitation de responsabilité"],
  ["/fonctionnalites/funnel", "Le funnel de demande de devis"],
  ["/fonctionnalites/catalogue", "Le catalogue de prestations"],
] as const;

export default function VerificateurFraisChangementFournisseurCloud2027Page() {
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
        <VerificateurFraisChangementFournisseurCloud2027 />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">{"Recevez la demande avant de classer les lignes"}</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {
            "Récupérez le service actuel, la date du contrat, le volume de données et la date de bascule dans un parcours structuré. Les plans passent par la zone « Plan (PDF ou image) » ou, plus tard, par « Compléter la demande ». Ces zones dédiées sont les seuls envois de fichiers. Une question personnalisée de type Fichier reste un champ texte."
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
            "Outil d'aide, pas un avis juridique. QuoteBuilder ne calcule pas de frais de sortie, ne vérifie pas un contrat cloud et ne migre aucune donnée. Il ne fait ni facturation, ni encaissement, ni suivi d'impayés, ni signature en ligne. Les statuts de suivi comprennent notamment Commencée, Nouveau, Contacté, En cours, Gagné, Perdu et En attente. Un bouton « Transmettre » peut envoyer le PDF de la demande à un partenaire. Les e-mails automatiques, confirmation comprise, peuvent être activés ou réglés par boutique. Le PDF récapitulatif affiche : « Ce document récapitule votre demande. Il n'est pas contractuel. »"
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
