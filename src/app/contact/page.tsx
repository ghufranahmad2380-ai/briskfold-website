import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import ContactForm from "@/components/contact-form";
import FooterReveal from "@/components/footer-reveal";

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

export const metadata: Metadata = {
  title: "Contact Briskfold — Start a project",
  description: "Tell Briskfold what your business does and what you need your website to help people do.",
};

export default function ContactPage() {
  return (
    <>
    <main className={`site-content-layer contact-page ${cormorant.variable} ${manrope.variable}`}>
      <header className="contact-header">
        <a className="contact-wordmark" href="/" aria-label="Briskfold, back to homepage">Briskfold<span>.</span></a>
      </header>

      <div className="contact-layout">
        <div className="contact-intro">
          <p className="contact-kicker">START A PROJECT</p>
          <h1>Tell us what you have in mind.</h1>
          <p className="contact-supporting">Share what your business does and what you need the website to help people do. We’ll ask any questions needed to understand the project.</p>
        </div>
        <ContactForm />
      </div>
    </main>
    <FooterReveal fontClasses={`${cormorant.variable} ${manrope.variable}`} />
    </>
  );
}
