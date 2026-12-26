"use client";

import { useEffect, useRef, useState } from "react";

const steps = [
  {
    number: "01",
    title: "Tell us about your project",
    description:
      "Share what your business does, what you want the website to help people do, and any content or examples you already have.",
  },
  {
    number: "02",
    title: "Shape the scope",
    description:
      "We work out the pages, content, and features needed for the site, so the work is clear before development begins.",
  },
  {
    number: "03",
    title: "Design and build",
    description:
      "We shape the layouts around your content, build the agreed website, and check how it works on phone and desktop.",
  },
  {
    number: "04",
    title: "Launch and keep improving",
    description:
      "After final review, the site goes live. Ongoing maintenance and refinements are available as your needs change.",
  },
] as const;

export default function ProjectProcess({ fontClasses }: { fontClasses: string }) {
  const [enhanced, setEnhanced] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const preference = window.matchMedia("(min-width: 901px) and (prefers-reduced-motion: no-preference)");
    const sync = () => setEnhanced(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!enhanced) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const target = window.innerHeight * 0.5;
      let closest = 0;
      let smallestDistance = Infinity;

      stepRefs.current.forEach((step, index) => {
        if (!step) return;
        const rect = step.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - target);
        if (distance < smallestDistance) {
          smallestDistance = distance;
          closest = index;
        }
      });

      setActiveStep((previous) => previous === closest ? previous : closest);
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [enhanced]);

  return (
    <section id="process" className={`project-process ${fontClasses}${enhanced ? " is-enhanced" : ""}`} aria-labelledby="process-title">
      <div className="process-container">
        <div className="process-intro">
          <p className="process-label">HOW WE WORK</p>
          <h2 id="process-title">From first message to finished site.</h2>
          <p className="process-summary">Every project starts with understanding what your business needs to show and what visitors need to find.</p>
          <a className="process-cta" href="/contact">Start a project</a>
        </div>

        <div className="process-steps-wrap">
          <div className="process-progress" aria-hidden="true">
            <span style={{ height: `${((activeStep + 1) / steps.length) * 100}%` }} />
          </div>
          <ol className="process-steps">
            {steps.map((step, index) => (
              <li
                className="process-step"
                data-active={enhanced && activeStep === index}
                key={step.number}
                ref={(element) => { stepRefs.current[index] = element; }}
              >
                <span className="process-number" aria-hidden="true">{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
