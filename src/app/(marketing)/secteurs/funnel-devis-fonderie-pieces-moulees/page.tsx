import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFaq } from "@/components/marketing/marketing-faq";
import { MarketingCta } from "@/components/marketing/marketing-shell";
import { Markdown } from "@/lib/marketing/markdown";
import { loadPostBody } from "@/lib/marketing/load-post";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const TITLE = "Funnel de devis fonderie et pièces moulées : procédé, alliage, poids, quantité, plan, modèle, usinage, une demande chiffrable avant le premier appel";
const DESCRIPTION = "Landing SEO fonderies d'aluminium, de fonte, de bronze et de zamak, en sable, en coquille, sous pression ou à la cire perdue : les questions à poser avant de chiffrer (procédé, alliage, poids unitaire, encombrement, quantité par lot et par an, plan, modèle ou outillage existant, droits sur la forme, usinage, traitement, contrôles, échéance), montage à partir du template Pièces & sous-traitance (industry_parts), effet réel du score, plan par la zone « Plan (PDF ou image) », règles Si/Alors pour les cartes de suggestion, repères ISO 8062-3 et NF EN 1706, et lien avec la question des plans fournis par le client. Sans template inventé ni fonction inventée.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/secteurs/funnel-devis-fonderie-pieces-moulees",
});

export const FAQ = [
  {
    q: "QuoteBuilder a-t-il un template fonderie ?",
    a: "Non. Partez du template « Pièces & sous-traitance », dans la famille Industrie & fabrication, nommé par défaut « Funnel pièces ». Renommez ses choix, remplacez « Plastique » par vos alliages, et ajoutez vos questions sur le procédé, le poids, la quantité annuelle, le modèle et l'origine de la forme.",
  },
  {
    q: "Peut-on poser la question de la radiographie seulement pour la cire perdue ?",
    a: "Non. Le funnel n'a pas de branchement conditionnel : toutes les questions s'affichent dans le même ordre pour tous les visiteurs. Posez une question « Contrôles demandés » en Choix multiple, avec « Aucun en particulier » pour ceux qu'elle ne concerne pas.",
  },
  {
    q: "Le client peut-il envoyer un fichier STEP ?",
    a: "Non. La zone « Plan (PDF ou image) » de l'étape Personnalisation accepte le PDF, le JPEG, le PNG et le WebP, jusqu'à 10 Mo par fichier. Le bureau d'études doit exporter un PDF avec des vues cotées. Le fichier 3D se demande ensuite par e-mail.",
  },
  {
    q: "Pourquoi toutes mes demandes sortent-elles Cold ?",
    a: "Parce que la formule du score ne lit aucune des clés du template Pièces & sous-traitance. Elle part de 30 points et ne lit que la surface, la charge, la rotation, trois types de projet, les contraintes et le texte du besoin, sous des clés précises. Les questions ajoutées reçoivent des clés générées. Toutes vos demandes restent donc à 30, Cold.",
  },
  {
    q: "Peut-on demander le poids en kilogrammes avec des décimales ?",
    a: "Non. Une question Mesure va de 0 à 10 000 par pas de 1 : elle ne distingue pas 0,3 kg de 0,8 kg. Utilisez une Liste par tranches de poids, et demandez le poids exact au téléphone ou dans le texte libre.",
  },
  {
    q: "Peut-on calculer un prix à partir du poids et de la quantité ?",
    a: "Non. Les règles Si/Alors choisissent des cartes et leurs fourchettes de prix, elles ne font pas de calcul entre les réponses. Faites une carte par procédé et par tranche de quantité, avec une fourchette et ce qui la fait varier.",
  },
  {
    q: "Le funnel peut-il dire si une pièce est protégée par un brevet ou un modèle ?",
    a: "Non. Il peut demander l'origine de la forme et ce que le client sait des droits. La vérification se fait dans les bases de l'INPI et d'Espacenet, et la garantie s'écrit dans le devis. Le [vérificateur fabrication sur plan client](https://www.quotebuilder.co/outils/verificateur-fabrication-plan-client-contrefacon) contrôle dix points et prépare la clause.",
  },
  {
    q: "Le relecteur du client peut-il valider le devis ?",
    a: "Il peut valider le dossier ou demander des modifications depuis son lien, avec une contrainte budgétaire et un commentaire. Ce n'est pas une signature du devis : QuoteBuilder n'a pas de signature électronique, et votre devis se signe hors du logiciel.",
  },
  {
    q: "Peut-on suivre le moule, les échantillons et les livraisons dans QuoteBuilder ?",
    a: "Non. Les statuts s'arrêtent à Gagné, Perdu et En attente. Il n'y a pas de statut de fabrication, de validation d'échantillons ou de livraison, ni de rappel daté. Ces étapes se suivent dans votre logiciel de production.",
  },
  {
    q: "Combien de questions poser ?",
    a: "Entre huit et douze pour une fonderie. En dessous, vous rappelez toujours ; au-dessus, le client abandonne. Gardez le procédé, l'alliage, le poids, la quantité annuelle, le plan, le modèle, l'origine de la forme et l'échéance.",
  },
];

export default function FunnelDevisFonderiePiecesMouleesPage() {
  const body = loadPostBody("funnel-devis-fonderie-pieces-moulees");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: TITLE,
    url: `${SITE_URL}/secteurs/funnel-devis-fonderie-pieces-moulees`,
    description: DESCRIPTION,
    about: "Fonderie et pièces moulées",
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="px-6 pb-6 pt-12 sm:pt-16">
        <div className="mx-auto max-w-3xl">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-mk-accent">{"Secteur · Fonderie et pièces moulées"}</p>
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
              { href: "/blog/fabrication-plan-client-contrefacon-garantie-devis-b2b", t: "Article", d: "Le point de droit qui précède le devis." },
              { href: "/outils/verificateur-fabrication-plan-client-contrefacon", t: "Outil", d: "Le calcul ou le contrôle, dans le navigateur." },
              { href: "/secteurs/funnel-devis-injection-plastique-moules", t: "Secteur voisin", d: "Un autre funnel du même geste commercial." },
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
      <MarketingCta title="Essayer gratuitement" text={"Posez procédé, alliage, poids, quantité, plan, modèle et origine de la forme dans un ordre fixe. QuoteBuilder n'a pas de template fonderie : partez de Pièces & sous-traitance. Le plan Free suffit pour voir l'interface, sans carte."} />
    </>
  );
}
