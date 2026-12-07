// Home page — a Server Component. Static sections render to plain HTML at build time;
// only the interactive islands (files with "use client") ship JavaScript.
import { SplitHeading } from "@/components/Split";
import { ContactButton } from "@/components/contact/ContactButton";
import { Marquee } from "@/components/sections/Marquee";
import { BrandStatement } from "@/components/sections/BrandStatement";
import { BrowserMock } from "@/components/sections/BrowserMock";
import { ServicesList } from "@/components/sections/Services";
import { ProcessStages } from "@/components/sections/Process";
import { WorkGrid } from "@/components/sections/Work";
import { ctaImages, heroColumns, stats, values, whyPhoto } from "@/lib/content";
import { site } from "@/lib/site";
import { Effects } from "@/components/effects/Effects";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export default function Home() {
  return (
    <main id="main">
      {/* HERO (dark, blurred photo wall) */}
      <section className="hero theme-dark" id="top">
        <div className="hero-bg" aria-hidden="true">
          <div className="flow">
            {heroColumns.map((col, c) => (
              <div className="flow-col" key={c}>
                <div className="flow-track">
                  {/* each column is repeated twice so the CSS loop is seamless */}
                  {[...col, ...col].map((src, i) => (
                    // eslint-disable-next-line @next/next/no-img-element -- decorative; Unsplash already resizes via URL
                    <img key={i} src={src} alt="" loading="eager" decoding="async" />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <span className="hero-wash" />
        </div>

        <div className="wrap hero-top" data-reveal="" style={d(200)}>
          <p className="status">
            <span className="dot" aria-hidden="true" />
            Let’s build your Imagination
          </p>
        </div>

        <div className="wrap hero-title-wrap" data-depth="-14">
          <SplitHeading as="h1" className="hero-title" segments={["Unlock your", "br", "imagination.", "br", { em: "Launch your reality." }]} />
        </div>

        <div className="wrap hero-bottom">
          <div className="hero-copy" data-reveal="" style={d(900)}>
            <p>One team takes you from first idea to launch, and stays with you after.</p>
            <div className="cta-group">
              <a className="btn btn--solid magnetic" href="#work">
                Explore Our Work <span className="arr">→</span>
              </a>
              <ContactButton className="btn btn--ghost magnetic">Start Your Project</ContactButton>
            </div>
          </div>
          <p className="micro" data-reveal="" style={d(1000)}>
            Design. Development. Digital growth.
          </p>
        </div>

        <a className="scroll-ind" href="#work" aria-label="Scroll to projects">
          <span className="mouse">
            <i />
          </span>
        </a>
      </section>

      <Marquee theme="theme-dark" items={["Thoughtful design", "Smart development", "Powerful digital experiences"]} />
      <Marquee theme="theme-terra" reverse items={["Crafted with purpose", "Built to perform", "Built to last"]} />

      <BrandStatement text="Good websites don’t just look good. They work harder for your business." />

      {/* ABOUT (light) */}
      <section id="about" className="about theme-light">
        <div className="wrap about-grid">
          <div className="about-copy">
            <p className="label" data-reveal="">Who we are</p>
            <SplitHeading className="h2">More than a website. A digital experience.</SplitHeading>
            <p data-reveal="" style={d(200)}>
              At Amunat Webs, we bring ideas to life through thoughtful design, strategic thinking and reliable development.
            </p>
            <div className="chips" data-reveal="" style={d(300)}>
              <span>Responsive</span>
              <span>Accessible</span>
              <span>Fast</span>
            </div>
            <p className="signature" data-reveal="" style={d(380)}>
              Built with purpose. Designed to perform.
            </p>
          </div>
          <BrowserMock />
        </div>
      </section>

      {/* SERVICES (dark) */}
      <section id="services" className="services theme-dark">
        <div className="wrap">
          <div className="sec-head">
            <p className="label" data-reveal="">What we do</p>
            <SplitHeading className="h2">Everything your business needs to grow digitally.</SplitHeading>
          </div>
          <ServicesList />
        </div>
      </section>

      {/* PROCESS (light) */}
      <section id="process" className="process theme-light">
        <div className="wrap">
          <div className="sec-head">
            <p className="label" data-reveal="">How we work</p>
            <SplitHeading className="h2">From an idea to an experience people remember.</SplitHeading>
          </div>
          <ProcessStages />
        </div>
      </section>

      {/* WORK (plum) */}
      <section id="work" className="work theme-plum">
        <div className="wrap">
          <WorkHead />
          <p className="fine">Demonstration projects shown as examples. Replace with real case studies before publishing.</p>
        </div>
      </section>

      {/* WHY (light) */}
      <section id="why" className="why theme-light">
        <div className="wrap why-grid">
          <div>
            <div className="sec-head">
              <p className="label" data-reveal="">Why Amunat</p>
              <SplitHeading className="h2">The right digital partner makes all the difference.</SplitHeading>
            </div>
            <ul className="values">
              {values.map((v, i) => (
                <li key={v.title} data-reveal="">
                  <span className="vn">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{v.title}</h3>
                    <p>{v.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <figure className="why-photo" data-reveal="">
              {/* eslint-disable-next-line @next/next/no-img-element -- remote Unsplash photo */}
              <img src={whyPhoto.src} alt={whyPhoto.alt} loading="lazy" decoding="async" data-speed="0.08" />
            </figure>
            <div className="stats" data-depth="4">
              {stats.map((s, i) => (
                <div className="stat" data-reveal="" style={d(i * 120)} key={s.label}>
                  <span className="num">
                    {s.count !== undefined ? (
                      <span data-count={s.count} data-suffix={s.suffix}>
                        0{s.suffix}
                      </span>
                    ) : (
                      s.text
                    )}
                  </span>
                  <p>{s.label}</p>
                </div>
              ))}
            </div>
            <p className="fine">Illustrative messaging, not verified performance statistics.</p>
          </div>
        </div>
      </section>

      {/* CTA (dark) */}
      <section id="contact" className="cta theme-dark">
        <div className="cta-bg" aria-hidden="true">
          {ctaImages.map((src) => (
            // eslint-disable-next-line @next/next/no-img-element -- decorative cross-fade backdrop
            <img key={src} src={src} alt="" loading="lazy" decoding="async" data-speed="0.12" />
          ))}
        </div>
        <div className="wrap">
          <p className="label" data-reveal="">Ready to create something great?</p>
          <SplitHeading as="h2" className="cta-title" segments={["Let’s build something", { hl: "extraordinary." }]} />
          <div className="cta-row" data-reveal="">
            <p>Your next great digital experience starts with a conversation.</p>
            <ContactButton>Start your project</ContactButton>
          </div>
          <p className="cta-mail" data-reveal="">
            Or email us directly: <a href={`mailto:${site.email}`}>{site.email}</a>
          </p>
        </div>
      </section>
      {/* Last child of the page: its effect runs only after the whole page has hydrated. */}
      <Effects />
    </main>
  );
}

// Server-rendered heading passed *into* a Client Component as a prop — a common App Router pattern.
function WorkHead() {
  return (
    <WorkGrid
      head={
        <div className="sec-head">
          <p className="label" data-reveal="">Projects we’re proud of</p>
          <SplitHeading className="h2">Good ideas deserve great execution.</SplitHeading>
        </div>
      }
    />
  );
}
