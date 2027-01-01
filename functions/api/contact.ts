interface Env {
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  RESEND_TO_EMAIL?: string;
}

export const onRequestPost = async (context: { request: Request; env: Env }) => {
  const { request, env } = context;

  const apiKey = env.RESEND_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "RESEND_API_KEY is not configured" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const body = (await request.json()) as Record<string, any>;
    const {
      formType,
      name,
      email,
      phone,
      lodge,
      package: selectedPackage,
      dates,
      observers,
      message,
      timestamp
    } = body || {};

    if (!name || !email) {
      return new Response(JSON.stringify({ error: "Name and email are required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const fromEmail = env.RESEND_FROM_EMAIL || "Ivorytip Safaris <onboarding@resend.dev>";
    const toEmail = env.RESEND_TO_EMAIL || "ivorytipsafaris.info@gmail.com";

    const subject = `Ivorytip Safari Web Request: ${String(formType || "New Inquiry").toUpperCase()}`;
    const text = [
      "Hello Andre & Jenna,",
      "",
      "A new web request has been received on the website.",
      "",
      "── DETAILS ──",
      `• Form Type: ${formType || "N/A"}`,
      `• Name: ${name}`,
      `• Email: ${email}`,
      `• Phone: ${phone || "N/A"}`,
      `• Selected Lodge: ${lodge || "N/A"}`,
      `• Preferred Package: ${selectedPackage || "N/A"}`,
      `• Selected Dates: ${dates || "N/A"}`,
      `• Observers: ${observers ?? "N/A"}`,
      `• Message / Bespoke Requests: ${message || "None"}`,
      `• Timestamp: ${timestamp || new Date().toISOString()}`
    ].join("\n");

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject,
        text
      })
    });

    if (!resendRes.ok) {
      const errorText = await resendRes.text();
      return new Response(
        JSON.stringify({ error: "Failed to send email via Resend", details: errorText }),
        { status: 502, headers: { "Content-Type": "application/json" } }
      );
    }

    const result = await resendRes.json();
    return new Response(JSON.stringify({ status: "success", id: (result as any).id }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error?.message || "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};
