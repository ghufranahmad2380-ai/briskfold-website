"use client";

import { usePathname, useRouter } from "next/navigation";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: "500", display: "swap", variable: "--font-cormorant" });
const manrope = Manrope({ subsets: ["latin"], weight: ["400", "600"], display: "swap", variable: "--font-manrope" });

const links = [
  { label: "Home", href: "/#top", id: "top" },
  { label: "Selected Work", href: "/#projects", id: "projects" },
  { label: "What We Do", href: "/#services", id: "services" },
  { label: "How a Project Works", href: "/#process", id: "process" },
  { label: "About Briskfold", href: "/#about", id: "about" },
  { label: "Contact", href: "/contact", id: "contact" },
] as const;

type Phase = "closed" | "open" | "closing";

function jumpTo(id: string) {
  const element = document.getElementById(id);
  if (!element) return;
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo({ top: id === "top" ? 0 : window.scrollY + element.getBoundingClientRect().top, behavior: "instant" as ScrollBehavior });
  requestAnimationFrame(() => { root.style.scrollBehavior = previous; });
}

export default function NavigationMenu() {
  const pathname = usePathname();
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("closed");
  const [active, setActive] = useState("top");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);
  const pendingRoute = useRef<{ path: string; id: string } | null>(null);
  const open = phase !== "closed";

  const close = useCallback(() => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setPhase("closing");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    closeTimer.current = window.setTimeout(() => {
      setPhase("closed");
      triggerRef.current?.focus({ preventScroll: true });
    }, reduced ? 0 : 620);
  }, []);

  useEffect(() => () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
  }, []);

  useEffect(() => {
    const pending = pendingRoute.current;
    if (!pending || pending.path !== pathname) return;
    pendingRoute.current = null;
    requestAnimationFrame(() => {
      if (pending.id) jumpTo(pending.id);
      close();
    });
  }, [pathname, close]);

  useEffect(() => {
    if (pathname === "/contact") {
      setActive("contact");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const threshold = window.innerHeight * 0.38;
      let current = "top";
      for (const id of ["projects", "services", "process", "about", "contact"]) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= threshold) current = id;
      }
      setActive(current);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    const background = document.querySelectorAll<HTMLElement>(".site-content-layer, .footer-reveal-track");
    background.forEach((element) => { element.inert = true; });
    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
      background.forEach((element) => { element.inert = false; });
    };
  }, [open, pathname]);

  useLayoutEffect(() => {
    if (phase === "open") closeRef.current?.focus({ preventScroll: true });
  }, [phase]);

  useLayoutEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (phase === "open") close();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = [...(panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !panelRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panelRef.current?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, phase, close]);

  const openMenu = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setPhase("open");
  };

  const choose = (event: React.MouseEvent<HTMLAnchorElement>, href: string, id: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const path = href.split("#")[0];
    if (path === pathname) {
      if (window.location.pathname + window.location.hash !== href) window.history.pushState(null, "", href);
      if (id !== "contact") jumpTo(id);
      close();
    } else {
      pendingRoute.current = { path, id: id === "contact" ? "" : id };
      router.push(href, { scroll: false });
    }
  };

  return (
    <div className={`navigation-shell ${cormorant.variable} ${manrope.variable}`}>
      <button ref={triggerRef} type="button" className="menu-trigger" onClick={openMenu} aria-label="Open navigation menu" aria-controls="site-menu" aria-expanded={open} tabIndex={open ? -1 : 0}>
        <span className="menu-trigger-lines" aria-hidden="true"><i /><i /><i /></span>
      </button>
      <section id="site-menu" ref={panelRef} className="menu-panel" data-state={phase} role="dialog" aria-modal="true" aria-label="Navigation menu" aria-hidden={!open} inert={!open}>
        <div className="menu-panel-inner">
          <div className="menu-topline">
            <span className="menu-brand">Briskfold<span>.</span></span>
            <button ref={closeRef} type="button" className="menu-close" onClick={close} aria-label="Close navigation menu">Close <span aria-hidden="true">×</span></button>
          </div>
          <div className="menu-body">
            <p className="menu-caption">Explore Briskfold</p>
            <nav aria-label="Full navigation">
              {links.map((link, index) => (
                <a key={link.id} href={link.href} onClick={(event) => choose(event, link.href, link.id)} className="menu-link" style={{ "--menu-index": index } as React.CSSProperties} aria-current={active === link.id ? "location" : undefined}>
                  <span className="menu-link-text">{link.label}</span><span className="menu-link-mark" aria-hidden="true">↗</span>
                </a>
              ))}
            </nav>
          </div>
          <div className="menu-bottomline"><span>Web design &amp; development studio</span><span>Made with purpose.</span></div>
        </div>
      </section>
    </div>
  );
}
