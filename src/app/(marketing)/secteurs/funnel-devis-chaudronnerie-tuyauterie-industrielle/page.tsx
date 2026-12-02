import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFaq } from "@/components/marketing/marketing-faq";
import { MarketingCta } from "@/components/marketing/marketing-shell";
import { Markdown } from "@/lib/marketing/markdown";
import { loadPostBody } from "@/lib/marketing/load-post";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const TITLE = "Funnel de devis chaudronnerie et tuyauterie industrielle : type d'ouvrage, matière, volume, pression, fluide, plan, pose, une demande chiffrable avant le premier appel";
const DESCRIPTION = "Landing SEO chaudronniers, tuyauteurs industriels et ateliers de chaudronnerie inox qui fabriquent cuves, réservoirs, trémies, capotages et réseaux de tuyauterie pour l'agroalimentaire, la chimie, l'industrie et la maintenance : les questions à poser avant de chiffrer (type d'ouvrage, matière et nuance, dimensions et volume, pression et température de service, fluide, finition, plan, lieu de pose et accès, échéance, mode de paiement attendu), montage à partir du template Pièces & sous-traitance (industry_parts), effet réel du score, plan et photos par la zone « Plan (PDF ou image) », règles Si/Alors pour les cartes de suggestion, repère réglementaire sur les équipements sous pression (directive 2014/68/UE) et lien avec le paiement par LCR ou lettre de change. Sans template inventé ni fonction inventée.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/secteurs/funnel-devis-chaudronnerie-tuyauterie-industrielle",
});

export const FAQ = [
  {
    q: "QuoteBuilder a-t-il un template chaudronnerie ou tuyauterie ?",
    a: "Non. Partez du template « Pièces & sous-traitance », dans la famille Industrie & fabrication, nommé par défaut « Funnel pièces ». Renommez ses choix, retirez « Plastique » des matières, et ajoutez vos questions sur l'ouvrage, la pression, le fluide et la pose.",
  },
  {
    q: "Peut-on poser la question de la pression seulement pour les cuves ?",
    a: "Non. Le funnel n'a pas de branchement conditionnel : toutes les questions s'affichent dans le même ordre pour tous les visiteurs. Prévoyez une réponse « Pression atmosphérique » ou « Je ne sais pas » pour ceux que la question ne concerne pas.",
  },
  {
    q: "Le client peut-il envoyer un plan en DXF ou en STEP ?",
    a: "Non. La zone « Plan (PDF ou image) » de l'étape Personnalisation accepte le PDF, le JPEG, le PNG et le WebP, jusqu'à 10 Mo par fichier. Le bureau d'études doit exporter un PDF. Après l'envoi, le contact principal peut ajouter un fichier depuis « Compléter la demande » sur son espace prospect.",
  },
  {
    q: "Pourquoi toutes mes demandes sortent-elles Cold ?",
    a: "Parce que la formule du score ne lit aucune des clés du template Pièces & sous-traitance. Elle part de 30 points et ne lit que la surface, la charge, la rotation, trois types de projet, les contraintes et le texte du besoin, sous des clés précises. Les questions ajoutées reçoivent des clés générées. Toutes vos demandes restent donc à 30, Cold.",
  },
  {
    q: "Le funnel peut-il dire si un ouvrage relève de la directive équipements sous pression ?",
    a: "Non. Il peut faire remonter la pression, le fluide et le type d'ouvrage, et afficher une carte qui prévient d'une étude préalable. Le classement se fait par votre bureau d'études, avec les seuils de l'article 4 de la directive 2014/68/UE et les données exactes.",
  },
  {
    q: "Peut-on calculer un prix à partir du volume de la cuve ?",
    a: "Non. Les règles Si/Alors choisissent des cartes et leurs fourchettes de prix, elles ne font pas de calcul. Vous pouvez faire une carte par tranche de volume, par exemple « Est au plus 2 » et « Est au moins 3 » sur la question Volume, avec une fourchette pour chacune.",
  },
  {
    q: "Le relecteur du client peut-il valider le devis ?",
    a: "Il peut valider le dossier ou demander des modifications depuis son lien, avec une contrainte budgétaire et un commentaire. Ce n'est pas une signature du devis : QuoteBuilder n'a pas de signature électronique, et votre devis se signe hors du logiciel.",
  },
  {
    q: "Peut-on suivre la fabrication, la pose et le paiement dans QuoteBuilder ?",
    a: "Non. Les statuts s'arrêtent à Gagné, Perdu et En attente. Il n'y a pas de statut de fabrication ou de paiement, pas d'échéancier, pas de relance datée. Ces étapes se suivent dans votre logiciel de gestion.",
  },
  {
    q: "Faut-il demander le mode de paiement dans le funnel ?",
    a: "C'est utile. Un client qui paie par LCR à 45 jours fin de mois vous fait attendre plus longtemps qu'un virement à 30 jours. Le savoir avant le devis vous permet de chiffrer la trésorerie et d'écrire la bonne clause. Le [vérificateur LCR](https://www.quotebuilder.co/outils/verificateur-lcr-lettre-de-change) contrôle l'échéance et les mentions.",
  },
  {
    q: "Combien de questions poser ?",
    a: "Entre huit et douze pour un atelier de chaudronnerie. En dessous, vous rappelez toujours ; au-dessus, le client abandonne. Gardez le type d'ouvrage, la matière, le volume ou les dimensions, la pression, le fluide, le plan, la pose et l'échéance.",
  },
];

export default function FunnelDevisChaudronnerieTuyauterieIndustriellePage() {
  const body = loadPostBody("funnel-devis-chaudronnerie-tuyauterie-industrielle");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: TITLE,
    url: `${SITE_URL}/secteurs/funnel-devis-chaudronnerie-tuyauterie-industrielle`,
    description: DESCRIPTION,
    about: "Chaudronnerie et tuyauterie industrielle",
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="px-6 pb-6 pt-12 sm:pt-16">
        <div className="mx-auto max-w-3xl">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-mk-accent">{"Secteur · Chaudronnerie et tuyauterie industrielle"}</p>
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
              { href: "/blog/lcr-lettre-de-change-billet-a-ordre-paiement-devis-b2b", t: "Article", d: "Le point de droit qui précède le devis." },
              { href: "/outils/verificateur-lcr-lettre-de-change", t: "Outil", d: "Le calcul ou le contrôle, dans le navigateur." },
              { href: "/secteurs/funnel-devis-decoupe-laser-tolerie-pliage", t: "Secteur voisin", d: "Un autre funnel du même geste commercial." },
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
      <MarketingCta title="Essayer gratuitement" text={"Posez type d'ouvrage, matière, volume, pression, fluide, plan et pose dans un ordre fixe. QuoteBuilder n'a pas de template chaudronnerie : partez de Pièces & sous-traitance. Le plan Free suffit pour voir l'interface, sans carte."} />
    </>
  );
}
