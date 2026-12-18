import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SITE_ORIGIN = "https://kaanipek.net.tr";
const corsHeaders = {
  "Access-Control-Allow-Origin": SITE_ORIGIN,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

async function sha256(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  if (origin && origin !== SITE_ORIGIN) return new Response("Forbidden origin", { status: 403 });
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) return json({ error: "Server configuration is incomplete." }, 500);

    // The gateway validates the project API key. Bound the actual body bytes
    // as Content-Length may be absent or misleading on streamed requests.
    const rawBody = await req.text();
    if (new TextEncoder().encode(rawBody).byteLength > 12_000) {
      return json({ error: "Request too large." }, 413);
    }

    let body: Record<string, unknown>;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return json({ error: "Invalid JSON body." }, 400);
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return json({ error: "Invalid request body." }, 400);
    }
    const action = String(body?.action || "");
    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Supabase's Cloudflare edge supplies this header; do not trust arbitrary
    // X-Forwarded-For / X-Real-IP values supplied by the browser.
    const clientIp = req.headers.get("cf-connecting-ip");
    if (!clientIp) return json({ error: "Client address could not be verified." }, 503);
    const ipHash = await sha256(serviceRoleKey + ":ip:create:" + clientIp);

    if (action === "create") {
      const name = String(body?.p_name || "").trim();
      const email = String(body?.p_email || "").trim().toLowerCase();
      const category = String(body?.p_category || "");
      const priority = String(body?.p_priority || "");
      const message = String(body?.p_message || "").trim();
      const botField = String(body?.p_bot_field || "").trim();
      if (botField.length > 0) return json({ error: "Invalid submission." }, 400);

      if (name.length < 2 || name.length > 120 || email.length > 254 ||
          !/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(email) ||
          message.length < 5 || message.length > 5000 ||
          !["internship", "collaboration", "technical", "general"].includes(category) ||
          !["normal", "high", "low"].includes(priority)) {
        return json({ error: "Invalid ticket data." }, 400);
      }

      const [ipLimit, emailLimit] = await Promise.all([
        admin.rpc("consume_ticket_rate_limit", { p_ip_hash: ipHash, p_max_requests: 5, p_window_seconds: 900 }),
        admin.rpc("consume_ticket_rate_limit", {
          p_ip_hash: await sha256(serviceRoleKey + ":email:" + email),
          p_max_requests: 3,
          p_window_seconds: 3600,
        }),
      ]);
      if (ipLimit.error || emailLimit.error) {
        console.error("Ticket rate limiter failed:", ipLimit.error?.message || emailLimit.error?.message);
        return json({ error: "Ticket service is temporarily unavailable." }, 503);
      }
      if (ipLimit.data !== true || emailLimit.data !== true) {
        return json({ error: "Too many requests. Please try again later." }, 429);
      }

      const ticketNumber = "VKI-" + new Date().getUTCFullYear() + "-" +
        crypto.randomUUID().replaceAll("-", "").toUpperCase();
      const { error } = await admin.from("tickets").insert({
        ticket_number: ticketNumber, name, email, category, priority, message,
      });
      if (error) {
        console.error("Ticket insert failed:", error.message);
        return json({ error: "Ticket could not be saved." }, 500);
      }
      return json({ ticket_number: ticketNumber });
    }

    if (action === "status") {
      const ticketNumber = String(body?.p_ticket_number || "").trim().replace(/^#/, "").toUpperCase();
      if (!/^VKI-\d{4}-[A-F0-9]{32}$/.test(ticketNumber)) {
        return json({ error: "Invalid ticket reference." }, 400);
      }
      const statusLimit = await admin.rpc("consume_ticket_rate_limit", {
        p_ip_hash: await sha256(serviceRoleKey + ":ip:status:" + clientIp), p_max_requests: 30, p_window_seconds: 900,
      });
      if (statusLimit.error) return json({ error: "Status service is temporarily unavailable." }, 503);
      if (statusLimit.data !== true) return json({ error: "Too many requests. Please try again later." }, 429);

      const { data, error } = await admin.from("tickets")
        .select("ticket_number,status,created_at")
        .eq("ticket_number", ticketNumber)
        .maybeSingle();
      if (error) {
        console.error("Ticket status lookup failed:", error.message);
        return json({ error: "Status lookup failed." }, 500);
      }
      return json(data ? [data] : []);
    }

    return json({ error: "Unknown action." }, 400);
  } catch (error) {
    console.error("Ticket endpoint failed:", error);
    return json({ error: "Ticket request failed." }, 500);
  }
});