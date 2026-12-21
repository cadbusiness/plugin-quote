import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurPrestationsInclusesExcluesDevisCalculator } from "@/components/marketing/verificateur-prestations-incluses-exclues-devis-calculator";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-prestations-incluses-exclues-devis";
const H1 =
  "Vérificateur des prestations incluses et exclues d'un devis : repérer les postes flous, chiffrer ce qui est en jeu et préparer la liste des limites de fourniture";
const TITLE = H1;
const DESCRIPTION =
  "Votre devis dit fourniture et pose, sans dire qui décharge, qui raccorde, qui évacue l'ancien matériel. Saisissez jusqu'à dix postes, ce que le client a demandé et ce que le devis en dit : l'outil repère les postes à risque, chiffre le montant exposé et prépare une clause de limites de fourniture et un message au client.";
const LEAD =
  "Un devis qui dit fourniture et pose, sans dire qui décharge, qui raccorde l'électricité ou qui évacue l'ancien matériel, laisse la porte ouverte à une discussion plus tard. Pour chaque poste, indiquez si le client l'avait demandé et ce que le devis en dit. L'outil repère les postes flous, chiffre ce qui est en jeu et prépare une liste des limites de fourniture à ajouter au devis, ainsi qu'un message pour clarifier avec le client.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurPrestationsInclusesExcluesDevisPage() {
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
        <VerificateurPrestationsInclusesExcluesDevisCalculator />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"QuoteBuilder sert à recevoir et qualifier des demandes de devis B2B. Vous pouvez ajouter au funnel des questions sur le site, l'existant à déposer ou les raccordements, pour savoir avant de chiffrer ce que le client attend."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos saisies, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Pour aller plus loin :{" "}
          <Link
            href="/blog/limites-de-fourniture-prestations-incluses-exclues-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            limites de fourniture : prestations incluses et exclues dans un devis B2B
          </Link>
          {" · "}
          <Link
            href="/blog/autofacturation-facture-emise-par-le-client-mandat-mention-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            autofacturation : quand le client émet la facture
          </Link>
          {" · "}
          <Link
            href="/blog/travaux-supplementaires-avenant-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            travaux supplémentaires et avenant
          </Link>
          {" · "}
          <Link
            href="/blog/obligation-moyens-resultat-devis-b2b"
            className="font-medium text-mk-accent underline-offset-2 hover:underline"
          >
            obligation de moyens ou de résultat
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
