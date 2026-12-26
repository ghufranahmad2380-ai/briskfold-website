import HeroMedia from "@/components/hero-media";
import SelectedWork from "@/components/selected-work";
import ProjectProcess from "@/components/project-process";
import ServiceDial from "@/components/service-dial";
import AboutBriskfold from "@/components/about-briskfold";
import FooterReveal from "@/components/footer-reveal";
import { Cormorant_Garamond, Manrope } from "next/font/google";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  variable: "--font-cormorant",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
  variable: "--font-manrope",
});

export default function Home() {
  return (
    <>
    <main className="site-content-layer">
      <section className={`hero ${cormorant.variable} ${manrope.variable}`} id="top" aria-labelledby="hero-title">
        <HeroMedia />
        <div className="hero-shade" aria-hidden="true" />

        <header className="site-header">
          <a className="wordmark" href="#top" aria-label="Briskfold, back to top">Briskfold<span className="wordmark-point">.</span></a>
        </header>

        <div className="hero-content">
          <p className="hero-kicker">Web design and development studio</p>
          <h1 id="hero-title">Be the place<br className="desktop-break" /> they find.</h1>
          <p className="hero-description">We design and build websites that show what you offer, answer your customers’ questions and make it easy to get in touch.</p>
          <div className="hero-actions">
            <a className="primary-action" href="/contact">Start a project</a>
            <a className="secondary-action" href="#projects">See our work</a>
          </div>
        </div>

        <div className="hero-services" aria-label="What we do">
          <div className="hero-service">
            <h2>Design</h2>
            <p>Layouts shaped around your content, for phone and desktop.</p>
          </div>
          <div className="hero-service">
            <h2>Development</h2>
            <p>A working website, tested across screen sizes.</p>
          </div>
          <div className="hero-service">
            <h2>After launch</h2>
            <p>Updates and refinements as your business changes.</p>
          </div>
        </div>
      </section>

      <SelectedWork fontClasses={`${cormorant.variable} ${manrope.variable}`} />
      <ServiceDial fontClasses={`${cormorant.variable} ${manrope.variable}`} />
      <ProjectProcess fontClasses={`${cormorant.variable} ${manrope.variable}`} />
      <AboutBriskfold fontClasses={`${cormorant.variable} ${manrope.variable}`} />
      <section id="contact" className="destination destination-contact" aria-labelledby="contact-title">
        <div className="destination-inner">
          <h2 id="contact-title">Tell us what you have in mind.</h2>
          <p>Share what your business does and what you need the website to help people do.</p>
          <a href="/contact">Start a project</a>
        </div>
      </section>
    </main>
    <FooterReveal fontClasses={`${cormorant.variable} ${manrope.variable}`} />
    </>
  );
}
