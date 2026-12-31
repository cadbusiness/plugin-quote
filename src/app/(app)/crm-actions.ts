"use server";

import { prospectSender, publicBaseUrl } from "@/lib/org/public-identity";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/service";
import { getOrgContext, isAdminRole } from "@/lib/auth/org";
import { logActivity, notifyUser } from "@/lib/crm/activity";
import { sendTemplateEmail } from "@/lib/email/send";
import { loadSalesIdentity } from "@/lib/org/sales-identity";
import { getAppUrl } from "@/lib/supabase/env";
import { ensureTransferStatus, sendQuoteTransfer } from "@/lib/crm/transfer";
import { isEmail } from "@/lib/crm/transfer-email";
import { exitActiveQuoteRuns, startWorkflows } from "@/lib/workflows/engine";
import { mergeOrgGtm, normalizeGaId, normalizeGtmId } from "@/lib/funnels/tracking";

export async function changeQuoteStatus(quoteId: string, statusId: string) {
  const ctx = await getOrgContext();
  if (!ctx) redirect("/onboarding");
  const supabase = await createClient();
  const { data: status } = await supabase
    .from("quote_statuses")
    .select("*")
    .eq("id", statusId)
    .eq("organization_id", ctx.organization.id)
    .maybeSingle();
  if (!status) return;
  const { data: current } = await supabase
    .from("quotes")
    .select("status_id, status, gclid, gbraid, wbraid, created_at")
    .eq("id", quoteId)
    .eq("organization_id", ctx.organization.id)
    .maybeSingle();
  if (!current || current.status_id === status.id) return;
  let fromLabel = current.status;
  if (current.status_id) {
    const { data: previous } = await supabase
      .from("quote_statuses")
      .select("label")
      .eq("id", current.status_id)
      .maybeSingle();
    if (previous?.label) fromLabel = previous.label;
  }
  await supabase
    .from("quotes")
    .update({ status_id: status.id, status: status.slug })
    .eq("id", quoteId)
    .eq("organization_id", ctx.organization.id);
  await logActivity(supabase, {
    organizationId: ctx.organization.id,
    quoteId,
    actorId: ctx.userId,
    type: "status_changed",
    payload: { from: fromLabel, status: status.slug, label: status.label },
  });
  try {
    if (status.is_closed) {
      await exitActiveQuoteRuns(ctx.organization.id, quoteId);
    }
    await startWorkflows({
      triggerType: "quote.status_changed",
      organizationId: ctx.organization.id,
      subjectType: "quote",
      subjectId: quoteId,
      statusSlug: status.slug,
    });
  } catch (error) {
    console.error("Workflow status trigger failed", error);
  }
  if (status.slug === "won") {
    try {
      const { reportAdsConversion } = await import("@/lib/ads/sync");
      await reportAdsConversion({
        supabase,
        organizationId: ctx.organization.id,
        quoteId,
        kind: "won",
        gclid: current.gclid,
        gbraid: current.gbraid,
        wbraid: current.wbraid,
        occurredAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Ads won conversion failed", error);
    }
  }
  revalidatePath("/devis");
  revalidatePath(`/devis/${quoteId}`);
}

async function syncPrimaryAssignee(
  supabase: Awaited<ReturnType<typeof createClient>>,
  orgId: string,
  quoteId: string,
) {
  const { data: rows } = await supabase
    .from("quote_assignees")
    .select("user_id")
    .eq("quote_id", quoteId)
    .order("created_at", { ascending: true });
  await supabase
    .from("quotes")
    .update({ assigned_to: rows?.[0]?.user_id ?? null })
    .eq("id", quoteId)
    .eq("organization_id", orgId);
  return rows ?? [];
}

export async function toggleQuoteAssignee(quoteId: string, userId: string, on: boolean) {
  const ctx = await getOrgContext();
  if (!ctx) redirect("/onboarding");
  if (!userId) return;
  const supabase = await createClient();
  const { data: quote } = await supabase
    .from("quotes")
    .select("id, contact_name, organization_id")
    .eq("id", quoteId)
    .eq("organization_id", ctx.organization.id)
    .maybeSingle();
  if (!quote) return;
  if (on) {
    await supabase.from("quote_assignees").upsert({
      quote_id: quoteId,
      user_id: userId,
      organization_id: ctx.organization.id,
    });
    await notifyUser(supabase, {
      organizationId: ctx.organization.id,
      userId,
      quoteId,
      type: "assigned",
      body: `Demande assignée : ${quote.contact_name ?? "prospect"}`,
    });
    const { data: member } = await supabase
      .from("memberships")
      .select("invited_email")
      .eq("organization_id", ctx.organization.id)
      .eq("user_id", userId)
      .maybeSingle();
    if (member?.invited_email) {
      await sendTemplateEmail({
        to: member.invited_email,
        subject: `Demande assignée, ${quote.contact_name ?? "prospect"}`,
        body: `Une demande vous a été assignée : ${quote.contact_name ?? "prospect"}.\n${getAppUrl()}/devis/${quoteId}`,
      });
    }
  } else {
    await supabase.from("quote_assignees").delete().eq("quote_id", quoteId).eq("user_id", userId);
  }
  const rows = await syncPrimaryAssignee(supabase, ctx.organization.id, quoteId);
  const { data: members } = await supabase
    .from("memberships")
    .select("user_id, invited_email, role")
    .eq("organization_id", ctx.organization.id)
    .eq("status", "active");
  const labels = rows.map((row) => {
    const member = (members ?? []).find((item) => item.user_id === row.user_id);
    return member?.invited_email || (member?.role === "owner" ? "Propriétaire" : member?.role === "admin" ? "Admin" : "Commercial");
  });
  await logActivity(supabase, {
    organizationId: ctx.organization.id,
    quoteId,
    actorId: ctx.userId,
    type: "assigned",
    payload: { assigned_to: rows[0]?.user_id ?? null, labels },
  });
  revalidatePath("/devis");
  revalidatePath(`/devis/${quoteId}`);
}

export async function logQuoteCall(quoteId: string, note: string) {
  const ctx = await getOrgContext();
  if (!ctx) redirect("/onboarding");
  const supabase = await createClient();
  const { data: quote } = await supabase
    .from("quotes")
    .select("id, contact_phone")
    .eq("id", quoteId)
    .eq("organization_id", ctx.organization.id)
    .maybeSingle();
  if (!quote) return;
  await logActivity(supabase, {
    organizationId: ctx.organization.id,
    quoteId,
    actorId: ctx.userId,
    type: "call_logged",
    payload: { note: note.trim(), phone: quote.contact_phone },
  });
  revalidatePath(`/devis/${quoteId}`);
}

export async function addQuoteNote(quoteId: string, content: string) {
  const ctx = await getOrgContext();
  if (!ctx) redirect("/onboarding");
  const trimmed = content.trim();
  if (!trimmed) return;
  const supabase = await createClient();
  await supabase.from("quote_notes").insert({
    organization_id: ctx.organization.id,
    quote_id: quoteId,
    author_id: ctx.userId,
    content: trimmed,
  });
  await logActivity(supabase, {
    organizationId: ctx.organization.id,
    quoteId,
    actorId: ctx.userId,
    type: "note_added",
  });
  revalidatePath(`/devis/${quoteId}`);
}

export async function replyToProspect(quoteId: string, content: string) {
  const ctx = await getOrgContext();
  if (!ctx) redirect("/onboarding");
  const trimmed = content.trim();
  if (!trimmed) return;
  const supabase = await createClient();
  const { data: quote } = await supabase
    .from("quotes")
    .select("id, contact_email, contact_name")
    .eq("id", quoteId)
    .eq("organization_id", ctx.organization.id)
    .maybeSingle();
  if (!quote) return;
  await supabase.from("prospect_messages").insert({
    organization_id: ctx.organization.id,
    quote_id: quoteId,
    sender: "team",
    content: trimmed,
  });
  await logActivity(supabase, {
    organizationId: ctx.organization.id,
    quoteId,
    actorId: ctx.userId,
    type: "message_sent",
  });
  if (quote.contact_email) {
    const { data: access } = await supabase
      .from("prospect_access")
      .select("token")
      .eq("quote_id", quoteId)
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();
    const suivi = access ? `${publicBaseUrl(ctx.organization.id)}/suivi/${access.token}` : "";
    const sales = await loadSalesIdentity(supabase, ctx.organization.id);
    await sendTemplateEmail({
      from: prospectSender(ctx.organization.id),
      to: quote.contact_email,
      replyTo: sales.email,
      subject: `Message, ${ctx.organization.name}`,
      body: suivi ? `${trimmed}\n\nRépondre : ${suivi}` : trimmed,
    });
  }
  revalidatePath(`/devis/${quoteId}`);
}

export async function changeQuoteStatusForm(quoteId: string, formData: FormData) {
  await changeQuoteStatus(quoteId, String(formData.get("status_id") ?? ""));
}

export async function toggleQuoteAssigneeForm(quoteId: string, formData: FormData) {
  await toggleQuoteAssignee(quoteId, String(formData.get("user_id") ?? ""), formData.get("on") === "1");
}

export async function logQuoteCallForm(quoteId: string, formData: FormData) {
  await logQuoteCall(quoteId, String(formData.get("note") ?? ""));
}

export async function addQuoteNoteForm(quoteId: string, formData: FormData) {
  await addQuoteNote(quoteId, String(formData.get("content") ?? ""));
}

export async function replyToProspectForm(quoteId: string, formData: FormData) {
  await replyToProspect(quoteId, String(formData.get("content") ?? ""));
}

export async function inviteQuoteCollaborator(
  quoteId: string,
  input: { name: string; email: string; role: string },
) {
  const ctx = await getOrgContext();
  if (!ctx) redirect("/onboarding");
  const supabase = await createClient();
  const { data: quote } = await supabase
    .from("quotes")
    .select("id, contact_name, contact_company, organization_id")
    .eq("id", quoteId)
    .eq("organization_id", ctx.organization.id)
    .maybeSingle();
  if (!quote) return { error: "Demande introuvable" };
  const role = ["finance", "technical", "buyer", "other"].includes(input.role)
    ? (input.role as "finance" | "technical" | "buyer" | "other")
    : "finance";
  try {
    const { inviteCollaborator } = await import("@/lib/prospect/collaborators");
    await inviteCollaborator({
      organizationId: ctx.organization.id,
      quoteId,
      email: input.email,
      name: input.name,
      role,
      invitedBy: "sales",
      invitedByUserId: ctx.userId,
      contactName: quote.contact_name,
      contactCompany: quote.contact_company,
      notifyAssignees: false,
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Invitation impossible" };
  }
  revalidatePath("/devis");
  revalidatePath(`/devis/${quoteId}`);
  return { ok: true as const };
}

export async function revokeQuoteCollaborator(quoteId: string, collaboratorId: string) {
  const ctx = await getOrgContext();
  if (!ctx) redirect("/onboarding");
  const supabase = await createClient();
  const { data: quote } = await supabase
    .from("quotes")
    .select("id")
    .eq("id", quoteId)
    .eq("organization_id", ctx.organization.id)
    .maybeSingle();
  if (!quote) return;
  const { revokeCollaborator } = await import("@/lib/prospect/collaborators");
  await revokeCollaborator({
    organizationId: ctx.organization.id,
    quoteId,
    collaboratorId,
  });
  revalidatePath("/devis");
  revalidatePath(`/devis/${quoteId}`);
}

export async function saveOrgTracking(formData: FormData) {
  const ctx = await getOrgContext();
  if (!ctx) redirect("/onboarding");
  if (!isAdminRole(ctx.role)) redirect("/devis");
  const ga = normalizeGaId(String(formData.get("ga_measurement_id") ?? ""));
  const gtm = normalizeGtmId(String(formData.get("gtm_container_id") ?? ""));
  if (ga == null) redirect("/stats?tab=suivi&error=ga");
  if (gtm == null) redirect("/stats?tab=suivi&error=gtm");
  const supabase = await createClient();
  await supabase
    .from("organizations")
    .update({
      ga_measurement_id: ga || null,
      branding: mergeOrgGtm(ctx.organization.branding, gtm),
    })
    .eq("id", ctx.organization.id);
  revalidatePath("/stats");
  revalidatePath("/funnels");
  redirect("/stats?tab=suivi");
}

export async function markNotificationsRead() {
  const ctx = await getOrgContext();
  if (!ctx) return;
  const supabase = await createClient();
  await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", ctx.userId)
    .is("read_at", null);
  revalidatePath("/", "layout");
}


export async function eraseContactData(formData: FormData) {
  const ctx = await getOrgContext();
  if (!ctx) redirect("/onboarding");
  if (!isAdminRole(ctx.role)) redirect("/devis");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email.includes("@")) redirect("/parametres?privacy=invalid");
  const { eraseContactByEmail } = await import("@/lib/privacy/erase-contact");
  const supabase = createServiceClient();
  try {
    const result = await eraseContactByEmail(supabase, {
      organizationId: ctx.organization.id,
      email,
      actorId: ctx.userId,
    });
    revalidatePath("/devis");
    revalidatePath("/parametres");
    redirect(`/parametres?privacy=ok&quotes=${result.quotes}`);
  } catch (error) {
    console.error("eraseContactData", error);
    redirect("/parametres?privacy=error");
  }
}

export type TransferState = { error?: string; sentTo?: string } | null;

export async function transferQuote(quoteId: string, _prev: TransferState, formData: FormData): Promise<TransferState> {
  const ctx = await getOrgContext();
  if (!ctx) redirect("/onboarding");
  const to = String(formData.get("email") ?? "").trim().toLowerCase();
  const partnerName = String(formData.get("name") ?? "").trim().slice(0, 80);
  const message = String(formData.get("message") ?? "").trim().slice(0, 2000);
  if (!isEmail(to)) return { error: "Adresse e-mail invalide." };
  if (!process.env.RESEND_API_KEY?.trim()) return { error: "L’envoi d’e-mails n’est pas configuré." };

  const supabase = await createClient();
  const sales = await loadSalesIdentity(supabase, ctx.organization.id);
  try {
    await sendQuoteTransfer(supabase, {
      organizationId: ctx.organization.id,
      quoteId,
      to,
      partnerName,
      message,
      replyTo: ctx.email ?? sales.email ?? null,
    });
  } catch (error) {
    console.error("Quote transfer failed", error);
    return { error: "L’e-mail n’est pas parti. Réessayez." };
  }

  await logActivity(supabase, {
    organizationId: ctx.organization.id,
    quoteId,
    actorId: ctx.userId,
    type: "email_sent",
    payload: { kind: "transfer", to, name: partnerName },
  });
  try {
    // La création du statut demande les droits de service : un commercial peut transmettre.
    const statusId = await ensureTransferStatus(createServiceClient(), ctx.organization.id);
    if (statusId) await changeQuoteStatus(quoteId, statusId);
    // Le partenaire reprend la demande : les relances automatiques s'arrêtent.
    await exitActiveQuoteRuns(ctx.organization.id, quoteId);
  } catch (error) {
    console.error("Quote transfer status failed", error);
  }
  revalidatePath("/devis");
  revalidatePath(`/devis/${quoteId}`);
  return { sentTo: to };
}
