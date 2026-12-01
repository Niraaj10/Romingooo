import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type MouseEvent as RMouseEvent,
    type PointerEvent as RPointerEvent,
  } from "react";
  import { Arrow } from "./Icons";
  import { cardPose, loopOffset, springStep } from "./physics";
  import type { FeaturedTrip } from "./types";
  
  export function Coverflow({
    tours,
    base,
    reduced,
    hidden,
    paused,
    tripsHref,
    onOpen,
  }: {
    tours: FeaturedTrip[];
    base: string;
    reduced: boolean;
    hidden: number;
    paused: boolean;
    tripsHref: string;
    onOpen: (i: number, el: HTMLElement) => void;
  }) {
    const n = tours.length;
    const stage = useRef(null as HTMLDivElement | null);
    const cards = useRef([] as (HTMLDivElement | null)[]);
    const m = useRef({
      pos: 2,
      v: 0,
      target: 2,
      k: 1,
      gap1: 330,
      gap2: 236,
      raf: 0,
      last: 0,
      drag: false,
      sx: 0,
      sp: 0,
      moved: 0,
      vx: 0,
      lx: 0,
      lt: 0,
      hover: false,
      visible: true,
    });
    const [active, setActive] = useState(2);
    const [h, setH] = useState(560);
  
    const paint = useCallback(() => {
      const st = m.current;
      for (let i = 0; i < n; i++) {
        const el = cards.current[i];
        if (!el) continue;
        const d = loopOffset(i, st.pos, n);
        const p = cardPose(d, st.gap1, st.gap2);
        el.style.transform =
          "translate3d(" +
          p.x.toFixed(2) +
          "px,0," +
          p.z.toFixed(1) +
          "px) rotateY(" +
          p.rotate.toFixed(2) +
          "deg) scale(" +
          (p.scale * st.k).toFixed(4) +
          ")";
        el.style.opacity = String(p.opacity);
        el.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
        el.style.pointerEvents = p.opacity < 0.5 ? "none" : "";
        if (Math.abs(d) < 0.5) el.setAttribute("data-center", "");
        else el.removeAttribute("data-center");
      }
    }, [n]);
  
    const run = useCallback(() => {
      const st = m.current;
      cancelAnimationFrame(st.raf);
      st.last = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.032, (now - st.last) / 1000);
        st.last = now;
        if (!st.drag) {
          if (reduced) {
            st.pos = st.target;
            st.v = 0;
          } else {
            [st.pos, st.v] = springStep(st.pos, st.v, st.target, dt, 120, 21);
          }
        }
        paint();
        if (
          st.drag ||
          Math.abs(st.pos - st.target) > 0.0005 ||
          Math.abs(st.v) > 0.0005
        ) {
          st.raf = requestAnimationFrame(tick);
        } else {
          st.pos = st.target;
          paint();
        }
      };
      st.raf = requestAnimationFrame(tick);
    }, [paint, reduced]);
  
    const go = useCallback(
      (t: number) => {
        const st = m.current;
        st.target = t;
        setActive(((Math.round(t) % n) + n) % n);
        run();
      },
      [n, run]
    );
  
    const step = useCallback(
      (dir: number) => go(Math.round(m.current.target) + dir),
      [go]
    );
  
    const goTo = useCallback(
      (i: number) => {
        const st = m.current;
        const r = Math.round(st.target);
        go(r + Math.round(loopOffset(i, r, n)));
      },
      [go, n]
    );
  
    useLayoutEffect(() => {
      const el = stage.current;
      if (!el) return;
      const fit = () => {
        const W = el.clientWidth;
        const st = m.current;
        const cw =
          W < 760
            ? Math.min(330, W * 0.66)
            : Math.max(250, Math.min(372, W * 0.258));
        st.k = cw / 372;
        st.gap1 = W < 760 ? cw * 0.74 : cw * 0.875;
        st.gap2 = W < 760 ? cw * 0.56 : cw * 0.7;
        setH(Math.round(488 * st.k + 24));
        paint();
      };
      fit();
      const ro = new ResizeObserver(fit);
      ro.observe(el);
      return () => ro.disconnect();
    }, [paint]);
  
    useEffect(() => {
      const el = stage.current;
      if (!el) return;
      const io = new IntersectionObserver(
        (es) => (m.current.visible = es[0]?.isIntersecting ?? true)
      );
      io.observe(el);
      const t = window.setInterval(() => {
        const st = m.current;
        if (
          reduced ||
          paused ||
          st.hover ||
          st.drag ||
          !st.visible ||
          document.hidden
        )
          return;
        step(1);
      }, 4800);
      return () => {
        window.clearInterval(t);
        io.disconnect();
      };
    }, [reduced, paused, step]);
  
    useEffect(() => () => cancelAnimationFrame(m.current.raf), []);
  
    const down = (e: RPointerEvent) => {
      if (e.button !== 0) return;
      const st = m.current;
      st.drag = true;
      st.sx = e.clientX;
      st.sp = st.pos;
      st.moved = 0;
      st.vx = 0;
      st.lx = e.clientX;
      st.lt = performance.now();
      run();
    };
  
    const move = (e: RPointerEvent) => {
      const st = m.current;
      if (!st.drag) return;
      const dx = e.clientX - st.sx;
      st.moved = Math.max(st.moved, Math.abs(dx));
      if (st.moved > 6) {
        stage.current?.setAttribute("data-drag", "");
        if (!stage.current?.hasPointerCapture(e.pointerId)) {
          stage.current?.setPointerCapture(e.pointerId);
        }
      }
      st.pos = st.sp - dx / st.gap1;
      const now = performance.now();
      const dt = Math.max(1, now - st.lt);
      st.vx = 0.8 * ((e.clientX - st.lx) / dt) + 0.2 * st.vx;
      st.lx = e.clientX;
      st.lt = now;
    };
  
    const up = () => {
      const st = m.current;
      if (!st.drag) return;
      st.drag = false;
      stage.current?.removeAttribute("data-drag");
      if (st.moved > 6) {
        st.v = (-st.vx * 1000) / st.gap1;
        go(Math.round(st.pos - st.vx * 0.35));
        window.setTimeout(() => (st.moved = 0), 0);
      } else {
        run();
      }
    };
  
    const clickCard = (i: number, e: RMouseEvent) => {
      if (m.current.moved > 6) return;
      const card = cards.current[i];
      if (
        i === active &&
        card &&
        Math.abs(m.current.pos - m.current.target) < 0.05
      ) {
        onOpen(i, card);
      } else {
        goTo(i);
      }
      e.stopPropagation();
    };
  
    return (
      <>
        <div
          className="hj-stage"
          ref={stage}
          style={{ height: h }}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Popular creator trips"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onMouseEnter={() => (m.current.hover = true)}
          onMouseLeave={() => (m.current.hover = false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") step(1);
            else if (e.key === "ArrowLeft") step(-1);
            else if (e.key === "Enter" && e.target === stage.current) {
              const c = cards.current[active];
              if (c) onOpen(active, c);
            } else return;
            e.preventDefault();
          }}
        >
          {tours.map((t, i) => (
            <div
              key={t.id}
              ref={(el) => {
                cards.current[i] = el;
              }}
              className="hj-card"
              data-hide={hidden === i ? "" : undefined}
              role="group"
              aria-roledescription="slide"
              aria-label={i + 1 + " of " + n + ": " + t.name}
              aria-hidden={i !== active ? "true" : undefined}
              onClick={(e) => clickCard(i, e)}
            >
              <img
                className="hj-card-img"
                src={base + t.imageKey + ".webp"}
                alt={t.name}
                draggable={false}
                loading="lazy"
                decoding="async"
                width={372}
                height={488}
              />
              <img
                className="hj-card-blur"
                src={base + t.imageKey + ".webp"}
                alt=""
                aria-hidden="true"
                draggable={false}
                loading="lazy"
                decoding="async"
                width={372}
                height={488}
              />
              <div className="hj-card-shade" />
              <div className="hj-card-body">
                <div className="hj-card-head">
                  <h3>{t.name}</h3>
                  <span className="hj-price">{t.price}</span>
                </div>
                <p>{t.blurb}</p>
                <div className="hj-chips">
                  <span>{t.start}</span>
                  <span>{t.days}</span>
                </div>
                <button
                  className="hj-explore"
                  tabIndex={i === active ? 0 : -1}
                  aria-label={"Explore " + t.name}
                >
                  Explore
                  <Arrow />
                </button>
              </div>
            </div>
          ))}
        </div>
        <span className="hj-live" aria-live="polite">
          {tours[active].name +
            ", " +
            tours[active].price +
            ", " +
            tours[active].days}
        </span>
        <div className="hj-ctrl" data-rv="">
          <button
            className="hj-arrow"
            data-soft=""
            aria-label="Previous trip"
            onClick={() => step(-1)}
          >
            <Arrow dir={-1} />
          </button>
          <a className="hj-more" href={tripsHref}>
            Browse All Trips
          </a>
          <button
            className="hj-arrow"
            aria-label="Next trip"
            onClick={() => step(1)}
          >
            <Arrow />
          </button>
        </div>
      </>
    );
  }