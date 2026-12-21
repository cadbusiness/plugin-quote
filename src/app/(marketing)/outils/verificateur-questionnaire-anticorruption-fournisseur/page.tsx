import type { Metadata } from "next";
import Link from "next/link";
import { VerificateurQuestionnaireAnticorruptionFournisseurChecker } from "@/components/marketing/verificateur-questionnaire-anticorruption-fournisseur-checker";
import { SITE_URL, pageMetadata } from "@/lib/marketing/site";

const PATH = "/outils/verificateur-questionnaire-anticorruption-fournisseur";
const H1 = "Vérificateur de questionnaire anticorruption fournisseur (loi Sapin II)";
const TITLE = "Vérificateur de questionnaire anticorruption fournisseur (loi Sapin II) : préparer la réponse au grand compte";
const DESCRIPTION =
  "Un grand client vous envoie son questionnaire anticorruption, son code de conduite fournisseur et une clause d'audit avant de valider votre devis. Indiquez votre situation : l'outil dit si le client dépasse les seuils de l'article 17 de la loi Sapin II, contrôle quinze points, chiffre le temps à prévoir et sa part dans le contrat, puis prépare la clause du devis, le courriel au service achats et un récapitulatif.";
const LEAD =
  "Le service achats d'un grand compte vous demande de remplir son questionnaire d'évaluation, de signer son code de conduite fournisseur et d'accepter une clause anticorruption avant de commander. Vérifiez ce qui est prêt, ce qui manque, ce qui se négocie dans la clause, et chiffrez le temps que ce référencement va vous prendre.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

export default function VerificateurQuestionnaireAnticorruptionFournisseurPage() {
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
        <VerificateurQuestionnaireAnticorruptionFournisseurChecker />
      </section>
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <p className="text-[16px] leading-7 text-mk-muted">
          {"Résultat indicatif, fondé sur vos réponses, pas un conseil juridique. Valeurs par défaut : hypothèses d'exemple, pas un dossier réel."}
        </p>
        <p className="mt-4 text-[16px] leading-7 text-mk-muted">
          Ensuite :{" "}
          <Link href="/blog/questionnaire-anticorruption-sapin-2-evaluation-fournisseur-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            questionnaire anticorruption et loi Sapin II
          </Link>
          {" · "}
          <Link href="/blog/agent-commercial-apporteur-affaires-commission-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            {"agent commercial et apporteur d'affaires"}
          </Link>
          {" · "}
          <Link href="/blog/obligation-vigilance-attestation-urssaf-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            obligation de vigilance
          </Link>
          {" · "}
          <Link href="/blog/clause-resolutoire-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            clause résolutoire
          </Link>
          {" · "}
          <Link href="/blog/cgv-conditions-achat-client-devis-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            {"CGV et conditions d'achat du client"}
          </Link>
          {" · "}
          <Link href="/outils/verificateur-changement-rib-fraude-virement" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            vérificateur changement de RIB
          </Link>
          {" · "}
          <Link href="/blog/notes-internes-dossier-devis-equipe-b2b" className="font-medium text-mk-accent underline-offset-2 hover:underline">
            notes internes du dossier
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
