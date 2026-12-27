import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/service";
import { resolvePublicConfigurator } from "@/lib/public/session";
import { trackCorsHeaders } from "@/lib/public/track-cors";
import { gateShopCatalogRequest, resolveShopCatalog } from "@/lib/shops/catalog-scope";
import { ANALYTICS_EVENTS } from "@/lib/stats/events";
import { attributionPayload, parseAttribution } from "@/lib/stats/attribution";
import { visitFromRequest, visitPayload } from "@/lib/stats/visit";
import { clientIp, rateLimit, rateLimitResponse } from "@/lib/security/rate-limit";

const ALLOWED = new Set<string>(Object.values(ANALYTICS_EVENTS));

const schema = z.object({
  orgSlug: z.string().min(1),
  configuratorSlug: z.string().min(1).optional(),
  configuratorId: z.string().min(1).optional(),
  shopSlug: z.string().min(1).optional(),
  eventType: z.string().min(1),
  visitorId: z.string().optional(),
  sessionId: z.string().optional(),
  step: z.number().optional(),
  search: z.string().optional(),
  referrer: z.string().optional(),
  landingPath: z.string().optional(),
  title: z.string().max(200).optional(),
});

export async function OPTIONS(req: Request) {
  return new NextResponse(null, { status: 204, headers: await trackCorsHeaders(req.headers.get("origin")) });
}

export async function POST(req: Request) {
  const limited = rateLimit(`track:${clientIp(req)}`, 120, 60000);
  if (!limited.ok) return rateLimitResponse(limited.retryAfterSec);

  const corsHeaders = await trackCorsHeaders(req.headers.get("origin"));
  const cors = (res: NextResponse) => {
    Object.entries(corsHeaders).forEach(([key, value]) => res.headers.set(key, value));
    return res;
  };

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return cors(NextResponse.json({ error: "Payload invalide" }, { status: 400 }));
  }
  if (!ALLOWED.has(parsed.data.eventType)) {
    return cors(NextResponse.json({ error: "Événement inconnu" }, { status: 400 }));
  }
  let resolved: { organizationId: string; configuratorId: string } | null = null;
  if (parsed.data.shopSlug) {
    const gate = gateShopCatalogRequest(await resolveShopCatalog(parsed.data.orgSlug, parsed.data.shopSlug), {
      configuratorId: parsed.data.configuratorId,
      configuratorSlug: parsed.data.configuratorSlug,
    });
    if (!gate.ok) {
      return cors(NextResponse.json({ error: gate.error }, { status: gate.status }));
    }
    resolved = { organizationId: gate.scope.organizationId, configuratorId: gate.scope.configuratorId };
  } else if (parsed.data.configuratorSlug) {
    resolved = await resolvePublicConfigurator(parsed.data.orgSlug, parsed.data.configuratorSlug);
  }
  if (!resolved) {
    return cors(NextResponse.json({ error: "Configurateur introuvable" }, { status: 404 }));
  }
  const attribution = parseAttribution({
    search: parsed.data.search,
    referrer: parsed.data.referrer,
    landingPath: parsed.data.landingPath,
    visitorId: parsed.data.visitorId,
  });
  const visit = visitFromRequest(req);
  const supabase = createServiceClient();
  const { error } = await supabase.from("analytics_events").insert({
    organization_id: resolved.organizationId,
    configurator_id: resolved.configuratorId,
    session_id: parsed.data.sessionId ?? null,
    visitor_id: attribution.visitorId,
    event_type: parsed.data.eventType,
    step: parsed.data.step ?? null,
    payload: {
      ...attributionPayload(attribution),
      ...visitPayload(visit),
      title: parsed.data.title ?? null,
    },
  });
  if (error) {
    console.error("track insert failed", error);
    return cors(NextResponse.json({ error: "Visite non enregistrée" }, { status: 500 }));
  }
  return cors(NextResponse.json({ ok: true }));
}
