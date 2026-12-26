"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

export default function FooterReveal({ fontClasses }: { fontClasses: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [enhanced, setEnhanced] = useState(false);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start end", "end end"],
  });
  const opacity = useTransform(scrollYProgress, [0, 0.55, 1], [0, 0.82, 1]);
  const wordmarkY = useTransform(scrollYProgress, [0, 1], ["55%", "0%"]);

  useEffect(() => setEnhanced(!reducedMotion), [reducedMotion]);

  return (
    <div ref={trackRef} className={`footer-reveal-track${enhanced ? " is-enhanced" : ""}`}>
      <motion.footer
        className={`footer-reveal ${fontClasses}`}
        style={enhanced ? { opacity } : undefined}
        onFocusCapture={() => {
          if (enhanced && scrollYProgress.get() < 0.98) {
            trackRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
          }
        }}
      >
        <div className="footer-inner">
          <div className="footer-top">
            <div className="footer-identity">
              <span className="footer-label">BRISKFOLD</span>
              <p>Web design and development studio</p>
            </div>
            <nav className="footer-nav" aria-label="Footer navigation">
              <a href="/#projects">Work</a>
              <a href="/#services">What we do</a>
              <a href="/#about">About</a>
              <a href="/contact">Contact</a>
            </nav>
          </div>
          <div className="footer-middle">
            <span className="footer-rule" aria-hidden="true" />
            <a className="footer-contact-link" href="/contact">Start a project <span aria-hidden="true">↗</span></a>
          </div>
          <div className="footer-wordmark-window">
            <motion.span className="footer-wordmark" style={enhanced ? { y: wordmarkY } : undefined}>
              Briskfold<span>.</span>
            </motion.span>
          </div>
        </div>
      </motion.footer>
    </div>
  );
}
