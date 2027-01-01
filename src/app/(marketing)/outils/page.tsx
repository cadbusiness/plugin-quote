import type { Metadata } from "next";
import Link from "next/link";
import { MarketingCta } from "@/components/marketing/marketing-shell";
import { outilsHubIntro } from "@/lib/marketing/blog";
import { pageMetadata } from "@/lib/marketing/site";

export const metadata: Metadata = pageMetadata({
  title: "Outils devis B2B",
  description:
    "Calculateur de CA perdu sans relance, générateur de séquence, score de brief, simulateur de conversion, capacité équipe, temps de chiffrage, impact remise, seuil de remise et plancher de marge, ROI logiciel, taux d’acceptation, coût d’un brief incomplet, coût des devis expirés, calculateur d’acompte, gain de temps catalogue, générateur d’URL de préremplissage, estimateur leads formulaire vs funnel WordPress, estimateur coût des devis PDF seuls, checklist mentions devis France, estimateur coût des allers-retours brief sans photos, estimateur coût des e-mails de clarification, estimateur coût des devis envoyés sans validation interne, estimateur coût des relances à l’aveugle, estimateur coût d’attente multi-décideurs, estimateur coût des visites techniques inutiles, estimateur coût du pipeline fantôme, calculateur TVA devis HT/TTC, estimateur coût des demandes orales non capturées, estimateur coût de la double saisie devis, estimateur coût handoff commercial vers technique, estimateur coût du contexte hors dossier devis, estimateur valeur des produits suggérés dans un devis, estimateur requalification chat vs formulaire, estimateur des demandes hors budget et de la fourchette de prix, estimateur des demandes de devis abandonnées en cours de funnel, estimateur des fuites d'un entonnoir de devis, générateur de mention RGPD pour formulaire de devis, vérificateur de signature webhook devis, calculateur de coût par devis et par client Google Ads, estimateur de charge des relances manuelles ou Autopilote, estimateur coût des campagnes email sans segmentation, estimateur du coût des accès mal cadrés dans une équipe devis, vérificateur de fichier CSV catalogue, estimateur du temps passé sur les demandes de suivi des clients, calculateur devis payant et étude préalable, générateur d'email de confirmation de demande de devis, calculateur ROI salon professionnel, calculateur des frais de déplacement par zone, analyseur des motifs de devis perdus, calculateur de révision de prix, calculateur de pénalités de retard de paiement, calculateur de retenue de garantie, calculateur de frais d'annulation, calculateur de pénalités de retard de livraison, calculateur d'escompte pour paiement anticipé, calculateur de coût de garantie et de SAV, calculateur de seuil franco de port, calculateur de préavis et de reconduction tacite, calculateur de coefficient de vente, calculateur de délai de rétractation hors établissement, calculateur de prescription d'une facture impayée, calculateur d'échéance de facturation électronique, calculateur de garantie de paiement (article 1799-1), calculateur de remise sur volume d'un contrat-cadre, vérificateur d'autoliquidation de TVA en sous-traitance BTP, calculateur d'avenant et de travaux supplémentaires, Vérificateur d'attestation d'assurance décennale, comparateur CGV et conditions d'achat du client, Vérificateur d'obligation de vigilance (attestation Urssaf), vérificateur de clause de cession de droits d'auteur, vérificateur de clause de limitation de responsabilité, Vérificateur d'accord de confidentialité (NDA), Vérificateur de clause de non-sollicitation du personnel, vérificateur de clause de règlement des litiges, vérificateur de clause de force majeure et d'imprévision, Vérificateur de clause résolutoire, vérificateur d'exception d'inexécution, Vérificateur de sous-traitance (loi de 1975), vérificateur de compensation de créances, calculateur de préavis de rupture brutale, vérificateur d'erreur de prix dans un devis, vérificateur de cession de créance et d'affacturage, Calculateur de répartition d'un groupement de cotraitants, Vérificateur de réception des travaux et des réserves, Calculateur d'amortissement d'un outillage spécifique, vérificateur de plan de prévention pour entreprise extérieure, vérificateur de bon à tirer (BAT) avant production, Comparateur forfait ou régie, vérificateur TVA client étranger, Calculateur d'intérêts moratoires (marché public), vérificateur du pouvoir du signataire, vérificateur de mention déchets, calculateur de déclaration de créance, vérificateur de prêt de main-d'œuvre, vérificateur de clause d'exclusivité, calculateur agent commercial : préavis, commission, indemnité, calculateur de frais de stockage d'une commande non retirée, vérificateur de marquage CE et de déclaration des performances, calculateur de matière fournie par le client, calculateur de réduction du prix pour exécution imparfaite, vérificateur de devoir de conseil envers un client professionnel, vérificateur de cession de contrat et de changement de client, vérificateur de condition suspensive dans un devis B2B, vérificateur obligation de moyens ou de résultat, vérificateur réclamation pour livraison non conforme, vérificateur garantie de paiement d'un nouveau client, vérificateur stock en consignation chez un client, vérificateur LCR et lettre de change, vérificateur devis en devise étrangère, vérificateur fabrication sur plan client, calculateur d'avoir de reprise et de frais de restockage, vérificateur changement de RIB, calculateur de tolérance de quantité livrée, vérificateur de contrat de sous-traitance RGPD, vérificateur de questionnaire anticorruption fournisseur, calculateur GTI et GTR : délai d'intervention garanti et pénalités de maintenance, simulateur de notation d'une offre de marché public, vérificateur de chronologie d'un devis avec prime CEE, calculateur d'exposition sur les prévisions de commande, calculateur d'échéancier lié aux essais de réception d'un équipement, vérificateur du régime applicable à une machine vendue, calculateur de coût des garanties de restitution d'acompte et de bonne exécution, calculateur du coût d'un essai de matériel avant commande, calculateur de prix plancher avant une enchère inversée ou une demande d'alignement, simulateur de plan de paiement échelonné pour un client en retard, vérificateur d'avis de pénalité logistique, vérificateur de preuve d'une facture non contestée, vérificateur des prestations incluses et exclues d'un devis, calculateur de livraison et facturation partielles d'un devis, calculateur d'échantillon, maquette ou prototype payant déductible sur devis, calculateur de franco de port, frais d'emballage et TVA sur devis, calculateur de montage, mise en service et frais d'attente sur site, calculateur de devis de location de matériel professionnel, calculateur d'éco-participation DEEE et PMCB sur devis, calculateur de débours et frais refacturés (TVA CGI 267) sur devis, calculateur minimum de commande (MOQ) et frais de petite commande B2B, vérificateur de facture pro forma et devis B2B, calculateur d'indexation carburant et pied de facture B2B, vérificateur de devis formation professionnelle B2B (convention, OPCO et TVA), calculateur de TVA récupérable sur facture impayée et de TVA sur acompte, vérificateur de faculté de remplacement (article 1222), calculateur des seuils de travaux publics 2026 et 2027, calculateur de durée de conservation d'un devis B2B en 2027, calculateur de clôture en espace naturel 2027, vérificateur RDUE pour un devis de produits en bois en 2027. Outils gratuits QuoteBuilder.",
  path: "/outils",
});

