"use client";

import { useEffect, useRef, useState } from "react";

const services = [
  {
    title: "Content and structure",
    description: "Before designing screens, we work out what the website needs to communicate. That includes the pages, the order of information, navigation, and the actions visitors should be able to take. Existing business content helps shape these decisions.",
    focusAreas: ["Page structure", "Navigation", "Content hierarchy"],
  },
  {
    title: "Website design",
    description: "We design layouts around the content and visual character of the business. Typography, imagery, spacing, and interaction should help people read and use the site on both phone and desktop.",
    focusAreas: ["Visual direction", "Responsive layouts", "Interface details"],
  },
  {
    title: "Development",
    description: "We turn the agreed design into a working website. This includes responsive pages, functional navigation and contact paths, accessibility checks, and technical checks for crawlability before launch.",
    focusAreas: ["Responsive build", "Forms and links", "Technical checks"],
  },
  {
    title: "After launch",
    description: "A website may need to change as the business changes. Briskfold offers ongoing maintenance, content updates, and refinements when they are needed. This is an available service, not something automatically included in every website build.",
    focusAreas: ["Updates", "Maintenance", "Refinements"],
  },
] as const;

const dialRadius = 170;
const dialCircumference = 2 * Math.PI * dialRadius;

export default function ServiceDial({ fontClasses }: { fontClasses: string }) {
  const [enhanced, setEnhanced] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const storyRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const motionQuery = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const mobileQuery = window.matchMedia("(max-width: 900px)");
    const canRun = typeof window.requestAnimationFrame === "function"
      && typeof CSS !== "undefined"
      && typeof CSS.supports === "function"
      && typeof motionQuery.addEventListener === "function"
      && typeof mobileQuery.addEventListener === "function"
      && CSS.supports("position", "sticky")
      && CSS.supports("transform", "rotate(90deg)");
    const sync = () => {
      setEnhanced(canRun && motionQuery.matches);
      setMobile(mobileQuery.matches);
    };
    sync();
    if (!canRun) return;
    motionQuery.addEventListener("change", sync);
    mobileQuery.addEventListener("change", sync);
    return () => {
      motionQuery.removeEventListener("change", sync);
      mobileQuery.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enhanced || mobile) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const section = sectionRef.current?.getBoundingClientRect();
      if (!section || section.bottom < 0 || section.top > window.innerHeight) return;
      const midpoint = window.innerHeight * 0.5;
      let closest = 0;
      let smallestDistance = Infinity;
      storyRefs.current.forEach((story, index) => {
        if (!story) return;
        const rect = story.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - midpoint);
        if (distance < smallestDistance) {
          smallestDistance = distance;
          closest = index;
        }
      });
      setActiveIndex((previous) => previous === closest ? previous : closest);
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
  }, [enhanced, mobile]);

  const goTo = (index: number) => {
    if (index < 0 || index >= services.length) return;
    if (mobile) {
      setActiveIndex(index);
    } else {
      storyRefs.current[index]?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <section ref={sectionRef} id="services" className={`services ${fontClasses}${enhanced ? " is-enhanced" : ""}${mobile ? " is-mobile" : ""}`} aria-labelledby="services-title">
      <div className="services-container">
        <div className="services-visual">
          <p className="services-label">WHAT WE DO</p>
          <h2 id="services-title">What we do.</h2>

          {enhanced && !mobile && (
            <div className="service-dial" role="group" aria-label="Choose a service">
              <svg className="service-dial-graphic" viewBox="0 0 500 500" aria-hidden="true" focusable="false">
                <circle className="service-dial-base" cx="250" cy="250" r={dialRadius} />
                <circle
                  className="service-dial-arc"
                  cx="250"
                  cy="250"
                  r={dialRadius}
                  strokeDasharray={`${dialCircumference / 4} ${dialCircumference * 3 / 4}`}
                  style={{ transform: `rotate(${-135 + activeIndex * 90}deg)` }}
                />
                <g className="service-dial-point-group" style={{ transform: `rotate(${activeIndex * 90}deg)` }}>
                  <circle className="service-dial-point" cx="250" cy="80" r="6" />
                </g>
              </svg>
              <span className="service-dial-center" aria-hidden="true">
                <strong>{String(activeIndex + 1).padStart(2, "0")}</strong>
                <span>OF 04</span>
              </span>
              {services.map((service, index) => (
                <button
                  className={`service-dial-position service-dial-position-${index}`}
                  key={service.title}
                  type="button"
                  aria-pressed={activeIndex === index}
                  onClick={() => goTo(index)}
                >
                  {service.title}
                </button>
              ))}
            </div>
          )}

          {enhanced && mobile && (
            <div className="service-mobile-steps" role="group" aria-label="Choose a service">
              {services.map((service, index) => (
                <button key={service.title} type="button" aria-pressed={activeIndex === index} onClick={() => goTo(index)}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <span>{service.title}</span>
                </button>
              ))}
            </div>
          )}

          {enhanced && (
            <div className="service-controls" role="group" aria-label="Service controls">
              <button type="button" onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0} aria-label="Previous service"><span aria-hidden="true">←</span> Previous</button>
              <span className="service-control-announcement" aria-live="polite">{services[activeIndex].title}, {activeIndex + 1} of 4</span>
              <button type="button" onClick={() => goTo(activeIndex + 1)} disabled={activeIndex === services.length - 1} aria-label="Next service">Next <span aria-hidden="true">→</span></button>
            </div>
          )}
        </div>

        <div className="services-list">
          {services.map((service, index) => (
            <article
              className="service-story"
              data-active={enhanced && activeIndex === index}
              hidden={enhanced && mobile && activeIndex !== index}
              key={service.title}
              ref={(element) => { storyRefs.current[index] = element; }}
            >
              <p className="service-story-index">{String(index + 1).padStart(2, "0")} / 04</p>
              <h3>{service.title}</h3>
              <p className="service-story-description">{service.description}</p>
              {service.focusAreas.length > 0 && (
                <div className="service-focus">
                  <h4>Focus areas</h4>
                  <ul>{service.focusAreas.map((area) => <li key={area}>{area}</li>)}</ul>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
