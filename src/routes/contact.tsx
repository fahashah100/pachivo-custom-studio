import { createFileRoute } from "@tanstack/react-router";
import { ContactForm } from "../store/contact-form";
import { ContactList, PageHero, SocialLinks } from "../store/layout";
import { Reveal } from "../store/motion-effects";
import { pageMeta } from "../store/seo";
import { useSite } from "../store/site-context";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: pageMeta(
      "Contact Us | PACHIVO",
      "Contact Pachivo by email, phone or WhatsApp, or send a message about your custom patch or jacket order.",
    ),
  }),
  component: ContactPage,
});

function ContactPage() {
  const { contactPage } = useSite();

  return (
    <main id="main">
      <PageHero eyebrow="Contact" title={contactPage.title} intro={contactPage.intro} />
      <div className="section section-container contact-layout">
        <Reveal as="section" className="contact-card" aria-labelledby="contact-details-title">
          <h2 id="contact-details-title">Reach us directly</h2>
          <ContactList />
          <SocialLinks />
        </Reveal>
        <Reveal as="section" className="contact-card" aria-labelledby="contact-form-title" delay={0.08}>
          <h2 id="contact-form-title">{contactPage.formTitle}</h2>
          {contactPage.formText && <p className="contact-card-text">{contactPage.formText}</p>}
          <ContactForm />
        </Reveal>
      </div>
    </main>
  );
}
