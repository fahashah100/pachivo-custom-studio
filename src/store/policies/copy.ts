import type { policies } from "./links";

export const copy: Record<(typeof policies)[number]["slug"], { intro: string; sections: [string, string][] }> = {
  privacy: {
    intro: "This policy explains how Pachivo handles information when you browse the site, request a quote, or contact us about an order.",
    sections: [
      ["Information you send", "The quote form asks for your name, email address, product and quantity. You can also give us your business name, add project details, and attach design files. If you contact us directly, we receive the details you share in that conversation. Please leave payment card numbers and other sensitive information out of quote requests and artwork."],
      ["How we use it", "We use your information to answer your request, prepare a quote, discuss your artwork and product requirements, and assist you with your order. Quote submissions and attachments are delivered to our support mailbox."],
      ["Service providers and external links", "Our hosting and email providers process the information needed to deliver the website and quote emails. If you place an order, we may share delivery information with the carrier handling it. External services such as WhatsApp and Instagram apply their own privacy policies when you use them."],
      ["Technical information", "When you open a page, the hosting provider receives technical information such as your IP address and browser headers to deliver the site. Your browser settings control cookies and local storage."],
      ["Records and privacy requests", "Email us if you want to ask what information we hold, correct your details, or request deletion. The rights available to you and any records we must keep depend on applicable law."],
    ],
  },
  terms: {
    intro: "Pachivo provides custom patches, apparel and related artwork services through individual quotes.",
    sections: [
      ["Quotes and orders", "Submitting the quote form starts a conversation about your project. Before accepting an order or making a payment, review the written quote for the product specifications, quantities, price, payment terms, and shipping schedule."],
      ["Artwork and proofs", "Only send artwork, logos and other materials you have permission to use for the order. If your quote includes a proof or sample, check spelling, dimensions, colors and placement before approving it. Ask about changes before production begins."],
      ["Samples and product images", "Catalog photos illustrate product types and possible finishes. Refer to your written specifications and any approved proof or sample for the details of your order."],
      ["Changes and order issues", "Contact us promptly if your requirements change or you have a concern about an order. The terms agreed for your order apply alongside any rights available under applicable law."],
    ],
  },
  shipping: {
    intro: "Pachivo offers international shipping. Include your country, postal code and delivery deadline when requesting a quote.",
    sections: [
      ["Turnaround", "Our typical turnaround is 7–14 days. Product type, order size, artwork approval and destination can affect the schedule. Use the dates confirmed in your written quote to plan around an event or deadline."],
      ["Shipping options and charges", "Free shipping is available. Ask us to confirm eligibility, the shipping method and any delivery charges for your destination before you approve the order. For international orders, also ask whether any import charges apply."],
      ["Delays and delivery problems", "If an order cannot ship by the agreed date, we’ll contact you about the revised timing and your options, including cancellation or refund where applicable. If a shipment is late, missing or damaged, email us with your order reference and any tracking or delivery notice you have."],
    ],
  },
  returns: {
    intro: "Pachivo makes products to order. Review the cancellation and return terms in your written quote before approving the order.",
    sections: [
      ["Changes and cancellations", "If you need to change or cancel an order, contact us as soon as possible. What we can change depends on the progress of artwork, sampling and production, and the terms agreed for your order."],
      ["Damaged or incorrect items", "If an item arrives damaged, defective, or different from the agreed specifications, share your order reference, a short description, and clear photos. Include photos of the shipping package if it was damaged. We’ll review the issue and explain the available next steps."],
      ["Returns and refunds", "Contact us before sending items back so we can confirm the return instructions. Repair, replacement and refund options depend on the issue, your order terms, and applicable law. This policy preserves any rights you have under that law."],
    ],
  },
};
