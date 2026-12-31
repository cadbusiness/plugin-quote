import { PUBLIC_IDENTITIES } from "@/lib/org/public-identity";

/** E-mails automatiques au client qu'une boutique peut couper depuis le plugin WordPress. */
export const CLIENT_EMAILS = [
  { kind: "prospect_confirm", label: "Confirmation", when: "Dès la demande, avec le PDF" },
  { kind: "prospect_reassure", label: "Message rassurant", when: "Après 24 heures" },
  { kind: "prospect_photo", label: "Demande de photo", when: "Après 2 jours" },
  { kind: "prospect_followup", label: "Relance", when: "Après 3 jours" },
] as const;

const KINDS: string[] = CLIENT_EMAILS.map((email) => email.kind);

/** Choix enregistré par la boutique, sinon le réglage d'origine écrit dans le code. */
export function mutedEmails(organizationId: string, branding: unknown): string[] {
  const stored =
    branding && typeof branding === "object" && !Array.isArray(branding)
      ? (branding as Record<string, unknown>).mutedEmails
      : null;
  const list = Array.isArray(stored) ? stored : (PUBLIC_IDENTITIES[organizationId]?.mutedEmails ?? []);
  return KINDS.filter((kind) => list.includes(kind));
}

export function emailSettings(organizationId: string, branding: unknown) {
  const muted = mutedEmails(organizationId, branding);
  return CLIENT_EMAILS.map((email) => ({ ...email, enabled: !muted.includes(email.kind) }));
}

/** Nouvelle liste à enregistrer : seuls les e-mails explicitement désactivés sont coupés. */
export function mutedFromInput(current: string[], enabled: unknown): string[] {
  if (!enabled || typeof enabled !== "object" || Array.isArray(enabled)) return current;
  const input = enabled as Record<string, unknown>;
  return KINDS.filter((kind) => (typeof input[kind] === "boolean" ? !input[kind] : current.includes(kind)));
}
