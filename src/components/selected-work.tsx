"use client";

import { useEffect, useRef, useState } from "react";

const projects = [
  {
    slug: "lylia",
    name: "LYLIA",
    type: "Independent concept/demo",
    description:
      "A café website presenting featured drinks and desserts, a categorized menu with prices, a billiards lounge, and visit information. Its low-light imagery and calm visual pace give the content a clear setting.",
    url: "https://lyliacafe.vercel.app/",
    desktop: "/projects/lylia-desktop.png",
    mobile: "/projects/lylia-mobile.png",
  },
  {
    slug: "tasty-broasted",
    name: "Tasty Broasted",
    type: "Commissioned client project",
    description:
      "A restaurant website organizing the food menu into clear categories, with sections for the business, directions, and ways to order or get in touch. The layout puts the menu and practical information within easy reach.",
    url: "https://tastybroasted.vercel.app/",
    desktop: "/projects/tasty-broasted-desktop.png",
    mobile: "/projects/tasty-broasted-mobile.png",
  },
  {
    slug: "matam-lahori",
    name: "Matam Lahori",
    type: "Independent concept/demo",
    description:
      "A restaurant concept website showcasing signature dishes, a categorized menu, and content about Lahori hospitality. It also presents information for visitors who want to find or contact the restaurant.",
    url: "https://matam-lahori.vercel.app/",
    desktop: "/projects/matam-lahori-desktop.png",
    mobile: "/projects/matam-lahori-mobile.png",
  },
] as const;

type Project = (typeof projects)[number];

function StaticScreenshots({ project }: { project: Project }) {
  return (
    <div className="work-static-media">
      <div className="work-static-desktop">
        <div
          className="work-desktop-pan"
          tabIndex={0}
          role="region"
          aria-label={`${project.name} desktop screenshot; scroll horizontally to inspect it`}
        >
          <img
            src={project.desktop}
            width={1440}
            height={900}
            alt={`${project.name} website at desktop width`}
            loading="lazy"
            decoding="async"
          />
        </div>
        <p className="work-image-note">Desktop view · pan to inspect</p>
      </div>
      <div className="work-static-mobile">
        <img
          src={project.mobile}
          width={390}
          height={844}
          alt={`${project.name} website at mobile width`}
          loading="lazy"
          decoding="async"
        />
        <p className="work-image-note">Mobile view</p>
      </div>
    </div>
  );
}

export default function SelectedWork({ fontClasses }: { fontClasses: string }) {
  const [enhanced, setEnhanced] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const articleRefs = useRef<(HTMLElement | null)[]>([]);
  const stageCardRefs = useRef<(HTMLDivElement | null)[]>([]);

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
      const centers = articleRefs.current.map((article) => {
        const rect = article?.getBoundingClientRect();
        return rect ? rect.top + rect.height / 2 : 0;
      });
      const target = window.innerHeight * 0.5;
      let progress = 0;

      if (target >= centers[centers.length - 1]) {
        progress = centers.length - 1;
      } else {
        for (let index = 0; index < centers.length - 1; index += 1) {
          if (target <= centers[index + 1]) {
            const span = centers[index + 1] - centers[index];
            progress = index + Math.max(0, Math.min(1, (target - centers[index]) / span));
            break;
          }
        }
      }

      setActiveIndex((previous) => {
        const next = Math.round(progress);
        return previous === next ? previous : next;
      });

      stageCardRefs.current.forEach((card, index) => {
        if (!card) return;
        const distance = index - progress;
        const depth = Math.abs(distance);
        card.style.transform = `translate3d(${distance * 88}px, ${depth * 24}px, ${-depth * 125}px) rotateY(${-distance * 7}deg)`;
        card.style.opacity = String(Math.max(0.14, 1 - depth * 0.72));
        card.style.setProperty("--caption-opacity", String(Math.max(0, 1 - depth * 2.5)));
        card.style.zIndex = String(Math.round(100 - depth * 20));
      });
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
    <section
      id="projects"
      className={`selected-work ${fontClasses}${enhanced ? " is-enhanced" : ""}`}
      aria-labelledby="projects-title"
    >
      <div className="work-container">
        <header className="work-header">
          <h2 id="projects-title">Selected work</h2>
        </header>

        <div className="work-layout">
          <div className="work-narratives">
            {projects.map((project, index) => (
              <article
                className="work-story"
                data-active={activeIndex === index}
                key={project.slug}
                ref={(element) => { articleRefs.current[index] = element; }}
              >
                <div className="work-copy">
                  <p className="work-type">{project.type}</p>
                  <h3>{project.name}</h3>
                  <p className="work-description">{project.description}</p>
                  <div className="work-links">
                    <a className="work-visit-button" href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${project.name} website`}>
                      Visit the website
                    </a>
                    <a href={project.desktop} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size desktop screenshot of ${project.name}`}>
                      Desktop screenshot
                    </a>
                    <a href={project.mobile} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size mobile screenshot of ${project.name}`}>
                      Mobile screenshot
                    </a>
                  </div>
                </div>
                <StaticScreenshots project={project} />
              </article>
            ))}
          </div>

          {enhanced && (
            <div className="work-stage" aria-hidden="true">
              {projects.map((project, index) => (
                <div
                  className="work-stage-card"
                  key={project.slug}
                  ref={(element) => { stageCardRefs.current[index] = element; }}
                >
                  <div className="work-stage-desktop">
                    <img src={project.desktop} width={1440} height={900} alt="" decoding="async" />
                    <span>Desktop view</span>
                  </div>
                  <div className="work-stage-mobile">
                    <img src={project.mobile} width={390} height={844} alt="" decoding="async" />
                    <span>Mobile view</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
