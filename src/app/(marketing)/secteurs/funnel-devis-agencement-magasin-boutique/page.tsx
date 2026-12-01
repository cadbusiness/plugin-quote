import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFaq } from "@/components/marketing/marketing-faq";
import { MarketingCta } from "@/components/marketing/marketing-shell";
import { Markdown } from "@/lib/marketing/markdown";
import { loadPostBody } from "@/lib/marketing/load-post";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const TITLE = "Funnel de devis agencement de magasin et de boutique : type de commerce, surface, état du local, éléments à fabriquer, contraintes de froid et de caisse, ouverture visée, une demande chiffrable avant la visite du local";
const DESCRIPTION = "Landing SEO menuisiers agenceurs, ateliers de mobilier de commerce et fabricants de comptoirs et de linéaires qui travaillent pour des commerçants, des franchisés, des restaurateurs et des architectes d'intérieur : les questions à poser avant de chiffrer l'agencement d'un magasin ou d'une boutique (type de commerce, surface, état du local, éléments à fabriquer, froid et caisse, accès, ouverture visée, ancienneté de la société), montage à partir du template Menuisier (wood) et de son choix « Agencement », effet réel du score, plan et photos par la zone « Plan (PDF ou image) », règles Si/Alors pour les cartes de suggestion, repère réglementaire sur l'autorisation de travaux en ERP (article L122-3 du code de la construction et de l'habitation) et lien avec la garantie de paiement d'un client sans historique. Sans template inventé ni fonction inventée.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/secteurs/funnel-devis-agencement-magasin-boutique",
});

export const FAQ = [
  {
    q: "QuoteBuilder a-t-il un template agencement de magasin ?",
    a: "Non. Le plus proche est le template Menuisier (identifiant wood), qui propose un choix « Agencement ». Le template Aménagement industriel existe aussi, mais il est pensé pour l'industrie et les bureaux. Partez de Menuisier, renommez les libellés et ajoutez vos questions.",
  },
  {
    q: "Pourquoi toutes mes demandes d'agencement sortent-elles Cold ?",
    a: "Parce que la formule du score ne lit que quelques clés (surface, charge, rotation de stock, type de projet, contraintes et longueur du besoin rédigé), et que le template Menuisier n'en contient aucune. Les questions que vous ajoutez reçoivent des clés générées que la formule ne lit pas. Toutes les demandes ont 30 points, donc Cold. Triez avec les réponses.",
  },
  {
    q: "Le client peut-il m'envoyer le plan de l'architecte d'intérieur ?",
    a: "Oui, dans la zone « Plan (PDF ou image) » de l'étape Personnalisation : PDF, JPEG, PNG ou WebP, 10 Mo au plus par fichier, un fichier par sélection. Après l'envoi, il peut ajouter un fichier depuis son espace prospect, rubrique « Compléter la demande ». Les photos HEIC ne passent pas.",
  },
  {
    q: "Le funnel peut-il calculer un prix à partir de la surface ?",
    a: "Non. Le funnel ne fait aucun calcul entre les réponses. Les règles Si/Alors choisissent une carte avec une fourchette que vous avez saisie. Vous pouvez afficher « à partir de » une fourchette pour un type de commerce, pas multiplier une surface par un prix au mètre carré.",
  },
  {
    q: "Puis-je poser les questions de froid seulement aux commerces alimentaires ?",
    a: "Non. Il n'y a pas de branchement conditionnel : une question ajoutée s'affiche pour tout le monde. Rendez-la facultative et ajoutez le choix « Aucune » ou « Sans objet ». Une règle Si/Alors peut en revanche afficher une carte dédiée aux commerces alimentaires.",
  },
  {
    q: "Le client peut-il choisir sa date d'ouverture dans un calendrier ?",
    a: "Non. QuoteBuilder n'a pas de type de question date. Utilisez une liste de périodes : « Moins de six semaines », « Six semaines à trois mois », « Plus de trois mois », « Pas de date ». La date exacte se fixe au premier contact.",
  },
  {
    q: "QuoteBuilder vérifie-t-il la solvabilité d'un nouveau client ?",
    a: "Non. Il n'interroge aucun registre et n'a pas de champ pour une garantie. Vous pouvez poser la question de l'ancienneté de la société, qui est une réponse déclarative, et noter dans une note interne ce que vous obtenez (acte de caution reçu, plafond). L'acte lui-même reste dans vos outils, puisque l'équipe ne peut pas joindre de fichier au dossier.",
  },
  {
    q: "Qui doit obtenir l'autorisation de travaux d'un magasin ?",
    a: "Le texte de l'article L122-3 du code de la construction et de l'habitation vise les travaux qui créent, aménagent ou modifient un établissement recevant du public, et l'autorisation est délivrée par l'autorité administrative. La démarche relève du maître d'ouvrage, c'est-à-dire du commerçant, avec son architecte ou son bureau de contrôle. L'agenceur ne l'obtient pas à sa place. Il peut seulement demander où elle en est avant de lancer la fabrication.",
  },
  {
    q: "Le funnel peut-il me prévenir quand une société est en cours de création ?",
    a: "Non. La réponse apparaît dans le dossier, mais le logiciel n'envoie pas d'alerte pour une réponse donnée. Une règle Si/Alors peut afficher une carte au prospect, pas notifier votre équipe. Décidez en interne qui lit cette réponse avant l'envoi du devis.",
  },
  {
    q: "Free suffit-il pour tester ?",
    a: "Oui, le plan Free permet de créer le funnel et de voir l'interface, sans carte bancaire. Les plans payants sont détaillés sur la page tarifs.",
  },
];

export default function FunnelDevisAgencementMagasinBoutiquePage() {
  const body = loadPostBody("funnel-devis-agencement-magasin-boutique");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: TITLE,
    url: `${SITE_URL}/secteurs/funnel-devis-agencement-magasin-boutique`,
    description: DESCRIPTION,
    about: "Agencement de magasin et de boutique",
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="px-6 pb-6 pt-12 sm:pt-16">
        <div className="mx-auto max-w-3xl">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-mk-accent">{"Secteur · Agencement de magasin et de boutique"}</p>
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
              { href: "/blog/garantie-paiement-nouveau-client-cautionnement-garantie-autonome-devis-b2b", t: "Article", d: "Le point de droit qui précède le devis." },
              { href: "/outils/verificateur-garantie-paiement-nouveau-client", t: "Outil", d: "Le calcul ou le contrôle, dans le navigateur." },
              { href: "/secteurs/funnel-devis-agencement-bureau", t: "Secteur voisin", d: "Un autre funnel du même geste commercial." },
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
      <MarketingCta title="Essayer gratuitement" text={"Posez type de commerce, surface, état du local, éléments à fabriquer et ouverture visée dans un ordre fixe. QuoteBuilder n'a pas de template agencement de magasin : partez de Menuisier. Le plan Free suffit pour voir l'interface, sans carte."} />
    </>
  );
}
