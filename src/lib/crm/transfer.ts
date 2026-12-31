import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/db/database.types";
import type { Answers } from "@/lib/wizard/types";
import { formatItemOptions, labelAnswers } from "@/lib/crm/answers";
import { buildTransferEmail, TRANSFER_STATUS } from "@/lib/crm/transfer-email";
import { sendTemplateEmail } from "@/lib/email/send";
import { prospectSender } from "@/lib/org/public-identity";
import { renderQuotePdf } from "@/lib/pdf/render";
import { displayedQuoteRange, readQuotePrice, resolveDisplayCurrency } from "@/lib/quotes/price-range";
import { loadConfiguratorQuestionMeta } from "@/lib/quotes/question-meta";

const FILE_LINK_SECONDS = 7 * 24 * 3600;

/** Envoie la demande (texte et PDF) au partenaire. Lève une erreur si l'e-mail ne part pas. */
export async function sendQuoteTransfer(
  supabase: SupabaseClient<Database>,
  input: {
    organizationId: string;
    quoteId: string;
    to: string;
    partnerName: string;
    message: string;
    replyTo: string | null;
  },
) {
  const { data: quote } = await supabase
    .from("quotes")
    .select("*")
    .eq("id", input.quoteId)
    .eq("organization_id", input.organizationId)
    .maybeSingle();
  if (!quote) throw new Error("Demande introuvable");

  const [{ data: org }, { data: configurator }, { data: items }, { data: files }] = await Promise.all([
    supabase.from("organizations").select("*").eq("id", input.organizationId).single(),
    supabase.from("configurators").select("*").eq("id", quote.configurator_id).single(),
    supabase.from("quote_items").select("*").eq("quote_id", quote.id),
    supabase.from("quote_files").select("*").eq("quote_id", quote.id),
  ]);
  if (!org || !configurator) throw new Error("Demande incomplète");

  const questions = await loadConfiguratorQuestionMeta(supabase, configurator.id);
  const answers = (quote.answers ?? {}) as unknown as Answers;
  const stored = readQuotePrice(quote.extracted_params);
  const headline = displayedQuoteRange({ stored, lines: items ?? [] });
  const currency = stored?.currency || resolveDisplayCurrency([]);

  const pdf = await renderQuotePdf({
    organization: org,
    configurator,
    quote,
    items: (items ?? []).map((item) => ({
      name: item.name,
      quantity: item.quantity,
      options: (item.options ?? {}) as Record<string, string>,
      priceMin: item.price_min,
      priceMax: item.price_max,
    })),
    answers,
    suggestionName: "",
    priceMin: headline.min,
    priceMax: headline.max,
    currency,
    questions,
  });

  const paths = (files ?? []).map((file) => file.storage_path);
  const signed = paths.length
    ? (await supabase.storage.from("quote-uploads").createSignedUrls(paths, FILE_LINK_SECONDS)).data ?? []
    : [];

  const mail = buildTransferEmail({
    organizationName: org.name,
    partnerName: input.partnerName,
    message: input.message,
    contact: {
      name: quote.contact_name,
      company: quote.contact_company,
      email: quote.contact_email,
      phone: quote.contact_phone,
    },
    items: (items ?? []).map((item) => ({
      name: item.name,
      quantity: item.quantity,
      options: formatItemOptions(item.options),
    })),
    answers: labelAnswers(answers, questions),
    files: signed.flatMap((row, index) =>
      row.signedUrl ? [{ name: files![index].storage_path.split("/").pop() ?? "Fichier", url: row.signedUrl }] : [],
    ),
  });

  await sendTemplateEmail({
    from: prospectSender(input.organizationId),
    to: input.to,
    replyTo: input.replyTo,
    subject: mail.subject,
    body: mail.body,
    attachments: [{ filename: "demande-de-devis.pdf", content: pdf }],
  });
}

/** Statut « Transmise » de la boutique, créé au premier envoi. */
export async function ensureTransferStatus(supabase: SupabaseClient<Database>, organizationId: string) {
  const { error } = await supabase.from("quote_statuses").upsert(
    { organization_id: organizationId, ...TRANSFER_STATUS, position: 6, is_default: false, is_closed: false },
    { onConflict: "organization_id,slug", ignoreDuplicates: true },
  );
  if (error) throw new Error(error.message);
  const { data } = await supabase
    .from("quote_statuses")
    .select("id")
    .eq("organization_id", organizationId)
    .eq("slug", TRANSFER_STATUS.slug)
    .single();
  return data?.id ?? null;
}
