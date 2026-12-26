"use client";

import { useEffect, useRef, useState } from "react";

const openingSource = "/ocean/briskfold-cinematic-ocean-hero-v4.mp4";
const loopSource = "/ocean/briskfold-lightning-ocean-loop-1080p.mp4";
const handoffTime = 7;

export default function HeroMedia() {
  const openingRef = useRef<HTMLVideoElement>(null);
  const loopRef = useRef<HTMLVideoElement>(null);
  const handoffRequested = useRef(false);
  const userPaused = useRef(false);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [openingReady, setOpeningReady] = useState(false);
  const [handoff, setHandoff] = useState(false);
  const [playing, setPlaying] = useState(false);

  const startLoop = () => {
    const loop = loopRef.current;
    if (!loop || loop.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || handoffRequested.current || userPaused.current) return;
    handoffRequested.current = true;
    loop.currentTime = 0;
    loop.muted = true;
    loop.play().catch(() => {
      if (!userPaused.current) setFallback(true);
    });
  };

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let active = true;
    const syncPreference = () => {
      if (preference.matches) {
        setMotionAllowed(false);
        openingRef.current?.pause();
        loopRef.current?.pause();
        setPlaying(false);
        setOpeningReady(false);
        setHandoff(false);
        handoffRequested.current = false;
        userPaused.current = false;
        return;
      }
      const poster = new Image();
      poster.src = "/ocean/hero-v4-poster-start.jpg";
      poster.decode().then(() => {
        if (active && !preference.matches) setMotionAllowed(true);
      }).catch(() => {
        if (active) setFallback(true);
      });
    };
    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => {
      active = false;
      preference.removeEventListener("change", syncPreference);
    };
  }, []);

  useEffect(() => {
    if (!motionAllowed || fallback) return;
    const opening = openingRef.current;
    if (!opening) return;
    opening.muted = true;
    const attempt = opening.play();
    if (attempt) attempt.catch(() => setFallback(true));
  }, [motionAllowed, fallback]);

  const togglePlayback = async () => {
    const opening = openingRef.current;
    const loop = loopRef.current;
    if (!opening || !loop) return;
    if (playing) {
      userPaused.current = true;
      opening.pause();
      loop.pause();
      setPlaying(false);
      return;
    }
    try {
      userPaused.current = false;
      if (!opening.ended) await opening.play();
      if (handoff || opening.ended) {
        if (handoffRequested.current) await loop.play();
        else startLoop();
      }
      setPlaying(true);
    } catch {
      setFallback(true);
    }
  };

  return (
    <div className={`hero-media${fallback ? " hero-media-fallback" : ""}`}>
      <div className="hero-media-image" aria-hidden="true" />
      {motionAllowed && !fallback && (
        <video
          ref={openingRef}
          aria-hidden="true"
          className={`hero-video${openingReady ? " hero-video-ready" : ""}`}
          autoPlay
          muted
          playsInline
          preload="auto"
          poster="/ocean/hero-v4-poster-start.jpg"
          onPlaying={() => { setOpeningReady(true); setPlaying(true); }}
          onTimeUpdate={(event) => {
            if (event.currentTarget.currentTime >= handoffTime) startLoop();
          }}
          onPause={() => {
            if (loopRef.current?.paused) setPlaying(false);
          }}
          onEnded={() => {
            if (loopRef.current?.paused) setPlaying(false);
            else startLoop();
          }}
          onError={() => setFallback(true)}
        >
          <source src={openingSource} type="video/mp4" />
        </video>
      )}
      {motionAllowed && !fallback && (
        <video
          ref={loopRef}
          aria-hidden="true"
          className={`hero-video hero-loop-video${handoff ? " hero-loop-video-active" : ""}`}
          muted
          playsInline
          loop
          preload="auto"
          onCanPlay={() => {
            if ((openingRef.current?.currentTime ?? 0) >= handoffTime) startLoop();
          }}
          onPlaying={() => { setHandoff(true); setPlaying(true); }}
          onPause={() => {
            if (openingRef.current?.paused || openingRef.current?.ended) setPlaying(false);
          }}
          onError={() => setFallback(true)}
        >
          <source src={loopSource} type="video/mp4" />
        </video>
      )}
      {motionAllowed && !fallback && (
        <button
          className="media-control"
          type="button"
          onClick={togglePlayback}
          aria-label={playing ? "Pause background video" : "Play background video"}
          title={playing ? "Pause video" : "Play video"}
        >
          {playing ? <span className="pause-icon" /> : <span className="play-icon" />}
        </button>
      )}
    </div>
  );
}
