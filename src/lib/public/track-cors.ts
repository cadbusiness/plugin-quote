import { canonicalOrigin, matchingAllowedOrigin, siteAllowedOrigins } from "@/lib/integrations/public-site-quote";
import { createServiceClient } from "@/lib/supabase/service";

export type ShopOriginRow = { store_domain: string; allowed_origins: string[] | null };

async function loadShopOrigins(): Promise<ShopOriginRow[]> {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("catalog_connections")
    .select("store_domain, allowed_origins")
    .neq("status", "disabled");
  return data ?? [];
}

/**
 * CORS for POST /api/public/track.
 * Plugin pages use `navigator.sendBeacon` with a JSON body: the browser then
 * sends credentials and rejects `*`. Only connected shops get their exact
 * origin with Allow-Credentials. Everyone else keeps `*`, without credentials.
 */
export async function trackCorsHeaders(
  requestOrigin: string | null,
  load: () => Promise<ShopOriginRow[]> = loadShopOrigins,
) {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    Vary: "Origin",
  };
  if (!requestOrigin || !canonicalOrigin(requestOrigin)) return headers;
  const allowed = (await load()).flatMap((row) => siteAllowedOrigins(row.store_domain, row.allowed_origins));
  const origin = matchingAllowedOrigin(requestOrigin, allowed);
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Credentials"] = "true";
  }
  return headers;
}
