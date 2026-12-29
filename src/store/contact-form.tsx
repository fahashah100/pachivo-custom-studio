import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useSite } from "./site-context";

export function ContactForm() {
  const { contact } = useSite();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setErrorMessage("");
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      if (response.status === 400 || response.status === 413) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        setErrorMessage(result?.error ?? "");
      }
      if (response.ok) form.reset();
      setStatus(response.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="contact-form" onSubmit={send}>
      <div className="form-grid">
        <label>Your name<input name="name" autoComplete="name" placeholder="Full name" required maxLength={120} /></label>
        <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" placeholder="Phone number" maxLength={40} /></label>
        <label className="full-width">Email address<input name="email" type="email" autoComplete="email" placeholder="you@business.com" required maxLength={254} /></label>
        <label className="full-width">Message<textarea name="message" placeholder="How can we help?" rows={5} required maxLength={3000} /></label>
      </div>
      <button className="button" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send message"} <ArrowRight aria-hidden="true" />
      </button>
      {status === "sent" && <p className="form-note" role="status">Your message was sent. We’ll reply by email.</p>}
      {status === "error" && (
        <p className="form-note" role="alert">
          {errorMessage || <>We couldn’t send your message. Try again or email <a href={`mailto:${contact.email}`}>{contact.email}</a>.</>}
        </p>
      )}
    </form>
  );
}
