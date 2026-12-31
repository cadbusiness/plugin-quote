import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurRdueDevisProduitsBois2027 } from "@/components/marketing/verificateur-rdue-devis-produits-bois-2027";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-rdue-devis-produits-bois-2027";
const H1 = "Vérificateur RDUE pour un devis de produits en bois";
const TITLE = "Vérificateur RDUE pour un devis de produits en bois en 2027";
const DESCRIPTION =
  "Vérifiez ligne par ligne si un devis est concerné par le règlement européen contre la déforestation, et chiffrez le temps consacré à la traçabilité.";
const LEAD =
  "Pour trois lignes de devis au maximum, retrouvez les démarches de traçabilité à prévoir selon le produit, votre rôle et la date de vente. Les exemples proposés sont fictifs. Le résultat est indicatif.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const RELATED = [
  ["/blog/devis-rdue-deforestation-produits-bois-b2b-2027", "Préparer un devis de produits en bois avec le RDUE"],
  ["/secteurs/funnel-devis-menuiserie-sur-mesure", "Demandes de devis en menuiserie sur mesure"],
  ["/secteurs/funnel-devis-agencement-bureau", "Demandes de devis en agencement de bureaux"],
  ["/secteurs/funnel-devis-palettes-caisses-bois-export", "Demandes de devis pour palettes et caisses en bois"],
  ["/blog/declaration-reach-svhc-rohs-scip-fournisseur-devis-b2b", "Déclarations REACH des fournisseurs"],
  ["/blog/marquage-ce-declaration-performances-produits-construction-devis-b2b", "Marquage CE des produits de construction"],
  ["/blog/livraison-partielle-facturation-partielle-devis-b2b", "Livraisons partielles"],
  ["/blog/versions-historique-devis-b2b", "Versions et historique des devis"],
  ["/blog/consigne-palettes-emballages-reutilisables-restitution-devis-b2b", "Consigne et restitution des palettes"],
  ["/fonctionnalites/funnel", "Funnel de demande de devis"],
] as const;

export default function VerificateurRdueDevisProduitsBois2027Page() {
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
        <VerificateurRdueDevisProduitsBois2027 />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-lg font-semibold tracking-tight">{"Recevez la demande avant de classer les lignes"}</h2>
        <p className="mt-3 text-[16px] leading-7 text-mk-muted">
          {
            "Récupérez le type de produit, l'essence, la quantité et le pays de livraison dans un parcours structuré. Les plans passent par la zone « Plan (PDF ou image) » ou, plus tard, par « Compléter la demande ». Ces zones dédiées sont les seuls envois de fichiers. Une question personnalisée de type Fichier reste un champ texte."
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
            "Outil d'aide, pas un avis juridique. Il ne tient pas compte de la tolérance annoncée le 10 décembre 2026 par les autorités françaises pour certaines entreprises. QuoteBuilder ne classe pas les produits dans la nomenclature douanière, ne contrôle pas l'origine du bois et ne dépose aucune déclaration dans TRACES. Il ne fait ni facturation, ni encaissement, ni suivi d'impayés, ni signature en ligne. Le PDF récapitulatif affiche : « Ce document récapitule votre demande. Il n'est pas contractuel. »"
          }
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
