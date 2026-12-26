import { NextResponse } from "next/server";

type Enquiry = {
  name?: unknown;
  email?: unknown;
  business?: unknown;
  website?: unknown;
  message?: unknown;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let payload: Enquiry;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid form data");
    payload = parsed as Enquiry;
  } catch {
    return NextResponse.json({ success: false, error: "Please check the form and try again." }, { status: 400 });
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const business = typeof payload.business === "string" ? payload.business.trim() : "";
  const website = typeof payload.website === "string" ? payload.website.trim() : "";
  const message = typeof payload.message === "string" ? payload.message.trim() : "";

  let validWebsite = true;
  if (website) {
    try {
      validWebsite = ["http:", "https:"].includes(new URL(website).protocol);
    } catch {
      validWebsite = false;
    }
  }

  if (!name || name.length > 120 || !emailPattern.test(email) || email.length > 254 || business.length > 160 || website.length > 2048 || !validWebsite || !message || message.length > 8000) {
    return NextResponse.json({ success: false, error: "Please check the form and try again." }, { status: 400 });
  }

  const formId = "xeakveln";

  const formData = new FormData();
  formData.set("name", name);
  formData.set("email", email);
  formData.set("message", message);
  if (business) formData.set("business", business);
  if (website) formData.set("website", website);

  try {
    const response = await fetch(`https://formspree.io/f/${formId}`, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: formData,
      cache: "no-store",
    });

    if (response.ok) return NextResponse.json({ success: true });
    const rateLimited = response.status === 429;
    return NextResponse.json({
      success: false,
      error: rateLimited ? "Please wait a moment, then try sending your message again." : "Your message could not be sent. Please try again.",
    }, { status: rateLimited ? 429 : 502 });
  } catch {
    return NextResponse.json({ success: false, error: "Your message could not be sent. Please try again." }, { status: 502 });
  }
}
