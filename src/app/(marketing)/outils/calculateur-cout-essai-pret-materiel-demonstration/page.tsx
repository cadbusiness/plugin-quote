import type { Metadata } from "next";
import Link from "next/link";
import { CalculateurCoutEssaiPretMaterielDemonstrationCalculator } from "@/components/marketing/calculateur-cout-essai-pret-materiel-demonstration-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/calculateur-cout-essai-pret-materiel-demonstration";
const H1 =
  "Calculateur du coût d'un essai de matériel avant commande : prêt, location d'essai ou vente à l'essai, coût par commande gagnée et points à écrire";
const TITLE = H1;
const DESCRIPTION =
  "Un client veut essayer votre machine avant de commander. Saisissez le prix, la marge, la valeur de la machine de démonstration, le transport, les heures, l'usure, le loyer d'essai et votre taux de transformation : l'outil chiffre le coût de l'essai par commande gagnée, gratuit ou avec participation, contrôle les dates, le régime choisi, la casse et l'assurance, et propose une clause pour le devis.";
const LEAD =
  "Prêter une machine pour un essai coûte de l'argent : transport, mise en service, usure, temps passé. Et tous les essais ne finissent pas en commande. Saisissez vos chiffres, le régime de l'essai (location d'essai, prêt gratuit ou vente à l'essai) et les dates : l'outil chiffre ce que coûte un essai par commande gagnée, avec ou sans participation du client, et signale les points à écrire avant de livrer la machine.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function CalculateurCoutEssaiPretMaterielDemonstrationPage() {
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
        <CalculateurCoutEssaiPretMaterielDemonstrationCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos saisies, pas un conseil juridique ni un devis d'assurance. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel. Le taux de transformation, l'usure et le loyer sont à remplacer par vos propres chiffres."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Pour aller plus loin :{" "}
          <Link
            href="/blog/pret-materiel-essai-demonstration-vente-a-l-essai-pret-a-usage-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            {"prêter une machine à l'essai avant la commande"}
          </Link>
          {" · "}
          <Link
            href="/blog/bon-a-tirer-bat-validation-avant-production-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            bon à tirer et validation avant production
          </Link>
          {" · "}
          <Link
            href="/blog/stock-consignation-depot-chez-client-propriete-inventaire-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            stock en consignation chez le client
          </Link>
          {" · "}
          <Link
            href="/secteurs/funnel-devis-location-materiel-btp"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            funnel de devis pour la location de matériel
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
