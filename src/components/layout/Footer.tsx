import { site } from "@/lib/site";
import { Logo } from "../Logo";
import { SocialLinks } from "../Icons";
import { Letters } from "../Split";
import { ToTopLink } from "../effects/BackToTop";

// Server Component — static HTML, no JavaScript shipped for it (except the small ToTopLink).
export function Footer() {
  const serviceLinks = ["Web Design", "Web Development", "E-commerce", "UI/UX Design", "Branding"];
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-top">
          <div>
            <Logo />
            <p className="foot-tag">Crafting digital experiences that matter.</p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              {[{ label: "Home", href: "#top" }, ...site.nav.filter((l) => l.label !== "Process")].map((l) => (
                <li key={l.href}>
                  <a className="flink" href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Services</h4>
            <ul>
              {serviceLinks.map((s) => (
                <li key={s}>
                  <a className="flink" href="#services">{s}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li>
                <a className="flink" href={`mailto:${site.email}`}>{site.email}</a>
              </li>
              <li>{site.phone}</li>
              <li>{site.location}</li>
            </ul>
          </div>
          <div>
            <h4>Social</h4>
            <ul>
              <SocialLinks wrap="li" />
            </ul>
          </div>
        </div>
        <Letters className="wordmark" text="AMUNAT WEBS" />
        <div className="foot-bottom">
          <p>
            © {site.year} {site.name}. All rights reserved.
          </p>
          <ToTopLink />
        </div>
      </div>
    </footer>
  );
}
