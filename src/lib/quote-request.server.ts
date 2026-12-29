import { artworkCountLimit, artworkLimit, artworkType } from "../store/quote-artwork";
import { minimumOrderQuantity } from "../store/quote-quantity";
import { emailPattern, sendSupportMail } from "./mail.server";

const requestLimit = artworkLimit + 64 * 1024;
const uploadSizeError = "Design files must total 3 MB or less.";
const fileSignatures: Record<string, Buffer> = {
  "image/png": Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  "image/jpeg": Buffer.from([255, 216, 255]),
  "image/webp": Buffer.from("RIFF"),
  "application/pdf": Buffer.from("%PDF-"),
};

// `minimumOrder` is the minimum the admin set; without it the default minimum applies.
export async function handleQuoteRequest(request: Request, options: { minimumOrder?: number } = {}): Promise<Response> {
  const minimumOrder = options.minimumOrder ?? minimumOrderQuantity;
  const contentType = request.headers.get("content-type") ?? "";
  const format = (contentType.split(";")[0] ?? "").trim().toLowerCase();
  if (format !== "application/json" && format !== "multipart/form-data") {
    return Response.json({ error: "Expected a quote request form." }, { status: 415 });
  }
  if (Number(request.headers.get("content-length")) > requestLimit) {
    return Response.json({ error: uploadSizeError }, { status: 413 });
  }

  let size = 0;
  const stream = request.body?.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      size += chunk.byteLength;
      if (size > requestLimit) {
        controller.error(new Error("Quote request too large"));
        return;
      }
      controller.enqueue(chunk);
    },
  }));
  const body = new Response(stream ?? null, { headers: { "Content-Type": contentType } });
  let fields: unknown;
  let designs: FormDataEntryValue[] = [];
  try {
    if (format === "application/json") {
      fields = await body.json();
    } else {
      const form = await body.formData();
      designs = form.getAll("artwork").filter((file) => file !== "" && !(file instanceof File && !file.name && !file.size));
      fields = Object.fromEntries(form);
    }
  } catch {
    if (size > requestLimit) {
      return Response.json({ error: uploadSizeError }, { status: 413 });
    }
    return Response.json({ error: "Invalid quote request." }, { status: 400 });
  }
  if (!fields || typeof fields !== "object" || Array.isArray(fields)) {
    return Response.json({ error: "Invalid quote request." }, { status: 400 });
  }

  const { name, business = "", email, patchType, quantity, details = "", artwork } = fields as Record<string, unknown>;
  const amount = typeof quantity === "string" ? Number(quantity) : NaN;

  if (
    typeof name !== "string" || !name.trim() || name.length > 120 ||
    typeof business !== "string" || business.length > 160 ||
    typeof email !== "string" || email !== email.trim() || email.length > 254 || !emailPattern.test(email) ||
    typeof patchType !== "string" || !patchType.trim() || patchType.length > 160 ||
    !Number.isInteger(amount) || amount > 1_000_000 ||
    typeof details !== "string" || details.length > 3_000
  ) {
    return Response.json({ error: "Check the quote request fields and try again." }, { status: 400 });
  }
  if (amount < minimumOrder) {
    return Response.json({ error: `The minimum order is ${minimumOrder} pieces.` }, { status: 400 });
  }

  if (format === "application/json" && artwork !== undefined && artwork !== "") {
    return Response.json({ error: "Use the quote form to attach design files." }, { status: 400 });
  }
  if (designs.length > artworkCountLimit) {
    return Response.json({ error: "Attach up to 3 design files." }, { status: 400 });
  }

  const attachments = [];
  let artworkSize = 0;
  for (const file of designs) {
    if (!(file instanceof File)) {
      return Response.json({ error: "Choose PNG, JPG, WebP or PDF design files." }, { status: 400 });
    }
    artworkSize += file.size;
    if (artworkSize > artworkLimit) {
      return Response.json({ error: uploadSizeError }, { status: 413 });
    }
    const contentType = artworkType(file.name);
    if (!contentType) {
      return Response.json({ error: "Choose PNG, JPG, WebP or PDF design files." }, { status: 400 });
    }
    const content = Buffer.from(await file.arrayBuffer());
    const signature = fileSignatures[contentType];
    if (
      !signature ||
      !content.subarray(0, signature.length).equals(signature) ||
      (contentType === "image/webp" && content.toString("ascii", 8, 12) !== "WEBP")
    ) {
      return Response.json({ error: "A design file could not be read in the selected format." }, { status: 400 });
    }
    const filename = file.name.replace(/[^\p{L}\p{N}._ -]/gu, "_").slice(-120);
    attachments.push({ filename, content, contentType });
  }

  const outcome = await sendSupportMail({
    subject: "New Pachivo quote request",
    replyTo: email,
    attachments,
    text: [
      `Name: ${name.trim()}`,
      `Business: ${business.trim() || "Not provided"}`,
      `Email: ${email}`,
      `Product or service: ${patchType.trim()}`,
      `Quantity: ${amount}`,
      "",
      "Project details:",
      details.trim() || "Not provided",
    ].join("\n"),
  });
  if (outcome === "unavailable") return Response.json({ error: "Quote email is unavailable." }, { status: 503 });
  if (outcome === "failed") return Response.json({ error: "Could not send the quote email." }, { status: 502 });

  return Response.json({ ok: true });
}
