import { ArrowRight, Check, X } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { loadMotion } from "./motion-effects";
import { artworkAccept, artworkCountLimit, artworkLimit, artworkType } from "./quote-artwork";
import { useSite } from "./site-context";

const defaultType = "Not sure yet";

type OpenQuote = (request?: { type?: string; listing?: string }) => void;
const QuoteContext = createContext<OpenQuote>(() => {});

// Opens the quote form from anywhere on the site.
export const useQuote = () => useContext(QuoteContext);

export function QuoteProvider({ children }: { children: ReactNode }) {
  const { contact, general, products } = useSite();
  const dialog = useRef<HTMLDialogElement>(null);
  const [patchType, setPatchType] = useState(defaultType);
  const [listing, setListing] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const sending = useRef(false);

  const types = useMemo(
    () => ["Custom Jackets", ...products.filter(({ category }) => category === "patches").map(({ name }) => name)],
    [products],
  );

  const open = useCallback<OpenQuote>((request = {}) => {
    if (!sending.current) {
      setPatchType(request.type ?? defaultType);
      setListing(request.listing ?? null);
      setStatus("idle");
      setErrorMessage("");
    }
    const panel = dialog.current;
    if (!panel || panel.open) return;
    panel.showModal();
    void loadMotion().then((motion) => {
      motion?.gsap.fromTo(panel, { scale: 0.94, y: 18, autoAlpha: 0.6 }, { scale: 1, y: 0, autoAlpha: 1, duration: 0.35, ease: "back.out(1.6)", clearProps: "all" });
    });
  }, []);

  async function sendRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;

    const data = new FormData(event.currentTarget);
    const files = data.getAll("artwork").filter((file): file is File => file instanceof File && Boolean(file.name));
    if (files.length > artworkCountLimit) {
      setErrorMessage("Attach up to 3 design files.");
      setStatus("error");
      return;
    }
    if (files.some((file) => !artworkType(file.name) || !file.size) || files.reduce((sum, file) => sum + file.size, 0) > artworkLimit) {
      setErrorMessage("Choose PNG, JPG, WebP or PDF files totaling 3 MB or less.");
      setStatus("error");
      return;
    }
    if (!files.length) data.delete("artwork");

    setErrorMessage("");
    setStatus("sending");
    sending.current = true;

    try {
      const response = await fetch("/api/quotes", { method: "POST", body: data });
      if ([400, 413].includes(response.status)) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        setErrorMessage(result?.error || "Check your request details and artwork file, then try again.");
      }
      setStatus(response.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    } finally {
      sending.current = false;
    }
  }

  const close = () => dialog.current?.close();

  return (
    <QuoteContext.Provider value={open}>
      {children}
      <dialog ref={dialog} id="quote-request" className="quote-dialog" aria-labelledby="quote-request-title" onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close();
      }}>
        <button className="dialog-close" aria-label="Close quote request" onClick={close}><X aria-hidden="true" /></button>
        {status === "sent" ? (
          <div className="request-ready" role="status">
            <Check className="request-ready-icon" aria-hidden="true" />
            <h2 id="quote-request-title">Your quote request was sent.</h2>
            <p>We’ll reply to the email address you provided.</p>
            <button className="button" onClick={close}>Close <ArrowRight aria-hidden="true" /></button>
          </div>
        ) : (
          <>
            <h2 id="quote-request-title">Request a quote</h2>
            <p className="dialog-description">Tell us about your project so we can prepare your quote.</p>
            <form onSubmit={sendRequest}>
              <div className="form-grid">
                <label>Your name<input name="name" autoComplete="name" placeholder="Full name" required maxLength={120} /></label>
                <label>Business name<input name="business" autoComplete="organization" placeholder="Your brand or business" maxLength={160} /></label>
                <label className="full-width">Email address<input name="email" type="email" autoComplete="email" placeholder="you@business.com" required maxLength={254} /></label>
                {listing ? (
                  <label className="full-width">Listing<input name="patchType" value={listing} readOnly /></label>
                ) : (
                  <label>Product or service<select name="patchType" value={patchType} onChange={(event) => setPatchType(event.target.value)}><option>{defaultType}</option>{types.map((type) => <option key={type}>{type}</option>)}</select></label>
                )}
                <label>Quantity ({general.minimumOrder} minimum)<input name="quantity" type="number" min={general.minimumOrder} max={1000000} step={1} placeholder="e.g. 250" required /></label>
                <label className="full-width">Project details<textarea name="details" placeholder="Size, colors, backing, delivery date, or anything else you have in mind…" rows={3} maxLength={3000} /></label>
                <label className="full-width">
                  Attach design
                  <input type="file" name="artwork" multiple accept={artworkAccept} aria-describedby="quote-request-artwork-help" />
                  <span className="artwork-help" id="quote-request-artwork-help">Optional. Up to 3 PNG, JPG, WebP or PDF files, 3 MB total.</span>
                </label>
              </div>
              <button className="button" type="submit" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Send quote request"} <ArrowRight aria-hidden="true" />
              </button>
              {status === "error" && (
                <p className="dialog-description" role="alert">
                  {errorMessage || <>We couldn’t send your request. Try again or email <a href={`mailto:${contact.email}`}>{contact.email}</a>.</>}
                </p>
              )}
            </form>
          </>
        )}
      </dialog>
    </QuoteContext.Provider>
  );
}

export function QuoteButton({ children = "Get a quote", className = "", listing, arrow = true }: {
  children?: ReactNode;
  className?: string;
  listing?: string;
  arrow?: boolean;
}) {
  const openQuote = useQuote();
  return (
    <button
      type="button"
      className={`button ${className}`}
      aria-haspopup="dialog"
      aria-controls="quote-request"
      {...(listing ? { "aria-label": `Free Quote for ${listing}` } : {})}
      onClick={() => openQuote(listing ? { listing } : {})}
    >
      {children}{arrow && <ArrowRight aria-hidden="true" />}
    </button>
  );
}
