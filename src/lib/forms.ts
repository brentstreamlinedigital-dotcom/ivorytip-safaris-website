/**
 * Form submission utility for Ivorytip Safaris.
 * Connects frontend forms to a backend webhook (e.g., Google Apps Script, Make.com, or Web3Forms)
 * to send email notifications and log submissions to a Google Sheet.
 */

export interface FormPayload {
  formType: "booking" | "cta_inquiry" | "price_list_view";
  name: string;
  email: string;
  phone?: string;
  lodge?: string;
  package?: string;
  dates?: string;
  observers?: number | string;
  message?: string;
  timestamp?: string;
}

export async function submitForm(payload: FormPayload): Promise<boolean> {
  const timestamp = new Date().toLocaleString("en-US", { timeZone: "Africa/Johannesburg" });
  const data = {
    ...payload,
    timestamp,
    recipientEmail: "ivorytipsafaris.info@gmail.com"
  };

  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });
    return response.ok;
  } catch (error) {
    console.error("Error submitting form:", error);
    return false;
  }
}
