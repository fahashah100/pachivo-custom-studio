import { emailPattern, sendSupportMail } from "./mail.server";

// Contact form: name, email and message are required; phone is optional.
export async function handleContactRequest(request: Request): Promise<Response> {
  if (Number(request.headers.get("content-length")) > 16_000) {
    return Response.json({ error: "Your message is too long." }, { status: 413 });
  }
  let fields: unknown;
  try {
    fields = await request.json();
  } catch {
    return Response.json({ error: "Invalid contact request." }, { status: 400 });
  }
  if (!fields || typeof fields !== "object" || Array.isArray(fields)) {
    return Response.json({ error: "Invalid contact request." }, { status: 400 });
  }

  const { name, email, phone = "", message } = fields as Record<string, unknown>;
  if (
    typeof name !== "string" || !name.trim() || name.length > 120 ||
    typeof email !== "string" || email !== email.trim() || email.length > 254 || !emailPattern.test(email) ||
    typeof phone !== "string" || phone.length > 40 ||
    typeof message !== "string" || !message.trim() || message.length > 3_000
  ) {
    return Response.json({ error: "Enter your name, a valid email address and a message, then try again." }, { status: 400 });
  }

  const outcome = await sendSupportMail({
    subject: "New Pachivo contact message",
    replyTo: email,
    text: [
      `Name: ${name.trim()}`,
      `Email: ${email}`,
      `Phone: ${phone.trim() || "Not provided"}`,
      "",
      "Message:",
      message.trim(),
    ].join("\n"),
  });
  if (outcome === "unavailable") return Response.json({ error: "Contact email is unavailable." }, { status: 503 });
  if (outcome === "failed") return Response.json({ error: "Could not send your message." }, { status: 502 });
  return Response.json({ ok: true });
}
