import nodemailer from "nodemailer";

export const supportEmail = "support@pachivo.co";
export const emailPattern = /^[\w.!#$%&'*+/=?^`{|}~-]+@[a-z\d](?:[a-z\d-]*[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]*[a-z\d])?)*$/i;

type Attachment = { filename: string; content: Buffer; contentType: string };

// Sends one message to the support mailbox through the client's own SMTP account.
export async function sendSupportMail(message: {
  subject: string;
  text: string;
  replyTo: string;
  attachments?: Attachment[];
}): Promise<"sent" | "unavailable" | "failed"> {
  const password = process.env["SMTP_PASSWORD"];
  if (!password) {
    console.error("SMTP_PASSWORD is missing for email delivery.");
    return "unavailable";
  }

  try {
    const hostname = process.env["SMTP_HOST"] || "mail.spacemail.com";
    const port = Number(process.env["SMTP_PORT"] || 465);
    const transporter = nodemailer.createTransport({
      host: hostname,
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      tls: { servername: hostname },
      auth: { user: supportEmail, pass: password },
      connectionTimeout: 8_000,
      greetingTimeout: 8_000,
      socketTimeout: 12_000,
      disableFileAccess: true,
      disableUrlAccess: true,
    });

    await transporter.sendMail({
      from: { name: "Pachivo Website", address: supportEmail },
      to: supportEmail,
      replyTo: message.replyTo,
      attachments: message.attachments ?? [],
      subject: message.subject,
      text: message.text,
    });
    return "sent";
  } catch (error) {
    const code = error instanceof Error && "code" in error ? error.code : "UNKNOWN";
    console.error("Email delivery failed", code);
    return "failed";
  }
}
