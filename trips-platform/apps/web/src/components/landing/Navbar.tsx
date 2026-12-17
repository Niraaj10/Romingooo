"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { LINKS } from "./data";
import { springStep } from "./physics";

export function Navbar({
  brand = "Romingooo",
  active: activeProp,
  compact: compactProp,
  reduced: reducedProp,
  loginHref = "/login",
  profileHref = "/profile",
  onGo,
}: {
  brand?: string;
  active?: string;
  compact?: boolean;
  reduced?: boolean;
  loginHref?: string;
  profileHref?: string;
  onGo?: (id: string) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  const isHome = pathname === "/";

  const row = useRef<HTMLDivElement | null>(null);
  const ink = useRef<HTMLDivElement | null>(null);
  const [hover, setHover] = useState("");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [prefersReduced, setPrefersReduced] = useState(false);

  const s = useRef({
    l: 0,
    r: 0,
    vl: 0,
    vr: 0,
    tl: 0,
    tr: 0,
    raf: 0,
    init: false,
  });

  // Automatically track scroll compactness & reduced motion on subpages
  useEffect(() => {
    if (compactProp !== undefined) return;
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [compactProp]);

  useEffect(() => {
    if (reducedProp !== undefined) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [reducedProp]);

  const compact = compactProp ?? scrolled;
  const reduced = reducedProp ?? prefersReduced;

  // Auto-detect active pill on subpages if parent didn't pass `active`
  const inferredActive = isHome
    ? activeProp ?? ""
    : pathname.startsWith("/trips")
    ? "trips"
    : pathname.startsWith("/planner")
    ? "planner"
    : pathname.startsWith("/creator")
    ? "creator"
    : activeProp ?? "";

  const active = activeProp ?? inferredActive;
  const target = hover || (compact ? active : "");

  const isAuthenticated = hasHydrated && Boolean(user);
  const displayName =
    user?.name?.trim().split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "Explorer";
  const initials = (user?.name?.trim() || user?.email || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const accountHref =
    user?.role === "CREATOR" ? "/creator/dashboard" : profileHref;

  const handleNav = (id: string) => {
    setOpen(false);
    if (onGo) {
      onGo(id);
      return;
    }
    if (id === "home") {
      if (isHome) {
        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
      } else {
        router.push("/");
      }
      return;
    }
    if (isHome) {
      const targetEl = document.getElementById(id);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
        return;
      }
    }
    router.push(`/#${id}`);
  };

  useEffect(() => {
    const el = row.current;
    const pill = ink.current;
    if (!el || !pill) return;
    const link = el.querySelector(
      '[data-id="' + target + '"]'
    ) as HTMLElement | null;
    const W = el.clientWidth;
    const st = s.current;
    if (link) {
      st.tl = link.offsetLeft;
      st.tr = W - (link.offsetLeft + link.offsetWidth);
    } else {
      const mid = st.init ? st.l + (W - st.l - st.r) / 2 : W / 2;
      st.tl = mid;
      st.tr = W - mid;
    }
    const paint = () =>
      (pill.style.clipPath =
        "inset(0 " +
        st.r.toFixed(2) +
        "px 0 " +
        st.l.toFixed(2) +
        "px round 999px)");
    if (!st.init || reduced) {
      st.l = st.tl;
      st.r = st.tr;
      st.init = true;
      paint();
      return;
    }
    const goingRight = st.tl > st.l;
    let last = performance.now();
    cancelAnimationFrame(st.raf);
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      [st.l, st.vl] = springStep(
        st.l,
        st.vl,
        st.tl,
        dt,
        goingRight ? 150 : 420,
        goingRight ? 17 : 34
      );
      [st.r, st.vr] = springStep(
        st.r,
        st.vr,
        st.tr,
        dt,
        goingRight ? 420 : 150,
        goingRight ? 34 : 17
      );
      paint();
      if (
        Math.abs(st.l - st.tl) +
          Math.abs(st.r - st.tr) +
          Math.abs(st.vl) +
          Math.abs(st.vr) >
        0.3
      ) {
        st.raf = requestAnimationFrame(tick);
      }
    };
    st.raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(st.raf);
  }, [target, reduced, compact]);

  const items = (copy: boolean) =>
    LINKS.map((l) => (
      <a
        key={l.id}
        href={isHome ? "#" + l.id : "/#" + l.id}
        data-id={copy ? undefined : l.id}
        className="hj-link"
        tabIndex={copy ? -1 : undefined}
        aria-current={!copy && active === l.id ? "true" : undefined}
        onMouseEnter={copy ? undefined : () => setHover(l.id)}
        onFocus={copy ? undefined : () => setHover(l.id)}
        onBlur={copy ? undefined : () => setHover("")}
        onClick={(e) => {
          e.preventDefault();
          handleNav(l.id);
        }}
      >
        {l.label}
        {l.badge && <span className="hj-badge">{l.badge}</span>}
      </a>
    ));

  return (
    <div className="hj-navwrap">
      <nav
        className="hj-nav"
        data-compact={compact ? "" : undefined}
        aria-label="Main"
      >
        <a
          className="hj-brand"
          href={isHome ? "#home" : "/"}
          onClick={(e) => {
            e.preventDefault();
            handleNav("home");
          }}
        >
          <i>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M2 20 9.5 7l3.6 6.2L15.5 9 22 20H2Z" />
            </svg>
          </i>
          {brand}
        </a>

        <div
          className="hj-links"
          ref={row}
          onMouseLeave={() => setHover("")}
        >
          {items(false)}
          <div className="hj-links-ink" ref={ink} aria-hidden="true">
            {items(true)}
          </div>
        </div>

        {isAuthenticated ? (
          <a
            className="hj-login"
            href={accountHref}
            aria-label={`Open ${displayName}'s profile`}
          >
            <span
              aria-hidden="true"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 26,
                height: 26,
                borderRadius: "999px",
                background: "#2f6bff",
                color: "#ffffff",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "-0.02em",
              }}
            >
              {initials}
            </span>
          </a>
        ) : (
          <a className="hj-login" href={loginHref}>
            <svg
              viewBox="0 0 28 28"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              aria-hidden="true"
            >
              <circle cx="14" cy="14" r="12.5" />
              <path
                d="M9 14h10M15 10l4 4-4 4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Log in
          </a>
        )}

        <button
          className="hj-menu"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <i />
          <i />
        </button>

        <div className="hj-drop" data-open={open ? "" : undefined}>
          {LINKS.map((l) => (
            <a
              key={l.id}
              href={isHome ? "#" + l.id : "/#" + l.id}
              tabIndex={open ? 0 : -1}
              aria-current={active === l.id ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                handleNav(l.id);
              }}
            >
              {l.label}
              {l.badge && <span className="hj-badge">{l.badge}</span>}
            </a>
          ))}
          {isAuthenticated ? (
            <a
              href={accountHref}
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
            >
              {displayName} · Profile
            </a>
          ) : (
            <a
              href={loginHref}
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
            >
              Log in
            </a>
          )}
        </div>
      </nav>
    </div>
  );
}
