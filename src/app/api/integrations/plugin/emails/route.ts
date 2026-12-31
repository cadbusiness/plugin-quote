import { NextResponse } from "next/server";
import type { Json } from "@/lib/db/database.types";
import { authenticatePlugin, unauthorized } from "@/lib/integrations/plugin";
import { emailSettings, mutedEmails, mutedFromInput } from "@/lib/org/email-switches";
import { createServiceClient } from "@/lib/supabase/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function loadBranding(organizationId: string) {
  const { data, error } = await createServiceClient()
    .from("organizations")
    .select("branding")
    .eq("id", organizationId)
    .single();
  if (error || !data) throw new Error(error?.message ?? "Boutique introuvable");
  const branding = data.branding;
  return branding && typeof branding === "object" && !Array.isArray(branding) ? branding : {};
}

/** E-mails automatiques de la boutique, pour la page du plugin WordPress. */
export async function GET(req: Request) {
  const row = await authenticatePlugin(req);
  if (!row) return unauthorized();
  const branding = await loadBranding(row.organization_id);
  return NextResponse.json({ emails: emailSettings(row.organization_id, branding) });
}

/** Corps : { enabled: { prospect_confirm: true, ... } }. */
export async function POST(req: Request) {
  const row = await authenticatePlugin(req);
  if (!row) return unauthorized();
  const body = (await req.json().catch(() => null)) as { enabled?: unknown } | null;
  if (!body?.enabled || typeof body.enabled !== "object") {
    return NextResponse.json({ error: "Réglage manquant" }, { status: 400 });
  }
  const branding = await loadBranding(row.organization_id);
  const next = {
    ...branding,
    mutedEmails: mutedFromInput(mutedEmails(row.organization_id, branding), body.enabled),
  };
  const { error } = await createServiceClient()
    .from("organizations")
    .update({ branding: next as Json })
    .eq("id", row.organization_id);
  if (error) return NextResponse.json({ error: "Enregistrement impossible" }, { status: 500 });
  return NextResponse.json({ emails: emailSettings(row.organization_id, next) });
}