const TOOLS = [
  {
    href: "/outils/cout-devis-non-relance",
    eyebrow: "Pilotage",
    title: "Coût d’un devis non relancé",
    text: "Devis par mois, panier, taux actuel et cible. L’écart annuel s’affiche. À coller dans un COMEX.",
  },
  {
    href: "/outils/generateur-sequence-relances",
    eyebrow: "Autopilote",
    title: "Générateur de séquence de relances",
    text: "T+0, T+4 h, T+24 h, T+3 j, T+7 j, T+30 j. Sujets et corps prêts à copier, selon le secteur.",
  },
  {
    href: "/outils/score-brief-devis",
    eyebrow: "Pilotage",
    title: "Score brief devis (0–100)",
    text: "Cinq questions pondérées. Score live et reco Hot / Warm / Cold / Parking avant de chiffrer.",
  },
  {
    href: "/outils/simulateur-taux-conversion-devis",
    eyebrow: "Pilotage",
    title: "Simulateur de taux de conversion devis",
    text: "Devis envoyés, panier, taux actuel et cible. CA mensuel, gain, option mix Hot / Warm / Cold.",
  },
  {
    href: "/outils/calculateur-capacite-equipe-devis",
    eyebrow: "Pilotage",
    title: "Calculateur de capacité équipe devis",
    text: "Commerciaux, heures dispo, minutes Hot / Warm / Cold. Charge vs capacité, taux d’utilisation.",
  },
  {
    href: "/outils/estimateur-temps-chiffrage-devis",
    eyebrow: "Pilotage",
    title: "Estimateur de temps de chiffrage devis",
    text: "Minutes Hot / Warm / Cold, qualification et revisions / versions. Charge vs capacité des personnes qui chiffrent.",
  },
  {
    href: "/outils/simulateur-impact-remise-devis",
    eyebrow: "Pilotage",
    title: "Simulateur d’impact remise devis",
    text: "CA HT, coût, remise %, volume annuel. Marge avant/après, perte unitaire, impact annuel, option taux d’acceptation.",
  },
  {
    href: "/outils/simulateur-roi-logiciel-devis",
    eyebrow: "Pilotage",
    title: "Simulateur ROI logiciel de devis",
    text: "Demandes, temps de chiffrage, coût horaire, taux, panier, abonnement. Gain temps, marge, ROI net/mois et délai de retour.",
  },
  {
    href: "/outils/simulateur-taux-acceptation-devis",
    eyebrow: "Pilotage",
    title: "Simulateur de taux d’acceptation de devis",
    text: "Devis envoyés, taux actuel et cible, panier, délai. Acceptés en plus, CA, marge, coût d’attente (valeur coincée × délai).",
  },
  {
    href: "/outils/estimateur-cout-brief-incomplet",
    eyebrow: "Pilotage",
    title: "Estimateur du coût d’un brief devis incomplet",
    text: "Demandes, % de briefs incomplets, minutes perdues, coût horaire. Heures, coût temps, CA potentiel perdu si des dossiers meurent.",
  },
  {
    href: "/outils/simulateur-cout-devis-expires",
    eyebrow: "Pilotage",
    title: "Simulateur du coût des devis expirés",
    text: "Devis ouverts, % qui expirent, panier, heures, re-chiffrage. CA potentiel, coûts de reprise, gain si relance avant expiration.",
  },
  {
    href: "/outils/calculateur-acompte-devis",
    eyebrow: "Pilotage",
    title: "Calculateur d’acompte et d’échéances devis",
    text: "HT, TVA, % ou montant fixe, 1 à 4 jalons. Acompte TTC, reste dû, répartition indicative et délai de démarrage.",
  },
  {
    href: "/outils/estimateur-gain-temps-catalogue-devis",
    eyebrow: "Pilotage",
    title: "Estimateur gain de temps catalogue / kits",
    text: "Devis par mois, minutes manuelles, part bibliothèque, minutes gagnées, taux horaire. Heures et euros par mois et par an.",
  },
  {
    href: "/outils/calculateur-seuil-remise-marge",
    eyebrow: "Pilotage",
    title: "Calculateur seuil de remise et plancher de marge",
    text: "Prix catalogue HT, coût ou marge actuelle, plancher cible, TVA. Remise max, prix plancher HT/TTC, alerte OK/KO.",
  },
  {
    href: "/outils/generateur-url-prefill-devis",
    eyebrow: "Intégration",
    title: "Générateur d’URL de préremplissage devis",
    text: "URL de funnel avec ?besoin=, ?add= et ?product=, query seule et shortcode WordPress. Assemblage 100 % local.",
  },
  {
    href: "/outils/estimateur-leads-formulaire-vs-funnel-wp",
    eyebrow: "Intégration",
    title: "Estimateur leads formulaire vs funnel WordPress",
    text: "Demandes / mois, % exploitables, ressaisie, réponse sous 24 h. Heures perdues, demandes mortes, coût d’opportunité, score de maturité. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-cout-devis-pdf-seuls",
    eyebrow: "Pilotage",
    title: "Estimateur coût des devis PDF seuls",
    text: "Devis PDF / mois, % jamais ouverts, versions foireuses, ressaisie, taux horaire, panier, conv. PDF vs lien. Heures, friction, fantômes, deals, opportunités. Calcul 100 % local.",
  },
  {
    href: "/outils/checklist-mentions-devis-france",
    eyebrow: "Pilotage",
    title: "Checklist mentions devis France (B2B)",
    text: "Identité, SIRET, TVA, prix, validité, acomptes, CGV, process d’envoi. Score de complétion et récap des manques. Calcul 100 % local, pas une validation juridique.",
  },
  {
    href: "/outils/estimateur-cout-aller-retours-brief-photos",
    eyebrow: "Pilotage",
    title: "Estimateur coût des allers-retours brief sans photos",
    text: "Demandes / mois, % sans photo ni plan, minutes perdues, déplacements inutiles, coût trajet, taux, panier, écart de conversion. Heures, friction, trajets, opportunités. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-cout-emails-clarification-devis",
    eyebrow: "Pilotage",
    title: "Estimateur coût des e-mails de clarification devis",
    text: "Devis / mois, % clarification mail, mails moyens, minutes, taux horaire, % deals perdus, panier. Heures, coût temps, opportunités. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-cout-devis-sans-validation",
    eyebrow: "Pilotage",
    title: "Estimateur coût des devis envoyés sans validation interne",
    text: "Devis / mois, % sans relecture, corrections, remises, panier, taux horaire, écart de conversion. Devis à risque, heures, friction, coût marge, opportunités. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-cout-relances-aveugles-devis",
    eyebrow: "Pilotage",
    title: "Estimateur coût des relances à l’aveugle sur devis",
    text: "Devis / mois, part relancée sans signal utile, relances aveugles, minutes, taux horaire, timing nuisible, panier, écart de conversion. Heures, coût temps, opportunités, impact timing. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-cout-attente-multi-decideurs-devis",
    eyebrow: "Pilotage",
    title: "Estimateur coût d’attente multi-décideurs sur devis",
    text: "Devis / mois, % multi-décideurs, jours d’attente, minutes de relance, taux horaire, panier, % deals perdus ou retardés. Devis concernés, jours-homme, coût temps, opportunités. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-cout-visites-techniques-inutiles",
    eyebrow: "Pilotage",
    title: "Estimateur coût des visites techniques inutiles",
    text: "Devis / mois, % de visites, % inutiles, durée, taux horaire, déplacement, panier, % deals mal priorisés. Visites, heures, coût temps + déplacement, opportunités. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-cout-pipeline-fantome-devis",
    eyebrow: "Pilotage",
    title: "Estimateur coût du pipeline fantôme devis",
    text: "Dossiers ouverts, % sans maj de statut depuis 30 jours, minutes de suivi, taux horaire, panier, parts Perdu et Gagné non closés. Fantômes, heures, coût temps, opportunités. Calcul 100 % local.",
  },
  {
    href: "/outils/calculateur-tva-devis-ht-ttc",
    eyebrow: "Pilotage",
    title: "Calculateur TVA devis HT / TTC",
    text: "HT vers TTC ou l’inverse, taux 20 % 10 % 5,5 % 2,1 % 0 % ou perso, jusqu’à 3 lignes. Totaux HT, TVA ventilée, TTC. Calcul 100 % local, indicatif, pas un conseil fiscal.",
  },
  {
    href: "/outils/estimateur-cout-demandes-orales-non-capturees",
    eyebrow: "Pilotage",
    title: "Estimateur coût des demandes orales non capturées",
    text: "Demandes orales / mois (tél + WhatsApp + SMS), % non capturées, minutes, taux horaire, panier, % deals perdus. Heures, coût temps, opportunités. Le % funnel est indicatif. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-cout-double-saisie-devis",
    eyebrow: "Pilotage",
    title: "Estimateur coût de la double saisie devis",
    text: "Demandes / mois en double saisie, minutes, % d’infos déformées, % qui meurent ou repartent en clarification, taux horaire, panier. Heures, coût temps, dossiers déformés, opportunités. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-cout-handoff-commercial-technique-devis",
    eyebrow: "Pilotage",
    title: "Estimateur coût handoff commercial → technique",
    text: "Devis / mois concernés par un handoff, % de briefs incomplets, minutes, taux horaire, panier, % de devis retravaillés. Heures, coût temps, opportunités. Le % évitables est indicatif. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-cout-contexte-hors-dossier-devis",
    eyebrow: "Pilotage",
    title: "Estimateur coût du contexte hors dossier devis",
    text: "Dossiers / mois, % sans notes internes utiles, minutes de re-brief, % morts ou clarifs faute de contexte, taux horaire, panier. Dossiers fragiles, heures, coût temps, opportunités. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-valeur-produits-suggeres-devis",
    eyebrow: "Pilotage",
    title: "Estimateur valeur des produits suggérés dans un devis",
    text: "Demandes via le funnel / mois, % de dossiers avec suggestion retenue aujourd'hui et visé, valeur moyenne ajoutée, taux de transformation, minutes gagnées, taux horaire. Écart de valeur, valeur gagnée, temps libéré. Calcul 100 % local, sur vos hypothèses.",
  },
  {
    href: "/outils/estimateur-requalification-chat-vs-formulaire-devis",
    eyebrow: "Pilotage",
    title: "Estimateur requalification chat vs formulaire",
    text: "Demandes de devis / mois, part qui arrive par le chat, % à requalifier selon le canal, minutes, taux horaire. Dossiers, heures, coût mensuel et écart attribuable au chat. Calcul 100 % local, sur vos hypothèses.",
  },
  {
    href: "/outils/estimateur-demandes-hors-budget-fourchette-devis",
    eyebrow: "Pilotage",
    title: "Estimateur des demandes hors budget",
    text: "Demandes de devis / mois, part qui s'arrête au prix, minutes, taux horaire, hypothèse de fourchette affichée plus tôt. Heures, coût, temps récupérable, aperçu du montant d'une ligne. Calcul 100 % local, sur vos hypothèses.",
  },
  {
    href: "/outils/estimateur-demandes-devis-abandonnees-funnel",
    eyebrow: "Pilotage",
    title: "Estimateur des demandes de devis abandonnées",
    text: "Parcours commencés / mois, part abandonnée avant l'envoi, part avec email, hypothèses de reprise et de signature, panier. Relançables, reprises, devis gagnés, chiffre d'affaires et plafond. Calcul 100 % local, sur vos hypothèses.",
  },
  {
    href: "/outils/estimateur-fuites-entonnoir-funnel-devis",
    eyebrow: "Pilotage",
    title: "Estimateur des fuites d'un entonnoir de devis",
    text: "Sept marches sur une période, montant moyen d'une affaire gagnée, marche à améliorer et gain en points. Taux de passage, volume perdu, effet de l'hypothèse. Calcul 100 % local, sur vos chiffres.",
  },
  {
    href: "/outils/generateur-mention-rgpd-formulaire-devis",
    eyebrow: "Intégrations",
    title: "Générateur de mention RGPD pour formulaire de devis",
    text: "Mention courte près du bouton d'envoi et texte complet pour la page de confidentialité. Responsable, durée, droits. Calcul 100 % local.",
  },
  {
    href: "/outils/verificateur-signature-webhook-devis",
    eyebrow: "Intégrations",
    title: "Vérificateur de signature webhook (HMAC SHA-256)",
    text: "Corps brut, secret, en-tête X-QuoteBuilder-Signature. Comparaison HMAC SHA-256 locale et causes d'écart courantes. Rien n'est envoyé.",
  },
  {
    href: "/outils/calculateur-cout-par-client-google-ads-devis",
    eyebrow: "Pilotage",
    title: "Calculateur de coût par devis et par client Google Ads",
    text: "Budget, coût par clic, deux taux, panier, marge, délai de signature. Coût par devis, coût par client, plafond à l'équilibre. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-charge-relances-manuelles-vs-autopilote",
    eyebrow: "Autopilote",
    title: "Estimateur de charge : relances manuelles ou Autopilote",
    text: "Demandes par mois, touches à la main, minutes, coût horaire, part où une touche saute, panier, taux de signature, mise en place. Temps, affaires perdues, coût mensuel évité. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-cout-campagnes-email-sans-segmentation",
    eyebrow: "Campagnes",
    title: "Estimateur coût des campagnes email sans segmentation",
    text: "Campagnes par mois, taille de liste, part sans segment, minutes, plaintes, part déjà en parcours Autopilote, taux horaire, panier. Heures, contacts mal ciblés, opportunités. Calcul 100 % local.",
  },
  {
    href: "/outils/estimateur-cout-acces-mal-cadres-equipe-devis",
    eyebrow: "Équipe",
    title: "Estimateur du coût des accès mal cadrés",
    text: "Admins en trop, commerciaux bloqués, réponses retardées. Le coût mensuel et ce qu'une répartition propre des rôles évite.",
  },
  {
    href: "/outils/verificateur-csv-catalogue-devis",
    eyebrow: "Catalogue",
    title: "Vérificateur de fichier CSV catalogue",
    text: "Séparateur, colonnes reconnues, SKU en double, prix lus à 0 €. Ce que l'import QuoteBuilder fera de votre fichier, avant de cliquer.",
  },
  {
    href: "/outils/estimateur-temps-demandes-suivi-devis-clients",
    eyebrow: "Suivi client",
    title: "Estimateur du temps passé sur les demandes de suivi des clients",
    text: "Questions « où en est mon devis ? », notices renvoyées. Le temps mensuel et ce qu'un espace membres en libre-service vous rend.",
  },
  {
    href: "/outils/calculateur-devis-payant-etude-prealable",
    eyebrow: "Funnel",
    title: "Calculateur devis payant et étude préalable",
    text: "Études facturées, temps récupéré, contrats perdus : faire payer l'étude vous rapporte-t-il plus qu'il ne vous coûte ?",
  },
  {
    href: "/outils/generateur-email-confirmation-demande-devis",
    eyebrow: "Relances",
    title: "Générateur d'email de confirmation de demande de devis",
    text: "Délai, prochaine étape, lien de suivi, signature : l'accusé de réception prêt à coller, avec les promesses incohérentes signalées.",
  },
  {
    href: "/outils/calculateur-roi-salon-professionnel-devis",
    eyebrow: "Funnel",
    title: "Calculateur ROI salon professionnel",
    text: "Stand, déplacements, journées d'équipe : combien vous coûte chaque demande de devis venue d'un salon, et à partir de combien de clients il est remboursé ?",
  },
  {
    href: "/outils/calculateur-frais-deplacement-devis",
    eyebrow: "Catalogue",
    title: "Calculateur des frais de déplacement par zone",
    text: "Véhicule, temps de route, allers-retours : ce que coûte le trajet d'un chantier dans chaque zone, le forfait à afficher et la commande minimum.",
  },
  {
    href: "/outils/analyseur-motifs-devis-perdus",
    eyebrow: "Relances",
    title: "Analyseur des motifs de devis perdus",
    text: "Prix, délai, concurrent, pas de réponse : comment se répartissent vos devis perdus, ce qu'ils représentent, et ce que rapporterait d'en récupérer une partie ?",
  },
  {
    href: "/outils/calculateur-revision-prix-devis",
    eyebrow: "Catalogue",
    title: "Calculateur de révision de prix",
    text: "Partie fixe, indices pondérés, seuil et plafond : le coefficient de révision, le prix révisé et l'effet de chaque indice sur votre devis.",
  },
  {
    href: "/outils/calculateur-penalites-retard-paiement",
    eyebrow: "Pilotage",
    title: "Calculateur de pénalités de retard de paiement",
    text: "Facture payée en retard : échéance, jours de retard, pénalités au taux BCE + 10 points par semestre et indemnité de 40 €, avec un récapitulatif à copier.",
  },
  {
    href: "/outils/calculateur-retenue-garantie",
    eyebrow: "Pilotage",
    title: "Calculateur de retenue de garantie",
    text: "Montant, taux, base HT ou TTC et versements : la retenue, sa date de libération et ce qu'elle vous coûte face à une caution bancaire.",
  },
  {
    href: "/outils/calculateur-frais-annulation-commande",
    eyebrow: "Pilotage",
    title: "Calculateur de frais d'annulation",
    text: "Commande annulée avant le début : palier du barème, indemnité, acompte ou arrhes à garder ou à rendre, solde et perte réelle, avec un récapitulatif à copier.",
  },
  {
    href: "/outils/calculateur-penalites-retard-livraison",
    eyebrow: "Pilotage",
    title: "Calculateur de pénalités de retard de livraison",
    text: "Livraison en retard : jours pénalisés après franchise, pénalité par jour, plafond, montant dû et part de la commande, avec un récapitulatif à copier.",
  },
  {
    href: "/outils/calculateur-escompte-paiement-anticipe",
    eyebrow: "Pilotage",
    title: "Calculateur d'escompte pour paiement anticipé",
    text: "Escompte pour paiement anticipé : montant, taux annuel équivalent, comparaison avec votre coût de financement et mention à porter sur la facture.",
  },
  {
    href: "/outils/calculateur-cout-garantie-sav-devis",
    eyebrow: "Pilotage",
    title: "Calculateur de coût de garantie et de SAV",
    text: "Garantie pièces et main-d'œuvre : coût par intervention, provision par vente, part du prix et de la marge, prix d'une année de plus et ligne de garantie à copier.",
  },
  {
    href: "/outils/calculateur-seuil-franco-port",
    eyebrow: "Pilotage",
    title: "Calculateur de seuil franco de port",
    text: "Seuil franco de port calculé sur la marge : part de marge prise par le transport, participation sous le seuil et mention à reprendre dans le devis.",
  },
  {
    href: "/outils/calculateur-preavis-reconduction-tacite",
    eyebrow: "Pilotage",
    title: "Calculateur de préavis et de reconduction tacite",
    text: "Date limite pour dénoncer, fin effective du contrat et montant encore engagé si le courrier arrive trop tard.",
  },
  {
    href: "/outils/calculateur-coefficient-vente-devis",
    eyebrow: "Pilotage",
    title: "Calculateur de coefficient de vente",
    text: "Du déboursé sec au prix de vente HT : coefficient, taux de marque et taux de marge, prix plancher et bénéfice réel au prix que vous envisagez.",
  },
  {
    href: "/outils/calculateur-delai-retractation-hors-etablissement",
    eyebrow: "Pilotage",
    title: "Calculateur de délai de rétractation hors établissement",
    text: "les trois conditions de L221-3, la fin du délai de quatorze jours, reportée si besoin, et les sept jours sans paiement.",
  },
  {
    href: "/outils/calculateur-prescription-facture-impayee",
    eyebrow: "Pilotage",
    title: "Calculateur de prescription d'une facture impayée",
    text: "cinq ans entre professionnels, deux ans contre un particulier : la date limite pour agir, ce qui l'interrompt et ce qui ne change rien.",
  },
  {
    href: "/outils/calculateur-echeance-facturation-electronique",
    eyebrow: "Pilotage",
    title: "Calculateur d'échéance de facturation électronique",
    text: "Votre catégorie, vos dates de réception et d'émission, les nouvelles mentions et l'amende théorique, à partir de votre effectif, de votre chiffre d'affaires et de votre bilan.",
  },
  {
    href: "/outils/calculateur-garantie-paiement-marche-travaux",
    eyebrow: "Pilotage",
    title: "Calculateur de garantie de paiement (article 1799-1)",
    text: "Au-delà de 12 000 € HT : la garantie due par le client, sa forme, le solde à couvrir et la date à partir de laquelle le chantier peut être suspendu.",
  },
  {
    href: "/outils/calculateur-remise-volume-contrat-cadre",
    eyebrow: "Pilotage",
    title: "Calculateur de remise sur volume d'un contrat-cadre",
    text: "paliers globaux ou par tranche, volume réalisé contre volume engagé : le montant dû, le rappel de prix ou la ristourne à facturer en fin de période.",
  },
  {
    href: "/outils/verificateur-autoliquidation-tva-sous-traitance-btp",
    eyebrow: "Pilotage",
    title: "Vérificateur d'autoliquidation de TVA en sous-traitance BTP",
    text: "Sous-traitant ou entreprise principale : l'autoliquidation s'applique-t-elle, quel montant facturer, quelle TVA déclarer et quelles mentions écrire.",
  },
  {
    href: "/outils/calculateur-avenant-travaux-supplementaires",
    eyebrow: "Pilotage",
    title: "Calculateur d'avenant et de travaux supplémentaires",
    text: "Ligne par ligne, ce qui est sécurisé, à régulariser ou à risque, le nouveau total et un projet d'avenant à faire signer.",
  },
  {
    href: "/outils/verificateur-attestation-assurance-decennale",
    eyebrow: "Pilotage",
    title: "Vérificateur d'attestation d'assurance décennale",
    text: "Activités déclarées, validité, ouverture du chantier, coût de l'opération : ce que couvre l'attestation jointe au devis, et le message à envoyer à l'assureur.",
  },
  {
    href: "/outils/comparateur-cgv-conditions-achat-client",
    eyebrow: "Pilotage",
    title: "Comparateur CGV et conditions d'achat du client",
    text: "vos CGV contre le bon de commande du client : clause par clause, ce qui s'applique, ce que vous perdez, et ce qu'il faut écrire dans le devis signé.",
  },
  {
    href: "/outils/verificateur-obligation-vigilance-sous-traitant",
    eyebrow: "Pilotage",
    title: "Vérificateur d'obligation de vigilance (attestation Urssaf)",
    text: "Seuil de 5 000 € HT, pièces de l'article D. 8222-5, attestation de moins de six mois et échéancier des remises : ce qu'il faut réunir avant de signer, et le message à envoyer.",
  },
  {
    href: "/outils/verificateur-clause-cession-droits-auteur",
    eyebrow: "Pilotage",
    title: "Vérificateur de clause de cession de droits d'auteur",
    text: "photos, vidéos, graphisme : droits nommés, supports, destination, territoire, durée et rémunération. Ce qui manque à la clause, et le texte à compléter.",
  },
  {
    href: "/outils/verificateur-clause-limitation-responsabilite",
    eyebrow: "Pilotage",
    title: "Vérificateur de clause de limitation de responsabilité",
    text: "Plafond, préjudices exclus, faute lourde, acceptation des CGV et délai pour agir : douze points contrôlés, ce que la clause laisse payer sur un sinistre type, et la clause à écrire.",
  },
  {
    href: "/outils/verificateur-accord-confidentialite-nda",
    eyebrow: "Pilotage",
    title: "Vérificateur d'accord de confidentialité (NDA)",
    text: "Avant d'envoyer un plan ou un fichier pour un devis : définition, exclusions, finalité, rétro-ingénierie, durée et sanction. Quinze points contrôlés, et les clauses à compléter.",
  },
  {
    href: "/outils/verificateur-clause-non-sollicitation-personnel",
    eyebrow: "Pilotage",
    title: "Vérificateur de clause de non-sollicitation du personnel",
    text: "personnes visées, durée, initiative du salarié, indemnité, intérim et acceptation des CGV : treize points contrôlés, la date de fin de l'interdiction et la clause à écrire.",
  },
  {
    href: "/outils/verificateur-clause-reglement-litiges",
    eyebrow: "Pilotage",
    title: "Vérificateur de clause de règlement des litiges",
    text: "Qualité des parties, présentation, acceptation des CGV, tribunal choisi, médiation préalable et délai : treize points contrôlés, la date de saisine possible et la clause à écrire.",
  },
  {
    href: "/outils/verificateur-clause-force-majeure-imprevision",
    eyebrow: "Pilotage",
    title: "Vérificateur de clause de force majeure et d'imprévision",
    text: "force majeure (1218) ou imprévision (1195) : douze points contrôlés, le régime probable, et la clause à écrire.",
  },
  {
    href: "/outils/verificateur-clause-resolutoire",
    eyebrow: "Pilotage",
    title: "Vérificateur de clause résolutoire",
    text: "clause 1225, notification 1226 ou juge : mise en demeure, délai de régularisation, clause rédigée et actions.",
  },
  {
    href: "/outils/verificateur-exception-inexecution",
    eyebrow: "Pilotage",
    title: "Vérificateur d'exception d'inexécution",
    text: "Articles 1219 et 1220 : douze points contrôlés, le régime probable, et la clause à écrire.",
  },
  {
    href: "/outils/verificateur-sous-traitance-loi-1975",
    eyebrow: "Pilotage",
    title: "Vérificateur de sous-traitance (loi de 1975)",
    text: "Acceptation, agrément, caution, mise en demeure : douze points contrôlés, l'action directe ou le paiement direct, et les clauses à écrire.",
  },
  {
    href: "/outils/verificateur-compensation-creances",
    eyebrow: "Pilotage",
    title: "Vérificateur de compensation de créances",
    text: "facture payée moins une somme : douze points contrôlés (articles 1347 à 1348-2, L441-17), le montant compensé, le reste exigible et la clause à écrire.",
  },
  {
    href: "/outils/calculateur-preavis-rupture-brutale",
    eyebrow: "Pilotage",
    title: "Calculateur de préavis de rupture brutale",
    text: "ancienneté, préavis écrit, dépendance, usages : douze points contrôlés, un repère de préavis, le préavis manquant et la perte de marge estimée.",
  },
  {
    href: "/outils/verificateur-erreur-prix-devis",
    eyebrow: "Pilotage",
    title: "Vérificateur d'erreur de prix dans un devis",
    text: "Total faux, prix unitaire, oubli ou mauvaise estimation : douze points contrôlés, l'écart, le prix de référence et la clause à écrire.",
  },
  {
    href: "/outils/verificateur-cession-creance-affacturage",
    eyebrow: "Pilotage",
    title: "Vérificateur de cession de créance et d'affacturage",
    text: "cession, Dailly ou affacturage : douze points contrôlés, le net versé, le coût ramené à l'année, la clause et la notification au client.",
  },
  {
    href: "/outils/calculateur-repartition-groupement-cotraitance",
    eyebrow: "Pilotage",
    title: "Calculateur de répartition d'un groupement de cotraitants",
    text: "plusieurs entreprises, un seul devis : douze points contrôlés, la part et le net de chaque membre, l'exposition si l'un fait défaut, la clause et le message.",
  },
  {
    href: "/outils/verificateur-reception-travaux-reserves",
    eyebrow: "Pilotage",
    title: "Vérificateur de réception des travaux et des réserves",
    text: "Procès-verbal, réserves, levée, garanties et retenue : douze points contrôlés, les dates calculées, la clause et le message.",
  },
  {
    href: "/outils/calculateur-amortissement-outillage-specifique",
    eyebrow: "Pilotage",
    title: "Calculateur d'amortissement d'un outillage spécifique",
    text: "moule, matrice ou gabarit : prix par pièce, reste à amortir si les commandes s'arrêtent, douze points contrôlés, la clause et le message.",
  },
  {
    href: "/outils/verificateur-plan-prevention-entreprise-exterieure",
    eyebrow: "Pilotage",
    title: "Vérificateur de plan de prévention pour entreprise extérieure",
    text: "inspection commune, seuil des 400 heures, travaux dangereux, sous-traitants et amiante : douze points contrôlés, la clause et le message.",
  },
  {
    href: "/outils/verificateur-bon-a-tirer-validation-production",
    eyebrow: "Pilotage",
    title: "Vérificateur de bon à tirer (BAT) avant production",
    text: "bAT, échantillon ou prototype : qui valide, ce que vaut le silence, tours de corrections, date de livraison en jours ouvrés, la clause et le message.",
  },
  {
    href: "/outils/comparateur-forfait-regie-devis",
    eyebrow: "Pilotage",
    title: "Comparateur forfait ou régie",
    text: "forfait, régie, régie plafonnée ou forfait par phase : prix, marge, point mort, dix points contrôlés, la clause et le message.",
  },
  {
    href: "/outils/verificateur-tva-client-etranger-devis",
    eyebrow: "Pilotage",
    title: "Vérificateur TVA client étranger",
    text: "client dans l'UE ou hors UE : régime de TVA, numéro à vérifier, preuves de transport, mentions de facture, la clause et le message.",
  },
  {
    href: "/outils/calculateur-interets-moratoires-marche-public",
    eyebrow: "Pilotage",
    title: "Calculateur d'intérêts moratoires (marché public)",
    text: "mairie, hôpital, établissement public : échéance, jours de retard, taux BCE plus 8 points, intérêts, indemnité de 40 €, la clause et le message.",
  },
  {
    href: "/outils/verificateur-pouvoir-signataire-devis",
    eyebrow: "Pilotage",
    title: "Vérificateur du pouvoir du signataire",
    text: "gérant, président, salarié ou maître d'œuvre : le pouvoir de signer, la délégation, la confirmation de l'article 1158, la clause et le message.",
  },
  {
    href: "/outils/verificateur-mention-dechets-devis-travaux",
    eyebrow: "Pilotage",
    title: "Vérificateur de mention déchets",
    text: "construction, rénovation, démolition ou jardinage : quantité, tri, point de collecte, coût de la ligne déchets, la ligne à coller et le message.",
  },
  {
    href: "/outils/calculateur-declaration-creance-procedure-collective",
    eyebrow: "Pilotage",
    title: "Calculateur de déclaration de créance",
    text: "client en sauvegarde, redressement ou liquidation : la date limite depuis le BODACC, le montant à déclarer, le contrat en cours et le courrier à envoyer.",
  },
  {
    href: "/outils/verificateur-pret-main-oeuvre-devis",
    eyebrow: "Pilotage",
    title: "Vérificateur de prêt de main-d'œuvre",
    text: "Régie, assistance technique ou mise à disposition : indices de fourniture de personnel, coût réel, but lucratif, la clause à coller et le message.",
  },
  {
    href: "/outils/verificateur-clause-exclusivite",
    eyebrow: "Pilotage",
    title: "Vérificateur de clause d'exclusivité",
    text: "Achat ou fourniture exclusive : plafond de dix ans, seuil de cinq ans, contrats successifs, périmètre, sortie, la clause corrigée et le message.",
  },
  {
    href: "/outils/calculateur-preavis-commission-agent-commercial",
    eyebrow: "Pilotage",
    title: "Calculateur agent commercial : préavis, commission, indemnité",
    text: "Préavis de 1 à 3 mois en fin de mois, commission d'un devis signé pendant ou après le contrat, date de paiement, repère d'indemnité, non-concurrence.",
  },
  {
    href: "/outils/calculateur-frais-stockage-commande-non-retiree",
    eyebrow: "Pilotage",
    title: "Calculateur de frais de stockage d'une commande non retirée",
    text: "Commande prête que le client ne vient pas chercher : frais courus, risques, mise en demeure, séquestre au bout de deux mois, la clause et le courrier.",
  },
  {
    href: "/outils/verificateur-marquage-ce-declaration-performances",
    eyebrow: "Pilotage",
    title: "Vérificateur de marquage CE et de déclaration des performances",
    text: "Fenêtre, porte, vitrage ou structure : déclaration des performances, marquage CE, dérogation du sur-mesure, organisme notifié, la mention de devis et le courrier.",
  },
  {
    href: "/outils/calculateur-matiere-fournie-rebut-responsabilite",
    eyebrow: "Pilotage",
    title: "Calculateur de matière fournie par le client",
    text: "Le client fournit la matière : quantité à demander avec chute et rebut toléré, qui supporte le rebut, plafond et assurance, la clause et le courrier.",
  },
  {
    href: "/outils/calculateur-reduction-prix-execution-imparfaite",
    eyebrow: "Pilotage",
    title: "Calculateur de réduction du prix pour exécution imparfaite",
    text: "Le client baisse la facture pour un défaut : réduction proportionnelle, écart avec sa demande, reste à payer, coût d'une reprise, dix points de l'article 1223, la clause et le courrier.",
  },
  {
    href: "/outils/verificateur-devoir-conseil-client-professionnel",
    eyebrow: "Pilotage",
    title: "Vérificateur de devoir de conseil envers un client professionnel",
    text: "Matériel inadapté à l'usage du client : le conseil est-il dû, qui doit prouver quoi, dix points, la part discutable d'une remise à niveau, la mention de devis et le courrier.",
  },
  {
    href: "/outils/verificateur-cession-contrat-changement-client",
    eyebrow: "Pilotage",
    title: "Vérificateur de cession de contrat et de changement de client",
    text: "Le client passe la commande à une autre société : votre accord, l'écrit, la libération du cédant, la répartition de l'acompte, dix points de l'article 1216, la clause et le courrier.",
  },
  {
    href: "/outils/verificateur-condition-suspensive-devis",
    eyebrow: "Pilotage",
    title: "Vérificateur de condition suspensive dans un devis B2B",
    text: "Commande sous réserve de financement, de marché ou d'autorisation : dix points, où en est la commande, le sort de l'acompte et du matériel engagé, la clause et le courrier.",
  },
  {
    href: "/outils/verificateur-obligation-moyens-resultat",
    eyebrow: "Pilotage",
    title: "Vérificateur obligation de moyens ou de résultat",
    text: "Votre devis promet-il un résultat ou des moyens : qualification probable, qui doit prouver quoi, plafond et exposition, dix points, la clause et le courrier.",
  },
  {
    href: "/outils/verificateur-garantie-paiement-nouveau-client",
    eyebrow: "Pilotage",
    title: "Vérificateur garantie de paiement d'un nouveau client",
    text: "Un client sans historique commande : solde exposé, plafond à écrire, exposition avec et sans la sûreté, dix points, la clause et le courrier.",
  },
  {
    href: "/outils/verificateur-stock-consignation-client",
    eyebrow: "Pilotage",
    title: "Vérificateur stock en consignation chez un client",
    text: "Un stock à vous chez un client qui ne paie que ce qu'il prélève : revendication en cas de procédure, TVA, exposition, dix points, clause et courrier.",
  },
  {
    href: "/outils/verificateur-lcr-lettre-de-change",
    eyebrow: "Pilotage",
    title: "Vérificateur LCR et lettre de change",
    text: "Un client qui paie par LCR ou lettre de change : échéance maximale, acceptation, aval, escompte, impayé, dix points, la clause et le courrier.",
  },
  {
    href: "/outils/verificateur-devis-devise-etrangere",
    eyebrow: "Pilotage",
    title: "Vérificateur devis en devise étrangère",
    text: "Un prix en dollars ou en francs suisses : paiement en devise permis ou non, marge si le cours bouge, cours de rupture, dix points, clause et courrier.",
  },
  {
    href: "/outils/verificateur-fabrication-plan-client-contrefacon",
    eyebrow: "Pilotage",
    title: "Vérificateur fabrication sur plan client",
    text: "Une pièce à fabriquer sur le plan du client : origine de la forme, droit en jeu, durée du titre, délai d'action, dix points, la clause et le courrier.",
  },
  {
    href: "/outils/calculateur-avoir-reprise-retour-marchandise",
    eyebrow: "Pilotage",
    title: "Calculateur d'avoir de reprise et de frais de restockage",
    text: "Un client veut rendre des pièces conformes : avoir HT et TVA, solde du client, coût de la reprise, taux de frais qui le couvre, dix points, la clause et le courrier.",
  },
  {
    href: "/outils/verificateur-reclamation-livraison-non-conforme",
    eyebrow: "Pilotage",
    title: "Vérificateur réclamation pour livraison non conforme",
    text: "Un client conteste une livraison : la réception sans réserve couvre-t-elle le défaut, que reste-t-il contre le transporteur, exposition, dix points, clause et courrier.",
  },
  {
    href: "/outils/verificateur-changement-rib-fraude-virement",
    eyebrow: "Pilotage",
    title: "Vérificateur changement de RIB",
    text: "Un nouveau RIB à payer ou un virement parti sur un faux compte : dix points de contrôle, qui supporte la perte, les délais, la clause du devis et le courrier.",
  },
  {
    href: "/outils/calculateur-tolerance-quantite-livree",
    eyebrow: "Pilotage",
    title: "Calculateur de tolérance de quantité livrée",
    text: "Livré plus ou moins que commandé : fourchette admise, quantité et montant à facturer, surplus ou manquant hors tolérance, huit points, la clause et le courrier.",
  },
  {
    href: "/outils/verificateur-sous-traitance-rgpd-article-28",
    eyebrow: "Pilotage",
    title: "Vérificateur de contrat de sous-traitance RGPD",
    text: "Le client vous envoie son DPA avant de signer : douze points de l'article 28, le délai qui reste au client sur 72 heures, le coût du cadre, la clause du devis et le courriel.",
  },
  {
    href: "/outils/verificateur-questionnaire-anticorruption-fournisseur",
    eyebrow: "Pilotage",
    title: "Vérificateur de questionnaire anticorruption fournisseur",
    text: "Le client vous envoie son questionnaire anticorruption avant de commander : quinze points, seuils de l'article 17, coût du cadre, clause du devis et courriel au service achats.",
  },
  {
    href: "/outils/calculateur-gti-gtr-penalites-maintenance",
    eyebrow: "Pilotage",
    title: "Calculateur GTI et GTR : délai d'intervention garanti et pénalités de maintenance",
    text: "Un client demande une GTI et une GTR : heure limite, retard en heures ouvrées, pénalités, plafond du mois, comparaison avec la clause 24 h sur 24, clause du devis et courriel.",
  },
  {
    href: "/outils/simulateur-notation-offre-marche-public",
    eyebrow: "Pilotage",
    title: "Simulateur de notation d'une offre de marché public : prix, valeur technique et critère environnemental",
    text: "Une consultation note le prix, la valeur technique et l'environnement : rang, prix seuil, valeur d'un point, quatre méthodes, plan du mémoire et courriel de motifs de rejet.",
  },
  {
    href: "/outils/verificateur-chronologie-devis-prime-cee",
    eyebrow: "Pilotage",
    title: "Vérificateur de chronologie d'un devis avec prime CEE : dates, mention et montant estimé",
    text: "Un devis avec prime CEE pour une entreprise : ordre des dates, mention, partenariat, signataire, délai de dépôt, estimation IND-UT-102 et courriel à l'acheteur.",
  },
  {
    href: "/outils/calculateur-exposition-previsions-commande",
    eyebrow: "Pilotage",
    title: "Calculateur d'exposition sur les prévisions de commande : matière engagée, pièces finies et part couverte par votre devis",
    text: "Votre client baisse ses prévisions : stock sans emploi, part couverte par ce qui est écrit, reste à votre charge, clause du devis et courriel.",
  },
  {
    href: "/outils/calculateur-echeancier-essais-reception-equipement",
    eyebrow: "Pilotage",
    title: "Calculateur d'échéancier lié aux essais de réception d'un équipement : essais en usine, essais sur site, réserves et paiements dus",
    text: "Votre devis lie les paiements aux essais : dû, bloqué, contesté, clause et courriel au client.",
  },
  {
    href: "/outils/verificateur-regime-machine-directive-reglement-2027",
    eyebrow: "Pilotage",
    title: "Vérificateur du régime applicable à une machine vendue : directive 2006/42/CE ou règlement (UE) 2023/1230, date de première livraison et documents à fournir",
    text: "Date de première livraison, rôle et report : texte applicable, franchissement du 20 janvier 2027, surcoût de dossier, documents et clause du devis.",
  },
  {
    href: "/outils/calculateur-garantie-restitution-acompte-bonne-execution",
    eyebrow: "Pilotage",
    title: "Calculateur de coût des garanties de restitution d'acompte et de bonne exécution : trimestres entamés, frais d'acte, dates d'expiration demandées ou négociées",
    text: "Prix, acompte, bonne exécution, commission et dates d'expiration : trimestres entamés, coût demandé ou négocié, couverture du planning et clause du devis.",
  },
  {
    href: "/outils/calculateur-cout-essai-pret-materiel-demonstration",
    eyebrow: "Pilotage",
    title: "Calculateur du coût d'un essai de matériel avant commande : prêt, location d'essai ou vente à l'essai, coût par commande gagnée et points à écrire",
    text: "Prix, marge, machine de démonstration, transport, heures, usure, loyer et transformation : coût par commande gagnée, dates, régime, casse, assurance et clause du devis.",
  },
  {
    href: "/outils/calculateur-prix-plancher-enchere-inversee-alignement",
    eyebrow: "Pilotage",
    title: "Calculateur de prix plancher avant une enchère inversée ou une demande d'alignement : coût complet, nombre de pas, marge au prix demandé, remise sur le passé et points à vérifier",
    text: "Coût variable, frais fixes, marge minimale, prix de départ, pas et prix demandé : prix plancher, nombre de pas, marge, remise sur le passé et hausse de la matière.",
  },
  {
    href: "/outils/simulateur-plan-paiement-echelonne-client-en-retard",
    eyebrow: "Pilotage",
    title: "Simulateur de plan de paiement échelonné pour un client en retard : échéancier daté, pénalités, coût de portage, comparaison avec le plan du client et points à écrire avant de signer",
    text: "Facture, dates, acompte, échéances et taux : échéancier daté, pénalités, coût de portage, comparaison avec le plan du client et 24 échéances.",
  },
  {
    href: "/outils/verificateur-avis-penalite-logistique-distributeur",
    eyebrow: "Pilotage",
    title: "Vérificateur d'avis de pénalité logistique : plafond de 2 %, délai d'un an, preuves, rupture de stock, déduction d'office et réponse au distributeur",
    text: "Valeur commandée, manquants, retards, dates et contenu de l'avis : plafond de 2 %, délai d'un an, montant défendable et dix contrôles.",
  },
  {
    href: "/outils/verificateur-preuve-facture-non-contestee-silence-client",
    eyebrow: "Pilotage",
    title: "Vérificateur de preuve d'une facture non contestée : accord, supplément, livraison, clause de contestation, silence du client et pièces à retrouver avant de répondre",
    text: "Devis, supplément, livraison, envoi de la facture, clause de contestation et comportement du client : parties bien prouvées, à l'appréciation du juge ou à prouver autrement, et dix contrôles.",
  },
  {
    href: "/outils/verificateur-prestations-incluses-exclues-devis",
    eyebrow: "Pilotage",
    title: "Vérificateur des prestations incluses et exclues d'un devis : repérer les postes flous, chiffrer ce qui est en jeu et préparer la liste des limites de fourniture",
    text: "Jusqu'à dix postes, demande du client et mention du devis : classement des postes, montant exposé, clause de limites de fourniture et message au client.",
  },
  {
    href: "/outils/calculateur-livraison-facturation-partielle-devis",
    eyebrow: "Pilotage",
    title: "Calculateur de livraison et facturation partielles d'un devis B2B : chiffrer l'échéancier, la trésorerie bloquée et générer la clause",
    text: "Lots, acompte, délai de paiement et transport : échéancier de facturation partielle, trésorerie bloquée, surcoût de port, clause et message au client.",
  },
  {
    href: "/outils/calculateur-echantillon-prototype-deductible-devis",
    eyebrow: "Pilotage",
    title: "Calculateur d'échantillon, maquette ou prototype payant déductible sur devis B2B",
    text: "Coût de revient, prix facturé, règle de déduction et volume annuel : reste à charge, montant déductible, net de commande, impact annuel et mention à copier.",
  },
  {
    href: "/outils/calculateur-franco-frais-port-emballage-devis",
    eyebrow: "Pilotage",
    title: "Calculateur de franco de port, frais d'emballage et TVA sur devis B2B",
    text: "Montant, marge, seuil de franco, port et emballage : écart logistique absorbé, marge nette, seuil conseillé, total TTC et clause à copier.",
  },
  {
    href: "/outils/calculateur-montage-installation-frais-attente-devis",
    eyebrow: "Pilotage",
    title: "Calculateur de montage, mise en service et frais d'attente sur site (devis B2B)",
    text: "Chiffrez le montage sur site et la mise en service sur un devis B2B, calculez les frais d'attente d'équipe, un deuxième déplacement en cas de report ou une majoration hors heures ouvrées, et générez la clause à copier.",
  },
  {
    href: "/outils/calculateur-devis-location-materiel-professionnel",
    eyebrow: "Pilotage",
    title: "Calculateur de devis de location de matériel professionnel B2B",
    text: "Chiffrez un devis de location courte ou moyenne durée (loyer net, contribution bris de machine, transport, TVA, dépôt de garantie hors TVA), simulez un retour avec retard ou heures supplémentaires et copiez votre clause prête à l'emploi.",
  },
  {
    href: "/outils/calculateur-eco-participation-deee-pmcb-devis",
    eyebrow: "Pilotage",
    title: "Calculateur d'éco-participation DEEE et PMCB sur devis B2B",
    text: "Présentez l'éco-participation séparément du prix des produits, appliquez une remise sur le prix produit uniquement, mesurez l'écart si la remise touche l'éco-participation et estimez ce qu'une éco-participation oubliée coûte sur une année. Les montants unitaires sont des hypothèses d'exemple, pas des barèmes officiels.",
  },
  {
    href: "/outils/calculateur-debours-frais-refactures-tva-devis",
    eyebrow: "Pilotage",
    title: "Calculateur de débours et frais refacturés (TVA CGI 267) sur devis B2B",
    text: "Vérifiez les 4 conditions cumulatives de l'article 267 II 2° du CGI, comparez le régime débours strict, la refacturation au réel et le forfait frais, puis copiez une clause de devis B2B adaptée.",
  },
  {
    href: "/outils/calculateur-minimum-commande-frais-petite-commande-devis",
    eyebrow: "Pilotage",
    title: "Calculateur minimum de commande (MOQ) et frais de petite commande B2B",
    text: "Mesurez votre seuil de rentabilité par commande, comparez l'impact annuel de quatre stratégies (sans règle, forfait fixe, complément dégressif ou MOQ ferme) avec TVA selon l'article 267 I 2° du CGI, et copiez votre clause prête à coller sur vos devis et CGV.",
  },
  {
    href: "/outils/verificateur-facture-pro-forma-devis-b2b",
    eyebrow: "Pilotage",
    title: "Vérificateur de facture pro forma et devis B2B",
    text: "Choisissez votre contexte, vérifiez les garde-fous d'une facture pro forma (mention, numérotation PF-, absence de comptabilisation, validité, export), calculez l'acompte et la TVA exigible, et copiez les mentions prêtes à coller. Outil d'aide, pas un avis fiscal.",
  },
  {
    href: "/outils/calculateur-indexation-carburant-pied-facture-devis",
    eyebrow: "Pilotage",
    title: "Calculateur d'indexation carburant et pied de facture B2B",
    text: "Calculez au centime le pied de facture carburant d'une course ponctuelle ou d'un contrat annuel selon la formule CNR (Code des transports, articles L. 3222-1, L. 3222-2 et L. 1432-11), à la hausse comme à la baisse, avec TVA et 3 clauses prêtes à copier sur vos devis.",
  },
  {
    href: "/outils/verificateur-devis-formation-opco-tva",
    eyebrow: "Pilotage",
    title: "Vérificateur de devis formation professionnelle B2B : convention, OPCO et TVA",
    text: "Vérifiez si le devis peut tenir lieu de convention (L. 6353-1 et D. 6353-1), le taux de distanciel, la TVA (CGI 261-4-4°a), la part OPCO, le reste à charge et une inexécution partielle (L. 6354-1), puis copiez 3 clauses. Outil d'aide, pas un avis fiscal.",
  },
  {
    href: "/outils/calculateur-tva-recuperable-facture-impayee",
    eyebrow: "Pilotage",
    title: "Calculateur de TVA récupérable sur facture impayée et de TVA sur acompte",
    text: "Calculez au centime la TVA récupérable sur une facture B2B impayée (biens, services sur encaissements ou débits, liquidation, redressement, accord amiable) et la TVA due sur un acompte et le solde, avec mention de duplicata. Outil d'aide, pas un avis fiscal.",
  },
  {
    href: "/outils/verificateur-faculte-remplacement-article-1222",
    eyebrow: "Pilotage",
    title: "Vérificateur de faculté de remplacement (article 1222 du code civil)",
    text: "Vérifiez les conditions de la faculté de remplacement (mise en demeure, délai et coût raisonnables, destruction sur autorisation du juge) et calculez au centime le surcoût : sommes engagées moins prix restant dû. Distingue l'absence totale d'exécution et l'exécution partielle.",
  },
  {
    href: "/outils/calculateur-seuils-travaux-publics-2027",
    eyebrow: "Pilotage",
    title: "Calculateur des seuils de travaux publics 2026 et 2027",
    text: "Calculez la valeur estimée d'une opération de travaux publics et comparez-la au seuil de dispense : 100 000 € HT en 2026, 140 000 € HT à partir du 1er janvier 2027. Vérifie aussi les petits lots et le plafond de 20 %.",
  },
  {
    href: "/outils/calculateur-duree-conservation-devis-b2b-2027",
    eyebrow: "Pilotage",
    title: "Calculateur de durée de conservation d'un devis B2B en 2027",
    text: "Calculez jusqu'à quand conserver un devis B2B : délai fiscal de 6 ou 10 ans, délai comptable à partir de la clôture et données des prospects non clients.",
  },
  {
    href: "/outils/calculateur-cloture-espaces-naturels-2027",
    eyebrow: "Pilotage",
    title: "Calculateur de clôture en espace naturel 2027",
    text: "Analysez jusqu'à trois tronçons d'une clôture en espace naturel selon l'article L. 372-1 et comparez deux chiffrages HT et TTC.",
  },
  {
    href: "/outils/verificateur-rdue-devis-produits-bois-2027",
    eyebrow: "Pilotage",
    title: "Vérificateur RDUE pour un devis de produits en bois en 2027",
    text: "Vérifiez ligne par ligne si un devis est concerné par le règlement européen contre la déforestation, et chiffrez le temps consacré à la traçabilité.",
  },
  {
    href: "/outils/calculateur-taxe-publicite-exterieure-2027",
    eyebrow: "Pilotage",
    title: "Calculateur de taxe sur la publicité extérieure 2027",
    text: "Estimez la taxe sur la publicité extérieure de 2027 pour des enseignes, des préenseignes et des publicités, avec les tarifs normaux ou majorés.",
  },
  {
    href: "/outils/verificateur-frais-changement-fournisseur-cloud-2027",
    eyebrow: "Pilotage",
    title: "Vérificateur des frais de changement de fournisseur cloud 2027",
    text: "Classez les lignes d'un devis de sortie ou de migration cloud et SaaS selon le règlement sur les données, et calculez le préavis, la période transitoire et la récupération des données.",
  },
] as const;

export default function OutilsIndexPage() {
  return (
    <>
      <section className="px-6 pb-8 pt-12 sm:pt-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-mk-accent">Outils</p>
          <h1 className="mt-3 text-[1.85rem] font-semibold tracking-tight sm:text-4xl">
            Chiffrer le trou. Rédiger les touches.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-mk-muted sm:text-lg">
            {outilsHubIntro()}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-16">
        <div className="grid gap-4">
          {TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="rounded-2xl bg-white p-5 ring-1 ring-mk-border transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-28px_rgba(60,30,8,0.4)] sm:p-6"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mk-accent">
                {tool.eyebrow}
              </p>
              <h2 className="mt-2 text-lg font-semibold tracking-tight">{tool.title}</h2>
              <p className="mt-2 text-[15px] leading-7 text-mk-muted">{tool.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <MarketingCta />
    </>
  );
}
