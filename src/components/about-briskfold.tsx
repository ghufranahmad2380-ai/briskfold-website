"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

export default function AboutBriskfold({ fontClasses }: { fontClasses: string }) {
  const aboutRef = useRef<HTMLElement | null>(null);
  const [entrance, setEntrance] = useState<"static" | "waiting" | "visible">("static");

  useEffect(() => {
    const section = aboutRef.current;
    if (!section || typeof window.matchMedia !== "function" || typeof IntersectionObserver === "undefined") return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches || typeof preference.addEventListener !== "function" || section.getBoundingClientRect().top <= window.innerHeight * 0.7) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setEntrance("visible");
        observer.disconnect();
      }
    }, { rootMargin: "0px 0px -30% 0px" });
    setEntrance("waiting");
    observer.observe(section);

    const showImmediately = () => {
      if (preference.matches) {
        setEntrance("static");
        observer.disconnect();
      }
    };
    preference.addEventListener("change", showImmediately);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", showImmediately);
    };
  }, []);

  const hidden = entrance === "waiting";

  return (
    <section ref={aboutRef} id="about" className={`about-briskfold ${fontClasses}`} aria-labelledby="about-title">
      <motion.div
        className="about-entrance-line"
        initial={false}
        animate={{ scaleX: hidden ? 0 : 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        aria-hidden="true"
      />
      <div className="about-container">
          <div className="about-heading">
            <p className="about-label">ABOUT BRISKFOLD</p>
            <motion.h2
              id="about-title"
              initial={false}
              animate={{ opacity: hidden ? 0 : 1, y: hidden ? 14 : 0 }}
              transition={{ duration: 0.55, delay: entrance === "visible" ? 0.1 : 0, ease: "easeOut" }}
            >A studio built around what your business needs to say.</motion.h2>
          </div>
          <motion.div
            className="about-copy"
            initial={false}
            animate={{ opacity: hidden ? 0 : 1, y: hidden ? 12 : 0 }}
            transition={{ duration: 0.6, delay: entrance === "visible" ? 0.25 : 0, ease: "easeOut" }}
          >
            <p className="about-lead">Briskfold is an independent web design and development studio led by Ghufran. We create websites that help businesses explain what they offer and give customers a clear way to get in touch.</p>
            <p>The content comes first: what a visitor needs to find, the questions a page should answer, and the next step it should make possible. Design gives that information a clear shape, and development makes the site usable across phone and desktop.</p>
            <p>Ongoing maintenance and refinements are available after launch when a website needs to change. The scope of that work is agreed separately.</p>
            <div className="about-signoff">
              <p>Ghufran — Founder, Briskfold</p>
              <a href="/contact">Tell us about your project</a>
            </div>
          </motion.div>
      </div>
    </section>
  );
}
