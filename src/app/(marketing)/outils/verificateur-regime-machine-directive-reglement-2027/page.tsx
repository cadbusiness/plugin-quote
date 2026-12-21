import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurRegimeMachineDirectiveReglement2027Calculator } from "@/components/marketing/verificateur-regime-machine-directive-reglement-2027-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-regime-machine-directive-reglement-2027";
const H1 =
  "Vérificateur du régime applicable à une machine vendue : directive 2006/42/CE ou règlement (UE) 2023/1230, date de première livraison et documents à fournir";
const TITLE = H1;
const DESCRIPTION =
  "Le règlement (UE) 2023/1230 sur les machines s'applique à partir du 20 janvier 2027 et la directive 2006/42/CE est abrogée. Saisissez la date de première livraison, votre rôle, la catégorie de la machine et, si le client reporte, la date d'origine : l'outil dit quel texte s'applique, si le report franchit le 20 janvier 2027, le surcoût de dossier, les documents à remettre et la clause à écrire dans le devis.";
const LEAD =
  "Le règlement (UE) 2023/1230 sur les machines s'applique à partir du 20 janvier 2027 et la directive 2006/42/CE est abrogée à la même date. La date qui compte est celle de la mise sur le marché, c'est-à-dire la première livraison. Saisissez ce que vous vendez, la date de livraison prévue et, si le client la déplace, la date d'origine : l'outil dit quel texte s'applique, si le report franchit le 20 janvier 2027, ce que cela coûte, quels documents remettre et quelle clause écrire.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurRegimeMachineDirectiveReglement2027Page() {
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
        <VerificateurRegimeMachineDirectiveReglement2027Calculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos saisies, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel. Date d'application : 20 janvier 2027, après le rectificatif du 4 juillet 2023 (JO L 169, p. 35). Lecture des définitions de la mise sur le marché (article 3) et de l'article 52 : le guide de la Commission n'a pas été lu."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Pour aller plus loin :{" "}
          <Link
            href="/blog/machine-vendue-entreprise-marquage-ce-declaration-conformite-notice-reglement-machines-2027-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            machine vendue à une entreprise, marquage CE et règlement machines
          </Link>
          {" · "}
          <Link
            href="/blog/garantie-vices-caches-sav-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            garantie et SAV
          </Link>
          {" · "}
          <Link
            href="/outils/calculateur-penalites-retard-livraison"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            pénalités de retard de livraison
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
