import { useRef, useState, type CSSProperties } from "react";
import { BARS } from "./data";
import { RollCounter } from "./RollCounter";
import { useInView } from "./hook";

export function BentoSection({
  assetBase,
  tripsHref,
  plannerHref,
}: {
  assetBase: string;
  tripsHref: string;
  plannerHref: string;
}) {
  const bentoRef = useRef(null as HTMLDivElement | null);
  const [creatorMode, setCreatorMode] = useState(true);
  const [moving, setMoving] = useState(false);
  const [mfy, setMfy] = useState(false);
  const bentoOn = useInView(bentoRef);

  const flip = () => {
    setMoving(true);
    setCreatorMode((v) => !v);
    window.setTimeout(() => setMoving(false), 260);
  };

  return (
    <section
      className="hj-bento"
      data-spy="experiences"
      id="hj-experiences"
      ref={bentoRef}
    >
      <div className="hj-tile hj-darkc" data-rv="">
        <div className="hj-darkc-top">
          <svg
            viewBox="0 0 30 30"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="6" cy="22" r="2.4" />
            <path
              d="M8.4 22H16a4 4 0 0 0 0-8h-3a4 4 0 0 1 0-8h9"
              strokeDasharray="2.6 2.6"
            />
            <path d="m20 3 4 3-4 3" />
          </svg>
          <span className="hj-switch">
            <span className="hj-switch-l" aria-hidden="true">
              <span
                style={{
                  transform: creatorMode ? "none" : "translateY(-100%)",
                }}
              >
                creator-led
              </span>
              <span
                style={{
                  transform: creatorMode ? "none" : "translateY(-100%)",
                }}
              >
                ai planner
              </span>
            </span>
            <button
              className="hj-track"
              role="switch"
              aria-checked={creatorMode}
              aria-label="Travel mode"
              data-moving={moving ? "" : undefined}
              onClick={flip}
            >
              <span className="hj-knob" />
            </button>
          </span>
        </div>
        <div className="hj-darkc-copy">
          <p data-off={creatorMode ? undefined : ""} aria-hidden={!creatorMode}>
            Join vetted travel creators on small-group departures with
            transparent cost breakdowns, live slot tracking and direct WhatsApp
            booking — <b>authentic, hosted and hassle-free.</b>
          </p>
          <p data-off={creatorMode ? "" : undefined} aria-hidden={creatorMode}>
            Generate three custom itineraries — Budget, Balanced &amp; Comfort —
            mix days across plans and save shareable guides —{" "}
            <b>instant, verified and truly yours.</b>
          </p>
        </div>
        <a className="hj-tailor" href={creatorMode ? tripsHref : plannerHref}>
          <span className="hj-tailor-t">
            <span
              style={{
                transform: creatorMode ? "none" : "translateY(-100%)",
              }}
            >
              Explore Creator Trips
            </span>
            <span
              style={{
                transform: creatorMode ? "none" : "translateY(-100%)",
              }}
              aria-hidden="true"
            >
              Generate AI Itinerary
            </span>
          </span>
        </a>
      </div>

      <div
        className="hj-tile hj-photo"
        data-rv=""
        style={{ "--rd": "110ms" } as CSSProperties}
      >
        <img
          src={assetBase + "trekker.webp"}
          alt="Travel creator leading a mountain ridge expedition"
          loading="lazy"
          width={720}
          height={900}
        />
        <button
          className="hj-mfy"
          aria-expanded={mfy}
          onClick={() => setMfy((v) => !v)}
          onMouseLeave={() => setMfy(false)}
        >
          <span className="hj-mfy-h">
            Made for You
            <span className="hj-mfy-plus" aria-hidden="true" />
          </span>
          <span className="hj-mfy-b">
            <div>
              <span>AI Engine</span>3 styles in seconds
            </div>
            <div>
              <span>Group Modes</span>Solo · Friends · Family
            </div>
            <div>
              <span>Guides</span>Mix days &amp; share by link
            </div>
            <div>
              <span>Booking</span>Direct creator WhatsApp
            </div>
          </span>
        </button>
      </div>

      <div
        className="hj-tile hj-statc"
        data-rv=""
        style={{ "--rd": "220ms" } as CSSProperties}
      >
        <div className="hj-big">
          <RollCounter value="100+" on={bentoOn} delay={300} />
        </div>
        <h4>Curated &amp; AI Routes</h4>
        <p>
          Verified creator departures and AI-crafted day-by-day plans built
          around real Indian travel costs.
        </p>
        <div className="hj-bars">
          {BARS.map((b, r) => (
            <div className="hj-bar" key={b.label}>
              <span>{b.label}</span>
              <span
                className="hj-dots"
                data-on={bentoOn ? "" : undefined}
                aria-hidden="true"
              >
                {Array.from({ length: b.dots }, (_, k) => (
                  <i
                    key={k}
                    style={{
                      transitionDelay: 450 + r * 160 + k * 45 + "ms",
                    }}
                  />
                ))}
              </span>
              <span>
                <RollCounter
                  value={String(b.value)}
                  on={bentoOn}
                  delay={500 + r * 160}
                />
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}