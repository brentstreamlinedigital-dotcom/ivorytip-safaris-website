export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "RESEND_API_KEY is not configured" });
  }

  try {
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
    } = req.body || {};

    if (!name || !email) {
      return res.status(400).json({ error: "Name and email are required" });
    }

    const fromEmail = process.env.RESEND_FROM_EMAIL || "Ivorytip Safaris <onboarding@resend.dev>";
    const toEmail = process.env.RESEND_TO_EMAIL || "ivorytipsafaris.info@gmail.com";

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
      return res.status(502).json({ error: "Failed to send email via Resend", details: errorText });
    }

    const result = await resendRes.json();
    return res.status(200).json({ status: "success", id: result.id });
  } catch (error: any) {
    return res.status(500).json({ error: error?.message || "Internal server error" });
  }
}
