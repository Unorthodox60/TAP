import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const DEFAULT_TO_EMAILS = [
  "aryantripathi198@gmail.com",
  "triveniacharprayagraj@gmail.com",
];

const escapeHtml = (value: unknown): string =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return json({ error: "Missing authorization header" }, 401);
    }

    const { orderId } = await req.json().catch(() => ({}));
    if (!orderId || typeof orderId !== "string") {
      return json({ error: "Missing orderId" }, 400);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    if (!supabaseUrl || !supabaseAnonKey) {
      return json({ error: "Supabase env not available" }, 500);
    }

    // User-scoped client so RLS enforces that caller owns this order (or is admin)
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();
    if (userError || !user) {
      return json({ error: "Unauthorized" }, 401);
    }

    const { data: order, error: orderError } = await userClient
      .from("orders")
      .select("*, order_items(*)")
      .eq("id", orderId)
      .single();

    if (orderError || !order) {
      return json({ error: "Order not found or access denied" }, 404);
    }

    const brevoKey = (Deno.env.get("BREVO_API_KEY") ?? "").trim();
    const resendKey = (Deno.env.get("RESEND_API_KEY") ?? "").trim();

    if (!brevoKey && !resendKey) {
      return json({
        ok: false,
        skipped: true,
        reason: "Add BREVO_API_KEY or RESEND_API_KEY in Supabase Edge Function secrets",
      });
    }

    const fromEmail = (
      Deno.env.get("NOTIFY_FROM_EMAIL") ?? "triveniacharprayagraj@gmail.com"
    ).trim();
    const toEmails = (Deno.env.get("NOTIFY_TO_EMAILS") ?? "")
      .split(",")
      .map((e) => e.trim())
      .filter(Boolean);
    const recipients = toEmails.length > 0 ? toEmails : DEFAULT_TO_EMAILS;

    const shortId = order.id.slice(0, 8);
    const addr = order.delivery_address || {};
    const items: Array<Record<string, unknown>> = Array.isArray(order.order_items)
      ? order.order_items
      : [];

    const itemRowsHtml = items
      .map(
        (item) => `
          <tr>
            <td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(item.product_name_hi)} (${escapeHtml(item.weight)})</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${escapeHtml(item.quantity)}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">INR ${Number(item.unit_price) * Number(item.quantity)}</td>
          </tr>
        `
      )
      .join("");

    const subject = `New Order #${shortId} - INR ${order.total_amount} (Triveni Achar)`;
    const htmlContent = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#231F1B;">
        <h2 style="color:#1B4D2E;margin-bottom:4px;">New Order Received!</h2>
        <p style="margin-top:0;color:#666;">Order ID: <strong>#${escapeHtml(shortId)}</strong></p>

        <div style="background:#FDF6E9;border:1px solid #eadcc0;border-radius:10px;padding:14px;margin:16px 0;">
          <p style="margin:4px 0;"><strong>Customer:</strong> ${escapeHtml(addr.name || "Customer")}</p>
          <p style="margin:4px 0;"><strong>Phone:</strong> ${escapeHtml(order.phone || addr.phone || "-")}</p>
          <p style="margin:4px 0;"><strong>Email:</strong> ${escapeHtml(user.email || "-")}</p>
          <p style="margin:4px 0;"><strong>Address:</strong> ${escapeHtml(addr.street)}${addr.landmark ? `, ${escapeHtml(addr.landmark)}` : ""}${addr.pincode ? ` - ${escapeHtml(addr.pincode)}` : ""}</p>
          <p style="margin:4px 0;"><strong>Payment:</strong> ${escapeHtml(order.payment_status)} (${escapeHtml(order.payment_method)})</p>
          ${order.notes ? `<p style="margin:4px 0;"><strong>Notes:</strong> ${escapeHtml(order.notes)}</p>` : ""}
        </div>

        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <thead>
            <tr style="background:#f5f5f4;">
              <th style="padding:8px;text-align:left;">Item</th>
              <th style="padding:8px;text-align:center;">Qty</th>
              <th style="padding:8px;text-align:right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemRowsHtml}
          </tbody>
        </table>

        <div style="margin-top:14px;text-align:right;font-size:14px;">
          <p style="margin:2px 0;">Subtotal: INR ${escapeHtml(order.subtotal)}</p>
          <p style="margin:2px 0;">Delivery: ${Number(order.delivery_charge) === 0 ? "FREE" : `INR ${escapeHtml(order.delivery_charge)}`}</p>
          <p style="margin:6px 0;font-size:18px;color:#1B4D2E;"><strong>Total: INR ${escapeHtml(order.total_amount)}</strong></p>
        </div>

        <div style="margin-top:20px;">
          <a href="https://triveni-achar-prayagraj.vercel.app/admin"
             style="display:inline-block;background:#1B4D2E;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold;">
            Open Admin Dashboard
          </a>
        </div>
      </div>
    `;

    // Prefer Brevo (works with verified Gmail without custom domain)
    if (brevoKey) {
      const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": brevoKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: { name: "Triveni Achar Orders", email: fromEmail },
          to: recipients.map((email) => ({ email })),
          subject,
          htmlContent,
        }),
      });

      if (!brevoRes.ok) {
        const errText = await brevoRes.text();
        console.error("Brevo error:", brevoRes.status, errText);
        return json({ ok: false, provider: "brevo", error: "Failed to send email" }, 502);
      }

      return json({ ok: true, provider: "brevo" });
    }

    // Fallback: Resend
    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: recipients,
        subject,
        html: htmlContent,
      }),
    });

    if (!resendRes.ok) {
      const errText = await resendRes.text();
      console.error("Resend error:", resendRes.status, errText);
      return json({ ok: false, provider: "resend", error: "Failed to send email" }, 502);
    }

    return json({ ok: true, provider: "resend" });
  } catch (err) {
    console.error("notify-order error:", err);
    return json({ error: "Internal error" }, 500);
  }
});
