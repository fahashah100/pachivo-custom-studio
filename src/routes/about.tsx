import { createFileRoute } from "@tanstack/react-router";
import { Image } from "../store/image";
import { PageHero } from "../store/layout";
import { Reveal, Stagger } from "../store/motion-effects";
import { QuoteBanner } from "../store/sections";
import { pageMeta } from "../store/seo";
import { useSite } from "../store/site-context";
import { StoreFigures } from "../store/store-figures";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: pageMeta(
      "About Us | PACHIVO",
      "Pachivo makes custom patches and jackets for teams, brands and businesses, from artwork to delivery.",
    ),
  }),
  component: AboutPage,
});

function AboutPage() {
  const { about, home } = useSite();
  const paragraphs = about.story.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean);

  return (
    <main id="main">
      <PageHero eyebrow="About us" title={about.title} intro={about.intro} />
      <section className="section section-container about-story">
        <Reveal className="about-copy">
          <p className="eyebrow">Our story</p>
          <h2>Made for your brand</h2>
          {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </Reveal>
        <Reveal as="figure" className="about-photo">
          <Image src="/images/pachivo-varsity-hero.webp" alt="Olive varsity jacket with a raised cream chenille letter and embroidered mountain patches" width={1220} height={941} />
        </Reveal>
      </section>
      {about.capabilities.length > 0 && (
        <section className="section section--tint" aria-labelledby="capabilities-title">
          <div className="section-container">
            <Reveal as="header" className="section-head">
              <p className="eyebrow">What we do</p>
              <h2 id="capabilities-title">Capabilities</h2>
            </Reveal>
            <Stagger className="capability-grid" role="list">
              {about.capabilities.map(({ title, text }) => (
                <li key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </Stagger>
            <StoreFigures figures={home.figures} />
          </div>
        </section>
      )}
      <QuoteBanner />
    </main>
  );
}
