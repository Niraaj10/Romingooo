"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { BentoSection } from "./BentoSection";
import { Coverflow } from "./Coverflow";
import {
  ABOUT,
  DEFAULT_ASSET_BASE,
  FEATURED_TRIPS,
  PHRASES,
  STATS,
  SUPPORT_EMAIL,
} from "./data";
import { Arrow } from "./Icons";
import { MorphPhrase } from "./MorphPhrase";
import { Navbar } from "./Navbar";
import { RollCounter } from "./RollCounter";
import { LANDING_CSS } from "./styles";
import { TripSheet } from "./TripSheet";
import type { RomingoooLandingProps, SheetRect } from "./types";
import { useInView, useReducedMotion } from "./hook";

export default function HomeSection({
  height = "100svh",
  email = SUPPORT_EMAIL,
  brand = "Romingooo",
  assetBase = DEFAULT_ASSET_BASE,
  plannerHref = "/planner",
  tripsHref = "/trips",
  loginHref = "/login",
  creatorHref = "/creator/apply",
  tours = FEATURED_TRIPS,
  className,
  style,
}: RomingoooLandingProps) {
  const reduced = useReducedMotion();
  const root = useRef(null as HTMLDivElement | null);
  const heroBg = useRef(null as HTMLDivElement | null);
  const heroEnd = useRef(null as HTMLDivElement | null);
  const about = useRef(null as HTMLParagraphElement | null);
  const statsRef = useRef(null as HTMLDivElement | null);
  const [compact, setCompact] = useState(false);
  const [active, setActive] = useState("home");
  const [sheet, setSheet] = useState(
    null as null | { i: number; from: SheetRect }
  );
  const cardEls = useRef([] as (HTMLElement | null)[]);
  const statsOn = useInView(statsRef);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll("[data-rv]"));
    if (!("IntersectionObserver" in window)) {
      return items.forEach((x) => x.setAttribute("data-in", ""));
    }
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );
    items.forEach((x) => io.observe(x));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const el = root.current;
    const end = heroEnd.current;
    if (!el || !end) return;
    const io = new IntersectionObserver((es) => {
      for (const e of es) {
        setCompact(!e.isIntersecting && e.boundingClientRect.top < 0);
      }
    });
    io.observe(end);
    const spy = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.isIntersecting) {
            setActive((e.target as HTMLElement).dataset.spy || "home");
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    el.querySelectorAll("[data-spy]").forEach((s) => spy.observe(s));
    return () => {
      io.disconnect();
      spy.disconnect();
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const words = about.current
      ? (Array.from(about.current.querySelectorAll(".hj-word")) as HTMLElement[])
      : [];
    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      const bg = heroBg.current;
      if (bg && !reduced) {
        const r = bg.parentElement!.getBoundingClientRect();
        const y = Math.min(Math.max(-r.top, 0), r.height);
        bg.style.transform =
          "translate3d(0," +
          (y * 0.32).toFixed(1) +
          "px,0) scale(" +
          (1 + y / r.height / 12).toFixed(4) +
          ")";
      }
      if (about.current) {
        const r = about.current.getBoundingClientRect();
        const p = reduced
          ? 1
          : Math.min(1, Math.max(0, (vh * 0.92 - r.top) / (vh * 0.5)));
        const lit = p * words.length;
        words.forEach(
          (w, k) =>
            (w.style.opacity = String(
              0.18 + 0.82 * Math.min(1, Math.max(0, lit - k))
            ))
        );
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    frame();
    document.addEventListener("scroll", on, { passive: true, capture: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("scroll", on, {
        capture: true,
      } as EventListenerOptions);
      window.removeEventListener("resize", on);
    };
  }, [reduced]);

  const goSection = useCallback(
    (id: string) => {
      const target = root.current?.querySelector(
        '[data-spy="' + id + '"]'
      ) as HTMLElement | null;
      target?.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
    },
    [reduced]
  );

  const rectOf = (el: HTMLElement | null): SheetRect | null => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  };

  return (
    <div
      ref={root}
      className={"hj-root" + (className ? " " + className : "")}
      style={style}
    >
      <style>{LANDING_CSS}</style>
      <Navbar
        brand={brand}
        active={active}
        compact={compact}
        reduced={reduced}
        loginHref={loginHref}
        // onGo={goSection}
      />

      <section className="hj-hero h-[90svh] mt-[75px] mx-3 rounded-3xl" data-spy="home" id="hj-home">
        <div className="hj-hero-bg" ref={heroBg}>
          <img
            className=""
            src={assetBase + "hero.webp"}
            alt="Snow peaks at dawn above dark forested ridges"
            width={1600}
            height={900}
          />
        </div>
        <div className="hj-hero-tint" />
        <h1 className="hj-h1">
          <span>
            <span className="hj-rise" style={{ animationDelay: "250ms" }}>
              Travel
            </span>{" "}
            <span className="hj-rise" style={{ animationDelay: "380ms" }}>
              <MorphPhrase phrases={PHRASES} reduced={reduced} />
            </span>
          </span>
          <span>
            {"Discover beyond the ordinary.".split(" ").map((w, k) => (
              <span key={k}>
                <span
                  className="hj-rise"
                  style={{ animationDelay: 520 + k * 90 + "ms" }}
                >
                  {w}
                </span>{" "}
              </span>
            ))}
          </span>
        </h1>
        <div className="hj-hero-foot">
          <p className="hj-rise" style={{ animationDelay: "900ms" }}>
            Verified creator-led expeditions across India or instant
            AI-generated itineraries tailored to your budget, pace, and group —
            built to explore without friction.
          </p>
          <a
            className="hj-cta hj-rise"
            style={{ animationDelay: "1050ms" }}
            href={plannerHref}
          >
            <span className="hj-cta-t">
              <span>Build my AI trip now</span>
              <span aria-hidden="true">Launch AI Planner</span>
            </span>
            <span className="hj-cta-dot" aria-hidden="true">
              <Arrow />
            </span>
          </a>
        </div>
        <div
          ref={heroEnd}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 70,
            height: 1,
          }}
          aria-hidden="true"
        />
      </section>

      <section className="hj-tours" data-spy="tours" id="hj-tours">
        <span className="hj-pill" data-rv="">
          Creator Expeditions
        </span>
        <h2
          className="hj-h2"
          data-rv=""
          style={{ "--rd": "90ms" } as CSSProperties}
        >
          Discover <span className="hj-serif">Our Most</span>
          <br />
          <span className="hj-serif">Popular</span> Trips
        </h2>
        <div data-rv="" style={{ "--rd": "180ms" } as CSSProperties}>
          <Coverflow
            tours={tours}
            base={assetBase}
            reduced={reduced}
            hidden={sheet ? sheet.i : -1}
            paused={!!sheet}
            tripsHref={tripsHref}
            onOpen={(i, el) => {
              cardEls.current[i] = el;
              const r = rectOf(el);
              if (r) setSheet({ i, from: r });
            }}
          />
        </div>
      </section>

      <section className="hj-about" data-spy="about" id="hj-about">
        <span className="hj-pill" data-rv="">
          About Romingooo
        </span>
        <p ref={about} aria-label={ABOUT}>
          {ABOUT.split(" ").map((w, k) => (
            <span key={k} aria-hidden="true">
              <span className="hj-word">{w}</span>{" "}
            </span>
          ))}
        </p>
      </section>

      <BentoSection
        assetBase={assetBase}
        tripsHref={tripsHref}
        plannerHref={plannerHref}
      />

      <section className="hj-stats" ref={statsRef} aria-label="In numbers">
        {STATS.map((s, k) => (
          <div
            className="hj-stat"
            key={s.label}
            data-rv=""
            style={{ "--rd": k * 90 + "ms" } as CSSProperties}
          >
            <strong>
              <RollCounter value={s.value} on={statsOn} delay={k * 140} />
            </strong>
            <span>{s.label}</span>
          </div>
        ))}
      </section>

      <footer className="hj-foot" data-spy="contact" id="hj-contact">
        <div>
          <h5>
            Your next journey,{" "}
            <span className="hj-serif">planned or hosted.</span>
          </h5>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a href={creatorHref}>
              Become a Trip Creator
              <Arrow />
            </a>
            <a
              href={"mailto:" + email}
              style={{ background: "var(--dark2)", color: "#fff" }}
            >
              {email}
            </a>
          </div>
        </div>
        <small>
          {brand} — AI travel planner &amp; creator-led expeditions
          <br />
          Spiti · Meghalaya · Udaipur · Gokarna
        </small>
      </footer>

      {sheet && (
        <TripSheet
          tour={tours[sheet.i]}
          index={sheet.i}
          total={tours.length}
          from={sheet.from}
          base={assetBase}
          reduced={reduced}
          getRect={() => rectOf(cardEls.current[sheet.i])}
          onClosed={() => setSheet(null)}
        />
      )}
    </div>
  );
}