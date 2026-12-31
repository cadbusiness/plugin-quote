export const TRANSFER_STATUS = { slug: "forwarded", label: "Transmise", color: "#0f766e" };

export type TransferEmailInput = {
  organizationName: string;
  partnerName: string;
  message: string;
  contact: { name: string | null; company: string | null; email: string | null; phone: string | null };
  items: { name: string; quantity: number; options: string | null }[];
  answers: { label: string; value: string }[];
  files: { name: string; url: string }[];
};

export function isEmail(value: string) {
  return value.length <= 254 && /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(value);
}

/** E-mail texte envoyé au partenaire : tout ce qu'il faut pour traiter la demande sans compte. */
export function buildTransferEmail(input: TransferEmailInput) {
  const { contact } = input;
  const who = contact.company || contact.name || "un client";
  const lines = [
    input.partnerName ? `Bonjour ${input.partnerName},` : "Bonjour,",
    "",
    `${input.organizationName} vous transmet une demande de devis.`,
  ];
  if (input.message) lines.push("", input.message);
  lines.push("", "CLIENT");
  for (const [label, value] of [
    ["Nom", contact.name],
    ["Société", contact.company],
    ["E-mail", contact.email],
    ["Téléphone", contact.phone],
  ] as const) {
    if (value) lines.push(`${label} : ${value}`);
  }
  if (input.items.length) {
    lines.push("", "PRODUITS DEMANDÉS");
    for (const item of input.items) {
      lines.push(`${item.quantity} x ${item.name}${item.options ? ` (${item.options})` : ""}`);
    }
  }
  if (input.answers.length) {
    lines.push("", "PRÉCISIONS");
    for (const answer of input.answers) lines.push(`${answer.label} : ${answer.value}`);
  }
  if (input.files.length) {
    lines.push("", "FICHIERS DU CLIENT (liens valables 7 jours)");
    for (const file of input.files) lines.push(`${file.name} : ${file.url}`);
  }
  lines.push("", "Le récapitulatif est joint en PDF.");
  return { subject: `Demande de devis transmise, ${who}`, body: lines.join("\n") };
}
