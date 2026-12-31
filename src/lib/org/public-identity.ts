import { appUrl } from "@/lib/prospect/access";

/**
 * Boutiques qui montrent leur propre nom à leurs clients. Liste volontairement
 * dans le code : l'adresse d'expéditeur doit être un domaine vérifié chez Resend,
 * un marchand ne doit pas pouvoir la choisir lui-même.
 */
export const PUBLIC_IDENTITIES: Record<string, { baseUrl: string; from: string; site: string; sharing?: boolean; mutedEmails?: string[] }> = {
  // Quickly International
  "6449ca2d-9556-42fc-9ac6-b9de0bf5b6f6": {
    baseUrl: "https://devis.quickly-int.com",
    from: "Quickly International <devis@quickly-int.com>",
    site: "https://quickly-int.com",
    // Pas de « Partager pour validation » sur la page de suivi.
    sharing: false,
    // Quickly suit ses devis dans WordPress, que QuoteBuilder ne voit pas :
    // pas de relance automatique aux clients, seulement la confirmation.
    mutedEmails: ["prospect_reassure", "prospect_photo", "prospect_followup"],
  },
};

/** Adresse de base des liens envoyés aux clients d'une boutique. */
export function publicBaseUrl(organizationId: string) {
  return PUBLIC_IDENTITIES[organizationId]?.baseUrl ?? appUrl();
}

/** Expéditeur des e-mails envoyés aux clients. Sans réglage, celui de la plateforme. */
export function prospectSender(organizationId: string) {
  return PUBLIC_IDENTITIES[organizationId]?.from;
}

/** E-mail automatique que la boutique a coupé. */
export function isMutedEmail(organizationId: string, templateKind: string) {
  return PUBLIC_IDENTITIES[organizationId]?.mutedEmails?.includes(templateKind) ?? false;
}
