import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFaq } from "@/components/marketing/marketing-faq";
import { MarketingCta } from "@/components/marketing/marketing-shell";
import { Markdown } from "@/lib/marketing/markdown";
import { loadPostBody } from "@/lib/marketing/load-post";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const TITLE = "Funnel de devis sous-traitance électronique et câblage : cartes, faisceaux, nomenclature, fichiers, quantités, tests, une demande chiffrable avant le premier appel";
const DESCRIPTION = "Landing SEO sous-traitants électroniques (assemblage de cartes, câblage filaire, faisceaux, intégration en coffret) : les questions à poser avant de chiffrer, montage à partir du template Pièces & sous-traitance (industry_parts), effet réel du score, fichiers par la zone « Plan (PDF ou image) » et ses limites (pas d'archive, pas de tableur), règles Si/Alors pour les cartes de suggestion, repères IPC-A-610, IPC/WHMA-A-620 et RoHS, acomptes sur composants et vigilance sur les changements de RIB. Sans template inventé ni fonction inventée.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/secteurs/funnel-devis-sous-traitance-electronique-cablage",
});

export const FAQ = [
  {
    q: "QuoteBuilder a-t-il un template pour la sous-traitance électronique ?",
    a: "Non. Partez du template « Pièces & sous-traitance », dans la famille Industrie & fabrication, nommé par défaut « Funnel pièces ». Renommez « Matière » en « Prestation principale », remplacez ses choix par vos prestations, et ajoutez vos questions sur les quantités, les composants, la nomenclature, les technologies et les tests.",
  },
  {
    q: "Le client peut-il envoyer ses fichiers de fabrication ?",
    a: "Pas par le funnel. La zone « Plan (PDF ou image) » accepte le PDF, le JPEG, le PNG et le WebP, jusqu'à 10 Mo par fichier. Les archives compressées, les tableurs et les fichiers de CAO sont refusés. Demandez la nomenclature et une vue de la carte en PDF, et récupérez les fichiers de fabrication par e-mail après le premier échange.",
  },
  {
    q: "Peut-on importer la nomenclature du client ?",
    a: "Non. QuoteBuilder ne lit pas les nomenclatures et n'accepte pas de tableur dans la zone de dépôt. Le client peut déposer une nomenclature exportée en PDF, que votre commercial lira. L'analyse de la nomenclature se fait dans vos outils.",
  },
  {
    q: "Peut-on poser la question du vernis seulement pour les cartes ?",
    a: "Non. Le funnel n'a pas de branchement conditionnel : toutes les questions s'affichent dans le même ordre pour tous les visiteurs. Ajoutez « Sans objet » ou « Aucune » aux questions qui ne concernent qu'une partie des clients, comme la protection ou le nombre de fils.",
  },
  {
    q: "Pourquoi toutes mes demandes sortent-elles Cold ?",
    a: "Parce que la formule du score ne lit aucune des clés du template Pièces & sous-traitance. Elle part de 30 points et ne lit que la surface, la charge, la rotation, trois types de projet, les contraintes et le texte du besoin, sous des clés précises. Les questions ajoutées reçoivent des clés générées. Toutes vos demandes restent donc à 30, Cold.",
  },
  {
    q: "Peut-on demander une quantité annuelle de 50 000 cartes ?",
    a: "Pas dans une Mesure, qui va de 0 à 10 000 par pas de 1. Pour les gros volumes, le client l'écrit dans « Volume ou quantité », en texte. Vous pouvez aussi utiliser une Liste par tranches : moins de 1 000, de 1 000 à 10 000, plus de 10 000.",
  },
  {
    q: "Peut-on calculer un prix à partir du nombre de composants et de la quantité ?",
    a: "Non. Les règles Si/Alors choisissent des cartes et leurs fourchettes de prix, elles ne font pas de calcul entre les réponses. Faites une carte par prestation et par tranche de quantité, avec une fourchette et ce qui la fait varier.",
  },
  {
    q: "Le relecteur du client peut-il valider le devis ?",
    a: "Il peut valider le dossier ou demander des modifications depuis son lien, avec une contrainte budgétaire et un commentaire. Ce n'est pas une signature du devis : QuoteBuilder n'a pas de signature électronique, et votre devis se signe hors du logiciel.",
  },
  {
    q: "Peut-on suivre l'achat des composants et les livraisons dans QuoteBuilder ?",
    a: "Non. Les statuts s'arrêtent à Gagné, Perdu et En attente. Il n'y a pas de statut d'approvisionnement, de premier lot ou de livraison, ni de rappel daté. Ces étapes se suivent dans votre logiciel de production.",
  },
  {
    q: "QuoteBuilder gère-t-il l'acompte et les coordonnées bancaires ?",
    a: "Non. QuoteBuilder ne fait ni facture, ni appel d'acompte, ni paiement, et n'a pas de champ pour vos coordonnées bancaires. Le montant de l'acompte et la mention sur vos coordonnées bancaires vont dans votre devis. Le [vérificateur changement de RIB](https://www.quotebuilder.co/outils/verificateur-changement-rib-fraude-virement) propose une clause.",
  },
];

export default function FunnelDevisSousTraitanceElectroniqueCablagePage() {
  const body = loadPostBody("funnel-devis-sous-traitance-electronique-cablage");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: TITLE,
    url: `${SITE_URL}/secteurs/funnel-devis-sous-traitance-electronique-cablage`,
    description: DESCRIPTION,
    about: "Sous-traitance électronique et câblage",
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="px-6 pb-6 pt-12 sm:pt-16">
        <div className="mx-auto max-w-3xl">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-mk-accent">{"Secteur · Sous-traitance électronique et câblage"}</p>
          <h1 className="mt-3 text-[1.85rem] font-semibold tracking-tight sm:text-4xl sm:leading-tight">{TITLE}</h1>
          <p className="mt-4 text-[16px] leading-7 text-mk-muted sm:text-lg">{DESCRIPTION}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/signup" className="rounded-full bg-mk-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-mk-accent-hover">Créer ce funnel</Link>
            <Link href="/secteurs" className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-mk-ink ring-1 ring-mk-border">Tous les secteurs</Link>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-6">
        <Markdown source={body} />
      </section>
      <section className="border-y border-mk-border bg-mk-band px-6 py-12">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">La chaîne, sur ce métier</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              { href: "/blog/faux-rib-virement-detourne-facture-payee-devis-b2b", t: "Article", d: "Le point de droit qui précède le devis." },
              { href: "/outils/verificateur-changement-rib-fraude-virement", t: "Outil", d: "Le calcul ou le contrôle, dans le navigateur." },
              { href: "/secteurs/funnel-devis-usinage-sous-traitance-pieces", t: "Secteur voisin", d: "Un autre funnel du même geste commercial." },
              { href: "/fonctionnalites/espace-prospect", t: "Espace prospect", d: "Le dossier, les pièces et les relances, sur un seul lien." },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="rounded-2xl bg-white p-4 ring-1 ring-mk-border hover:shadow-[0_18px_40px_-28px_rgba(60,30,8,0.4)]">
                <p className="font-semibold">{item.t}</p>
                <p className="mt-1 text-sm text-mk-muted">{item.d}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <MarketingFaq items={FAQ} />
      <MarketingCta title="Essayer gratuitement" text={"Posez la prestation, les quantités, les composants, la nomenclature, les tests et l'échéance dans un ordre fixe. QuoteBuilder n'a pas de template électronique : partez de Pièces & sous-traitance. Le plan Free suffit pour voir l'interface, sans carte."} />
    </>
  );
}
