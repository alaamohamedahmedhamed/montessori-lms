import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json();
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const waWebhook = body.whatsappWebhookUrl || Deno.env.get("WHATSAPP_WEBHOOK_URL");
    let emailSent = false;
    let waSent = false;

    if (resendKey && body.recipientEmail) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: Deno.env.get("FROM_EMAIL") || "Montessori LMS <onboarding@resend.dev>",
          to: [body.recipientEmail],
          subject: body.subject || "إشعار من منصة منتسوري",
          html: `<div dir="rtl" style="font-family:sans-serif"><h3>${body.subject || ""}</h3><p>${body.message || ""}</p></div>`,
        }),
      });
      emailSent = r.ok;
    }

    if (waWebhook) {
      const w = await fetch(waWebhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: body.recipientPhone,
          subject: body.subject,
          message: body.message,
          event: body.event,
        }),
      });
      waSent = w.ok;
    }

    return new Response(
      JSON.stringify({ status: emailSent || waSent ? "sent" : "queued_no_provider", emailSent, waSent }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 400, headers: corsHeaders });
  }
});