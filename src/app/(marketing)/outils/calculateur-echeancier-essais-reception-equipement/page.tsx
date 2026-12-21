import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurEcheancierEssaisReceptionEquipementCalculator } from "@/components/marketing/calculateur-echeancier-essais-reception-equipement-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-echeancier-essais-reception-equipement";
const H1 = "Calculateur d'échéancier lié aux essais de réception d'un équipement : essais en usine, essais sur site, réserves et paiements dus";
const TITLE = "Calculateur d'échéancier lié aux essais de réception d'un équipement : essais en usine, essais sur site, réserves et paiements dus";
const DESCRIPTION =
  "Vous vendez une machine à une entreprise, avec des paiements à la commande, après les essais en usine, après les essais sur site et à la levée des réserves. Saisissez le prix, les pourcentages, le résultat des essais, la performance mesurée et le comportement du client : l'outil dit quels paiements sont dus, bloqués ou contestés, et propose une clause et un courriel.";
const LEAD =
  "Vous vendez une machine ou une ligne à une entreprise. Le prix se paie par étapes : à la commande, après les essais de réception en usine (FAT), après les essais sur site (SAT), puis à la levée des réserves. Saisissez ce que dit votre devis, le résultat des essais, la performance mesurée et le comportement du client : l'outil dit quels paiements sont dus, bloqués ou contestés.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurEcheancierEssaisReceptionEquipementPage() {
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
        <CalculateurEcheancierEssaisReceptionEquipementCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos saisies, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Pour aller plus loin :{" "}
          <Link
            href="/blog/essais-reception-usine-site-fat-sat-equipement-mise-au-point-paiement-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"essais de réception en usine et sur site d'un équipement"}
          </Link>
          {" · "}
          <Link
            href="/blog/reception-travaux-proces-verbal-reserves-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            réception des travaux
          </Link>
          {" · "}
          <Link
            href="/blog/livraison-non-conforme-reclamation-reception-marchandises-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            livraison non conforme
          </Link>
          {" · "}
          <Link
            href="/blog/acomptes-echeances-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            acomptes et échéances
          </Link>
          {" · "}
          <Link
            href="/outils/calculateur-acompte-devis"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"calculateur d'acompte de devis"}
          </Link>
          {" · "}
          <Link
            href="/secteurs/funnel-devis-equipement-medical"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"funnel de devis pour l'équipement médical"}
          </Link>
          {" · "}
          <Link href="/signup?plan=free" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            Créer un compte Free
          </Link>
          {" · "}
          <Link href="/c/demo/rayonnage" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            démo rayonnage
          </Link>
          {" · "}
          <Link href="/tarifs" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            tarifs
          </Link>
          .
        </p>
        <p className="mt-4 text-[13px] leading-5 text-mk-faint">Calcul local · aucune donnée envoyée.</p>
      </section>
    </>
  );
}
