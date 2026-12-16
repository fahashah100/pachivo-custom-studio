import { useAnimate, useReducedMotion } from "framer-motion";
import { useId, useImperativeHandle, useRef, useState, type FormEvent, type Ref } from "react";
import { MotionButton, spring } from "./motion-effects";
import { Icon } from "./site-icon";
import { artworkAccept, artworkCountLimit, artworkLimit, artworkType } from "./quote-artwork";
import { minimumOrderQuantity } from "./quote-quantity";

const defaultType = "Not sure yet";

export type QuoteDialogHandle = { open: (type?: string) => void };

export function QuoteDialog({ ref, id = "quote-request", types = [], listing }: {
  ref: Ref<QuoteDialogHandle>;
  id?: string;
  types?: string[];
  listing?: string;
}) {
  const [dialog, animate] = useAnimate<HTMLDialogElement>();
  const reducedMotion = useReducedMotion();
  const [patchType, setPatchType] = useState(defaultType);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useImperativeHandle(ref, () => ({
    open(type = defaultType) {
      if (status !== "sending") {
        setPatchType(type);
        setStatus("idle");
      }
      const panel = dialog.current;
      if (!panel || panel.open) return;
      panel.showModal();
      if (!reducedMotion) {
        void animate(panel, { scale: [0.94, 1], y: [18, 0], opacity: [0.6, 1] }, {
          ...spring, opacity: { duration: 0.2 },
        });
      }
    },
  }));

  async function sendRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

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

    try {
      const response = await fetch("/api/quotes", {
        method: "POST",
        body: data,
      });
      if ([400, 413].includes(response.status)) {
        const result = await response.json().catch(() => null);
        setErrorMessage(result?.error || "Check your request details and artwork file, then try again.");
      }
      setStatus(response.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <dialog ref={dialog} id={id} className="quote-dialog" aria-labelledby={`${id}-title`} onClick={(event) => {
      if (event.target !== event.currentTarget) return;
      const bounds = event.currentTarget.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.current?.close();
    }}>
      <button className="dialog-close" aria-label="Close quote request" onClick={() => dialog.current?.close()}><Icon name="x" /></button>
      {status === "sent" ? (
        <div className="request-ready" role="status">
          <Icon name="check" />
          <h2 id={`${id}-title`}>Your quote request was sent.</h2>
          <p>We’ll reply to the email address you provided.</p>
          <MotionButton className="button" onClick={() => dialog.current?.close()}>{listing ? "Close" : "Back to Pachivo"} <Icon name="arrow-right" /></MotionButton>
        </div>
      ) : (
        <>
          <h2 id={`${id}-title`}>Request a quote</h2>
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
              <label>Quantity ({minimumOrderQuantity} minimum)<input name="quantity" type="number" min={minimumOrderQuantity} max={1000000} step={1} placeholder={listing ? undefined : "e.g. 250"} required /></label>
              <label className="full-width">Project details<textarea name="details" placeholder={listing ? "Artwork, dimensions or delivery date" : "Size, colors, backing, delivery date, or anything else you have in mind…"} rows={3} maxLength={3000} /></label>
              <label className="full-width">
                Attach design
                <input type="file" name="artwork" multiple accept={artworkAccept} aria-describedby={`${id}-artwork-help`} />
                <span className="artwork-help" id={`${id}-artwork-help`}>Optional. Up to 3 PNG, JPG, WebP or PDF files, 3 MB total.</span>
              </label>
            </div>
            <MotionButton className="button" type="submit" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send quote request"} <Icon name="arrow-right" />
            </MotionButton>
            {status === "error" && (
              <p className="dialog-description" role="alert">
                {errorMessage || <>We couldn’t send your request. Try again or email <a href="mailto:support@pachivo.co">support@pachivo.co</a>.</>}
              </p>
            )}
          </form>
        </>
      )}
    </dialog>
  );
}

export function ListingQuote({ name }: { name: string }) {
  const dialog = useRef<QuoteDialogHandle>(null);
  const id = useId();

  return (
    <>
      <MotionButton className="button catalog-quote" aria-label={`Free Quote for ${name}`} aria-haspopup="dialog" aria-controls={id} onClick={() => dialog.current?.open()}>Free Quote</MotionButton>
      <QuoteDialog ref={dialog} id={id} listing={name} />
    </>
  );
}
