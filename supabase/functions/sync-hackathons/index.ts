import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type Platform = "unstop" | "devpost";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") ?? "https://eluntra.vercel.app",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-sync-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const respond = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

/**
 * Provider adapters must only be implemented after Eluntra has documented,
 * authorised access to the provider's listings.
 */
async function fetchProviderListings(platform: Platform): Promise<never> {
  throw new Error(
    `The ${platform} connector is not configured. Add an authorised API, partner feed, or licensed provider before enabling sync.`,
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond({ error: "Method not allowed" }, 405);

  const expectedSecret = Deno.env.get("SYNC_HACKATHONS_SECRET");
  const suppliedSecret = req.headers.get("x-sync-secret");
  if (!expectedSecret || !suppliedSecret || suppliedSecret !== expectedSecret) {
    return respond({ error: "Unauthorized sync request." }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceRoleKey) {
    return respond({ error: "Supabase server configuration is incomplete." }, 503);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const requestedPlatform = (await req.json().catch(() => ({})))?.platform as Platform | undefined;
  const platforms: Platform[] = requestedPlatform
    ? [requestedPlatform]
    : ["unstop", "devpost"];

  if (platforms.some((platform) => !["unstop", "devpost"].includes(platform))) {
    return respond({ error: "Unsupported platform." }, 400);
  }

  const results = [];

  for (const platform of platforms) {
    const { data: config, error: configError } = await admin
      .from("hackathon_source_configs")
      .select("enabled, access_method, permission_reference, permission_verified_at")
      .eq("platform", platform)
      .maybeSingle();

    if (configError) {
      console.error("Could not read source configuration:", configError);
      results.push({ platform, status: "failed", error: "Could not read source configuration." });
      continue;
    }

    if (!config?.enabled) {
      results.push({ platform, status: "skipped", reason: "Source is disabled." });
      continue;
    }

    if (!config.access_method || !config.permission_reference || !config.permission_verified_at) {
      results.push({ platform, status: "skipped", reason: "Authorised source access has not been verified." });
      continue;
    }

    const { data: run, error: runError } = await admin
      .from("hackathon_sync_runs")
      .insert({ platform, status: "running" })
      .select("id")
      .single();

    if (runError || !run) {
      console.error("Could not create sync run:", runError);
      results.push({ platform, status: "failed", error: "Could not create sync run." });
      continue;
    }

    try {
      // Intentionally fails closed until a permitted provider adapter is added.
      await fetchProviderListings(platform);
      results.push({ platform, status: "success" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Provider sync is not configured.";
      await admin
        .from("hackathon_sync_runs")
        .update({
          status: "failed",
          error_message: message.slice(0, 1000),
          finished_at: new Date().toISOString(),
        })
        .eq("id", run.id);

      results.push({ platform, status: "not_configured", reason: message });
    }
  }

  return respond({
    message: "Hackathon sync check completed. No external listings were fetched unless an authorised provider adapter is configured.",
    results,
  });
});
