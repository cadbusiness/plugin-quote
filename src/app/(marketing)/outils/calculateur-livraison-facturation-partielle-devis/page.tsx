import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurLivraisonFacturationPartielleDevisCalculator } from "@/components/marketing/calculateur-livraison-facturation-partielle-devis-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-livraison-facturation-partielle-devis";
const H1 =
  "Calculateur de livraison et facturation partielles d'un devis B2B : chiffrer l'échéancier, la trésorerie bloquée et générer la clause";
const TITLE = H1;
const DESCRIPTION =
  "Un lot de votre commande part plus tard : calculez l'échéancier de facturation partielle avec imputation d'acompte, la trésorerie bloquée si le client refuse la facturation partielle (article 1342-4 du code civil) et le surcoût de transport, puis copiez la clause prête à adapter.";
const LEAD =
  "Quand une commande B2B part en plusieurs livraisons, le silence du devis peut bloquer votre trésorerie jusqu'au dernier colis. Saisissez vos lots, votre taux d'acompte et votre délai de paiement : l'outil calcule chaque facture partielle, le montant exposé si le client refuse la facturation au fil des livraisons et le surcoût de transport, puis prépare une clause et un message au client.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurLivraisonFacturationPartielleDevisPage() {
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
        <CalculateurLivraisonFacturationPartielleDevisCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"QuoteBuilder sert à recevoir et qualifier des demandes de devis B2B. Ajoutez à votre funnel des questions sur l'échelonnement souhaité, la date impérative du premier lot et les contraintes de quai pour cadrer vos lots avant de chiffrer."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos saisies, pas un conseil juridique ni comptable. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Pour aller plus loin :{" "}
          <Link
            href="/blog/livraison-partielle-facturation-partielle-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            livraison partielle et facturation partielle dans un devis B2B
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
            href="/blog/delai-livraison-penalites-retard-execution-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            délais de livraison et pénalités de retard
          </Link>
          {" · "}
          <Link
            href="/blog/exception-inexecution-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"exception d'inexécution"}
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
