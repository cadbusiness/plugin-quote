import { createElement } from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { QuotePdf } from "@/lib/pdf/quote-pdf";
import type { QuestionMeta } from "@/lib/crm/answers";
import type { Tables } from "@/lib/db/database.types";
import type { Answers } from "@/lib/wizard/types";
import { resolveSalesName } from "@/lib/org/sales-identity";

/** Logo de la marque (branding.logoUrl, PNG ou JPG). Sans logo lisible, le PDF écrit le nom. */
async function loadLogo(branding: Tables<"organizations">["branding"]): Promise<string | null> {
  if (!branding || typeof branding !== "object" || Array.isArray(branding)) return null;
  const url = branding.logoUrl;
  if (typeof url !== "string" || !url.startsWith("https://")) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const type = res.headers.get("content-type")?.split(";")[0] ?? "";
    if (!res.ok || !/^image\/(png|jpe?g)$/.test(type)) return null;
    const data = Buffer.from(await res.arrayBuffer());
    if (data.length > 1_000_000) return null;
    return `data:${type};base64,${data.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function renderQuotePdf(input: {
  organization: Tables<"organizations">;
  configurator: Tables<"configurators">;
  quote: Tables<"quotes">;
  items: {
    name: string;
    quantity: number;
    options: Record<string, string>;
    priceMin: number | null;
    priceMax: number | null;
    currency?: string | null;
  }[];
  answers: Answers;
  suggestionName: string;
  priceMin: number | null;
  priceMax: number | null;
  currency?: string | null;
  questions?: QuestionMeta[];
}) {
  const logo = await loadLogo(input.organization.branding);
  return renderToBuffer(
    createElement(QuotePdf, {
      logo,
      date: new Date(input.quote.created_at).toLocaleDateString("fr-FR", {
        dateStyle: "long",
        timeZone: "Europe/Brussels",
      }),
      organizationName: input.organization.name,
      salesName: resolveSalesName(input.organization.sales_name, input.organization.name),
      salesEmail: input.organization.sales_email,
      salesPhone: input.organization.sales_phone,
      configuratorName: input.configurator.name,
      contactName: input.quote.contact_name,
      contactEmail: input.quote.contact_email ?? "",
      contactCompany: input.quote.contact_company,
      answers: input.answers,
      items: input.items,
      suggestionName: input.suggestionName,
      priceMin: input.priceMin,
      priceMax: input.priceMax,
      currency: input.currency,
      questions: input.questions,
    }) as Parameters<typeof renderToBuffer>[0],
  );
}
