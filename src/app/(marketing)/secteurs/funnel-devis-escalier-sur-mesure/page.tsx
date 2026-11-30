import type { Metadata } from "next";
import Link from "next/link";
import { MarketingFaq } from "@/components/marketing/marketing-faq";
import { MarketingCta } from "@/components/marketing/marketing-shell";
import { Markdown } from "@/lib/marketing/markdown";
import { loadPostBody } from "@/lib/marketing/load-post";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const TITLE = "Funnel de devis escalier sur mesure : hauteur à monter, trémie, forme, matériau, garde-corps et usage du bâtiment, une demande chiffrable avant la prise de cotes";
const DESCRIPTION = "Landing SEO menuisiers escaliéteurs, métalliers et fabricants d'escaliers qui travaillent pour des entreprises, commerces, bureaux, ERP, architectes et promoteurs : les questions à poser avant de chiffrer un escalier sur mesure (hauteur sol fini à sol fini, trémie, forme, matériau, garde-corps, usage du bâtiment, pose et dépose, accès), montage à partir du template Menuisier (wood), effet réel du score, plan et photos par la zone « Plan (PDF ou image) », règles Si/Alors pour les cartes de suggestion, repères réglementaires (arrêté du 20 avril 2017, NF P01-012 révisée en 2024). Sans template inventé ni fonction inventée.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/secteurs/funnel-devis-escalier-sur-mesure",
});

export const FAQ = [
  {
    q: "QuoteBuilder a-t-il un template escalier ?",
    a: "Non. Partez du template Menuisier (identifiant `wood`), qui contient déjà un choix « Escalier / garde-corps » dans sa première question. Renommez les questions et les choix pour les adapter à votre métier, et ajoutez les questions de cotes et d'usage.",
  },
  {
    q: "Pourquoi toutes mes demandes d'escalier sortent-elles Cold ?",
    a: "Le score est une formule fixe qui lit seulement les clés `surface`, `load`, `access`, `project_type`, `constraints` et `need`. Le template Menuisier n'en a aucune, et les questions ajoutées reçoivent des clés générées que la formule ignore. Toutes les demandes ont donc 30 points, Cold. Triez avec vos propres critères : usage, nombre d'escaliers, prestation, échéance.",
  },
  {
    q: "Le client peut-il m'envoyer le plan de l'architecte ?",
    a: "Oui, dans la zone « Plan (PDF ou image) » de l'étape Personnalisation : PDF, JPEG, PNG ou WebP, 10 Mo au plus, un fichier par sélection. Après l'envoi, il peut ajouter un fichier depuis son espace prospect, rubrique « Compléter la demande ».",
  },
  {
    q: "Le funnel peut-il calculer le nombre de marches ?",
    a: "Non. Le funnel ne fait aucun calcul entre les réponses. Il récupère la hauteur à monter et la trémie ; le calcul des marches, du giron et de l'encombrement se fait à l'atelier.",
  },
  {
    q: "Puis-je poser les questions ERP seulement si le bâtiment est un ERP ?",
    a: "Non, il n'y a pas de branchement conditionnel : toutes les questions s'affichent pour tout le monde, dans un ordre fixe. Gardez les questions spécifiques en facultatif, ou rédigez-les pour qu'elles aient un sens pour tous (« Le bâtiment est-il neuf ou existant ? »).",
  },
  {
    q: "Le client peut-il choisir une date de pose ?",
    a: "Il n'y a pas de type de question date. Utilisez une Liste de périodes : « Moins d'un mois », « Un à trois mois », « Plus de trois mois », « Pas de date ». La date précise se cale au téléphone.",
  },
  {
    q: "Les règles Si/Alors peuvent-elles afficher un prix selon la forme et le matériau ?",
    a: "Oui, une règle peut combiner plusieurs conditions, toutes vraies, par exemple une forme et un matériau, et afficher une carte avec son titre, son texte, son image, sa fourchette de prix et ses produits. Au plus trois cartes s'affichent. Les règles ne modifient pas les questions.",
  },
  {
    q: "Quelles règles s'appliquent à un escalier dans un commerce ouvert au public ?",
    a: "En construction neuve, l'article 7-1 de l'arrêté du 20 avril 2017 fixe notamment des marches de 16 cm au plus, un giron de 28 cm au moins, 1,20 m entre mains courantes et une main courante de chaque côté. Pour un ERP existant, c'est l'arrêté du 8 décembre 2014. La sécurité incendie peut ajouter des exigences. Vérifiez avec l'architecte ou le bureau de contrôle.",
  },
  {
    q: "La norme NF P01-012 de 2024 change-t-elle quelque chose pour mes garde-corps ?",
    a: "Elle garde une hauteur de référence de 1 m et des vides de 11 cm au plus, mais prend en compte les points d'appui jusqu'à 0,60 m de haut, contre 0,45 m avant. Elle vise les projets déposés à partir du 1er juin 2025, et les travaux sans autorisation à partir du 1er janvier 2026. Une lisse basse peut obliger à rehausser le garde-corps.",
  },
  {
    q: "Free suffit-il pour tester ?",
    a: "Oui, le plan Free permet de créer le funnel et de voir l'interface, sans carte bancaire. Les plans payants sont détaillés sur la page tarifs.",
  },
];

export default function FunnelDevisEscalierSurMesurePage() {
  const body = loadPostBody("funnel-devis-escalier-sur-mesure");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: TITLE,
    url: `${SITE_URL}/secteurs/funnel-devis-escalier-sur-mesure`,
    description: DESCRIPTION,
    about: "Escalier sur mesure",
    isPartOf: { "@id": `${SITE_URL}/#website` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="px-6 pb-6 pt-12 sm:pt-16">
        <div className="mx-auto max-w-3xl">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-mk-accent">{"Secteur · Escalier sur mesure"}</p>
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
              { href: "/blog/obligation-moyens-resultat-devis-b2b", t: "Article", d: "Le point de droit qui précède le devis." },
              { href: "/outils/verificateur-obligation-moyens-resultat", t: "Outil", d: "Le calcul ou le contrôle, dans le navigateur." },
              { href: "/secteurs/funnel-devis-menuiserie-sur-mesure", t: "Secteur voisin", d: "Un autre funnel du même geste commercial." },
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
      <MarketingCta title="Essayer gratuitement" text={"Posez usage du bâtiment, hauteur à monter, trémie, forme, matériau et garde-corps dans un ordre fixe. QuoteBuilder n'a pas de template escalier : partez de Menuisier. Le plan Free suffit pour voir l'interface, sans carte."} />
    </>
  );
}
