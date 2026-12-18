import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type CSSProperties,
  } from "react";
  import type { FeaturedTrip, SheetRect } from "./types";
  
  export function TripSheet({
    tour,
    index,
    total,
    from,
    base,
    reduced,
    getRect,
    onClosed,
  }: {
    tour: FeaturedTrip;
    index: number;
    total: number;
    from: SheetRect;
    base: string;
    reduced: boolean;
    getRect: () => SheetRect | null;
    onClosed: () => void;
  }) {
    const [st, setSt] = useState("from");
    const [rect, setRect] = useState(from);
    const closeBtn = useRef(null as HTMLButtonElement | null);
    const [vp, setVp] = useState({ w: 1440, h: 900 });
  
    useLayoutEffect(() => {
      const fit = () => setVp({ w: window.innerWidth, h: window.innerHeight });
      fit();
      window.addEventListener("resize", fit);
      let r2 = 0;
      const r1 = requestAnimationFrame(
        () => (r2 = requestAnimationFrame(() => setSt("open")))
      );
      return () => {
        cancelAnimationFrame(r1);
        cancelAnimationFrame(r2);
        window.removeEventListener("resize", fit);
      };
    }, []);
  
    const close = useCallback(() => {
      const r = getRect();
      if (r) setRect(r);
      setSt("closing");
      window.setTimeout(onClosed, reduced ? 10 : 680);
    }, [getRect, onClosed, reduced]);
  
    useEffect(() => {
      if (st === "open") closeBtn.current?.focus({ preventScroll: true });
    }, [st]);
  
    useEffect(() => {
      const key = (e: KeyboardEvent) => e.key === "Escape" && close();
      window.addEventListener("keydown", key);
      const html = document.documentElement;
      const was = html.style.overflow;
      html.style.overflow = "hidden";
      return () => {
        window.removeEventListener("keydown", key);
        html.style.overflow = was;
      };
    }, [close]);
  
    const small = vp.w < 860;
    const W = small ? vp.w - 20 : Math.min(1010, vp.w - 40);
    const H = small ? vp.h - 20 : Math.min(640, vp.h - 48);
    const box: CSSProperties =
      st === "open"
        ? {
            left: (vp.w - W) / 2,
            top: (vp.h - H) / 2,
            width: W,
            height: H,
            borderRadius: 30,
          }
        : { ...rect, borderRadius: 26 };
    const [first, ...rest] = tour.name.split(" ");
  
    return (
      <>
        <div className="hj-veil" data-st={st} onClick={close} />
        <div
          className="hj-sheet"
          data-st={st}
          style={box}
          role="dialog"
          aria-modal="true"
          aria-label={tour.name}
        >
          <div className="hj-sheet-media">
            <img
              src={
                /^https?:\/\//i.test(tour.imageKey)
                  ? tour.imageKey
                  : base + tour.imageKey + ".webp"
              }
              alt=""
              width={720}
              height={900}
            />
            <div className="hj-sheet-cap">
              <h3>{tour.name}</h3>
              <span className="hj-price">{tour.price}</span>
            </div>
          </div>
          <button
            className="hj-x"
            ref={closeBtn}
            onClick={close}
            aria-label="Close"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
          <div className="hj-sheet-body">
            <span className="hj-pill">
              {"Trip " +
                String(index + 1).padStart(2, "0") +
                " / " +
                String(total).padStart(2, "0")}
            </span>
            <h2>
              {first} <span className="hj-serif">{rest.join(" ")}</span>
            </h2>
            <p>
              {tour.blurb +
                " Verified creator itinerary with zero platform booking commissions."}
            </p>
            <div className="hj-meta">
              <div>
                <span>Per Slot</span>
                <b>{tour.price}</b>
              </div>
              <div>
                <span>Duration</span>
                <b>{tour.days}</b>
              </div>
              <div>
                <span>Season</span>
                <b>{tour.season}</b>
              </div>
              <div>
                <span>Group</span>
                <b>{tour.group}</b>
              </div>
            </div>
            <ul className="hj-plan">
              {tour.plan.map((p, k) => (
                <li key={k}>
                  <span>{"Day " + (k + 1)}</span>
                  {p}
                </li>
              ))}
            </ul>
            <div className="hj-sheet-act">
              <a className="hj-book" href={"/trips/" + tour.slug}>
                View full itinerary &amp; reserve slot
              </a>
            </div>
          </div>
        </div>
      </>
    );
  }