"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";

const ASSETS: Record<string, string> = {
  "clerk-avatar":
    "https://assets.21st.dev/42nd/studio/5e292a815f064ecbf4de80f6399988fb413a1b23d8a2a3d921854df03cf79cbc/assets/clerk-avatar.0ke0r6cgfvodf.png",
  "user-avatar":
    "https://assets.21st.dev/42nd/studio/5e292a815f064ecbf4de80f6399988fb413a1b23d8a2a3d921854df03cf79cbc/assets/user-avatar.1wtoqp_epfnsp.png",
  "create-organization_2x":
    "https://assets.21st.dev/42nd/studio/5e292a815f064ecbf4de80f6399988fb413a1b23d8a2a3d921854df03cf79cbc/assets/create-organization_2x.1zyw5onyavff7.webp",
  "organization-list_2x":
    "https://assets.21st.dev/42nd/studio/5e292a815f064ecbf4de80f6399988fb413a1b23d8a2a3d921854df03cf79cbc/assets/organization-list_2x.16lz1x64a1any.webp",
  "organization-switcher_2x":
    "https://assets.21st.dev/42nd/studio/5e292a815f064ecbf4de80f6399988fb413a1b23d8a2a3d921854df03cf79cbc/assets/organization-switcher_2x.246pgq5gzby42.webp",
  "pricing-table_2x":
    "https://assets.21st.dev/42nd/studio/5e292a815f064ecbf4de80f6399988fb413a1b23d8a2a3d921854df03cf79cbc/assets/pricing-table_2x.2nk9n3cy07p29.webp",
  "sign-in_2x":
    "https://assets.21st.dev/42nd/studio/5e292a815f064ecbf4de80f6399988fb413a1b23d8a2a3d921854df03cf79cbc/assets/sign-in_2x.1gmw0wa141dem.webp",
  "sign-up_2x":
    "https://assets.21st.dev/42nd/studio/5e292a815f064ecbf4de80f6399988fb413a1b23d8a2a3d921854df03cf79cbc/assets/sign-up_2x.2eoh00kayhjvu.webp",
  "user-profile_2x":
    "https://assets.21st.dev/42nd/studio/5e292a815f064ecbf4de80f6399988fb413a1b23d8a2a3d921854df03cf79cbc/assets/user-profile_2x.05rljjdinsruf.webp",
  "waitlist_2x":
    "https://assets.21st.dev/42nd/studio/5e292a815f064ecbf4de80f6399988fb413a1b23d8a2a3d921854df03cf79cbc/assets/waitlist_2x.1_n8sh2w6ynyu.webp",
};

const asset = (name: string) => ASSETS[name] ?? "";

const PRODUCTS = [
  "AI Trip Planner",
  "Creator Batches",
  "Host Workspaces",
  "Group Sync",
];

const TABS: string[][] = [
  ["Quick Trip Pass", "Traveler Menu", "Trip Profile"],
  ["Departures", "Roster & Invites", "Roles"],
  ["SSO & Access", "Lead Sync"],
  [],
];

const MENU_DATA: Record<string, [string, string, string][]> = {
  Trips: [
    ["AI Trip Planner", "Day-wise routes in 30 seconds", "/planner"],
    ["Creator Expeditions", "Verified group departures across India", "/trips"],
    ["Host Workspaces", "Manage batches, co-hosts, and seats", "/creator"],
    ["Group Sync", "Shared checklists and maps", "/planner"],
  ],
  Docs: [
    ["API Reference", "Trips, creators, and planner endpoints", "/docs"],
    ["Host Guide", "Publish batches and route WhatsApp leads", "/creator/apply"],
  ],
  Changelog: [
    ["Release 1 Beta", "Live AI planner + creator directory", "/trips"],
  ],
  Company: [
    ["Become a Creator", "Host expeditions with Romingooo", "/creator/apply"],
    ["Contact", "Reach our Pune & travel ops team", "/login"],
  ],
};

function Avatar({ host = false, size = 36 }: { host?: boolean; size?: number }) {
  return (
    <img
      className="avatar"
      width={size}
      height={size}
      src={asset(host ? "clerk-avatar" : "user-avatar")}
      alt=""
    />
  );
}

function Cursor({ x, y }: { x: number; y: number }) {
  return (
    <svg
      className="demo-cursor"
      style={{ left: x, top: y }}
      width="23"
      height="23"
      viewBox="0 0 23 23"
      aria-hidden="true"
    >
      <path
        d="M5.6 4.3C5.4 3.5 6.3 2.8 7.1 3.2L17.1 9C17.9 9.5 17.7 10.6 16.9 10.8L12.6 12 10.4 15.4C9.9 16.2 8.8 16 8.5 15.2Z"
        fill="#0f141c"
        stroke="white"
      />
    </svg>
  );
}

function Glow() {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    let raf = 0;
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    function draw(t: number) {
      if (!canvas || !ctx) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      for (let y = 0; y < h; y += 3) {
        for (let x = 0; x < w; x += 3) {
          const edge = Math.min(x, y, w - x, h - y);
          if (edge > 37) continue;
          const fade = Math.max(0, 1 - Math.abs(edge - 18) / 20);
          const v = 0.5 + 0.5 * Math.sin(x * 0.035 + y * 0.027 + t * 0.0015);
          ctx.fillStyle = `rgba(47, 107, 255, ${fade * (0.08 + v * 0.22)})`;
          ctx.fillRect(x, y, 0.7, 0.7);
        }
      }
      raf = requestAnimationFrame(draw);
    }

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="glow">
      <i />
      <canvas ref={ref} />
    </div>
  );
}

function Choice({
  items,
  value,
  onChange,
  name,
  small = false,
}: {
  items: string[];
  value: number;
  onChange: (index: number) => void;
  name: string;
  small?: boolean;
}) {
  return (
    <div
      className={small ? "choices small" : "choices"}
      role="radiogroup"
      aria-label={name}
    >
      {items.map((text, i) => (
        <label key={text} className={value === i ? "selected" : ""}>
          <input
            type="radio"
            name={name}
            value={text}
            checked={value === i}
            onChange={() => onChange(i)}
          />
          <span className="dot" />
          {text}
        </label>
      ))}
    </div>
  );
}

function Header({
  plannerHref,
  tripsHref,
  loginHref,
}: {
  plannerHref: string;
  tripsHref: string;
  loginHref: string;
}) {
  const [menu, setMenu] = useState<string | null>(null);

  return (
    <>
      <Link className="announcement" href={tripsHref}>
        Release 1 Beta · Spiti &amp; Meghalaya batches open <span /> Explore
        trips <b>▸</b>
      </Link>
      <header onMouseLeave={() => setMenu(null)}>
        <Link href="/" className="brand">
          <img src={asset("clerk-avatar")} alt="" />
          romingooo
        </Link>
        <div className="nav-divider" />
        {Object.keys(MENU_DATA).map((n) => (
          <div
            className="nav-item"
            key={n}
            onMouseEnter={() => setMenu(n)}
          >
            <button
              type="button"
              aria-expanded={menu === n}
              onClick={() => setMenu(menu === n ? null : n)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setMenu(null);
              }}
            >
              {n}
              <span className="chevron" aria-hidden="true">
                ⌄
              </span>
            </button>
            {menu === n && (
              <div className="nav-menu">
                <small>{n.toUpperCase()}</small>
                {MENU_DATA[n].map(([title, desc, url], i) => (
                  <Link href={url} key={title}>
                    <span className="menu-icon">
                      {["◉", "▦", "◫", "▣"][i] ?? "⌘"}
                    </span>
                    <div>
                      {title}
                      <p>{desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
        <Link
          className="pricing"
          href={plannerHref}
          onMouseEnter={() => setMenu(null)}
        >
          Planner
        </Link>
        <div className="nav-end">
          <Link href={loginHref}>Sign in</Link>
          <i />
          <Link href="/creator/apply">Host a trip</Link>
        </div>
      </header>
    </>
  );
}

function BuildPrompt() {
  const [copied, setCopied] = useState(false);

  return (
    <div className="build-prompt">
      <div className="agent-label">
        <span className="agent-bubbles">
          <i>✳</i>
          <i>⌘</i>
          <i>◈</i>
        </span>
        Quick route CLI
      </div>
      <button
        type="button"
        aria-label="Copy planner command"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(
              "pnpm --filter @trips/web dev # romingooo.in"
            );
          } catch {
            // ignore clipboard failures in restricted contexts
          }
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        }}
      >
        <span>❯</span>
        <code>7-day Spiti + Meghalaya AI draft</code>
        <span className="copy-icon">
          {copied ? (
            "✓"
          ) : (
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          )}
        </span>
      </button>
      <span className="sr" aria-live="polite">
        {copied ? "Command copied" : ""}
      </span>
    </div>
  );
}

function FakeInput({
  label,
  text,
  placeholder,
  active = false,
}: {
  label: string;
  text: string;
  placeholder: string;
  active?: boolean;
}) {
  return (
    <div className="fake-field">
      <label>{label}</label>
      <div className={"fake-input " + (active ? "focused" : "")}>
        {text || <span>{placeholder}</span>}
        {active && <i className="caret" />}
      </div>
    </div>
  );
}

function PlannerPreview({ time }: { time: number }) {
  const t = time % 10;
  const route =
    t < 2
      ? ""
      : t < 4
        ? "Spiti Valley · 7 Days".slice(0, Math.floor((t - 2) * 14))
        : "Spiti Valley · 7 Days";
  const budget =
    t < 4.4
      ? ""
      : "₹18,500 · Solo/Group".slice(0, Math.floor((t - 4.4) * 12));
  const x = t < 1.8 ? 220 : t < 4.3 ? 230 : t < 6 ? 240 : 264;
  const y = t < 1.8 ? 120 : t < 4.3 ? 290 : t < 6 ? 375 : 438;

  return (
    <div className="auth-card panel">
      <Glow />
      <div className="auth-inner">
        <div className="auth-heading">
          <h2>Draft your AI itinerary</h2>
          <p>Set destination, pace, and seat preference in seconds.</p>
        </div>
        <div className="socials">
          <div className={"mock-button " + (t < 1.8 ? "demo-hover" : "")}>
            Himalayan Circuit <span className="last-used">Popular</span>
          </div>
          <div className="mock-button">Coastal Slow Loop</div>
        </div>
        <div className="or">
          <i />
          or
          <i />
        </div>
        <FakeInput
          label="Destination & duration"
          text={route}
          placeholder="e.g. Spiti Valley, 7 days"
          active={t >= 2 && t < 4.4}
        />
        <FakeInput
          label="Budget & vibe"
          text={budget}
          placeholder="Enter budget or group size"
          active={t >= 4.4 && t < 6}
        />
        <div className={"mock-button dark " + (t > 6 ? "demo-hover" : "")}>
          Generate itinerary <b>▸</b>
        </div>
      </div>
      <div className="card-footer">
        Prefer a hosted batch? <strong>View creators</strong>
      </div>
      <Cursor x={x} y={y} />
      {t > 7 && t < 8.5 && <div className="sheen" />}
    </div>
  );
}

function Sidebar({
  title = "Batch Hub",
  subtitle = "Manage seats & leads",
  items = ["Overview", "Roster", "Billing", "Security", "API keys"],
  active = 0,
}: {
  title?: string;
  subtitle?: string;
  items?: string[];
  active?: number;
}) {
  return (
    <aside>
      <h2>{title}</h2>
      <p>{subtitle}</p>
      <nav>
        {items.map((n, i) => (
          <div className={i === active ? "active" : ""} key={n}>
            <span>{["◉", "◈", "▰", "‹›", "⌘"][i]}</span>
            {n}
          </div>
        ))}
      </nav>
    </aside>
  );
}

function Background({ product, tab }: { product: number; tab: number }) {
  const kind =
    product === 0
      ? tab === 0
        ? "signup"
        : "profile"
      : product === 1
        ? "org"
        : "directory";

  const layouts: Record<string, [string, number, number, number][]> = {
    signup: [
      ["user-profile", -316, -115, 720],
      ["organization-list", -48, 406, 352],
      ["waitlist", 420, -253, 360],
      ["sign-in", 796, 297, 360],
    ],
    profile: [
      ["organization-switcher", 240, -178, 352],
      ["sign-up", 1008, 317, 352],
      ["organization-list", -550, -20, 352],
    ],
    org: [
      ["pricing-table", 48, 15, 360],
      ["organization-list", 792, 80, 352],
      ["user-profile", 424, 510, 720],
    ],
    directory: [
      ["organization-switcher", 240, -178, 352],
      ["sign-in", 608, -365, 352],
      ["user-profile", -498, -160, 720],
    ],
  };

  return (
    <div className="background-mask">
      <div className="background-mosaic">
        {(layouts[kind] ?? layouts.signup).map(([name, x, y, w], i) => (
          <img
            key={i}
            src={asset(`${name}_2x`)}
            style={{ left: x, top: y, width: w }}
            alt=""
          />
        ))}
      </div>
    </div>
  );
}

function Demo() {
  const [product, setProduct] = useState(0);
  const [tab, setTab] = useState(0);
  const [time, setTime] = useState(0);
  const start = useRef(performance.now());

  useEffect(() => {
    start.current = performance.now();
    setTime(0);
  }, [product, tab]);

  useEffect(() => {
    let raf = 0;
    function frame() {
      setTime((performance.now() - start.current) / 1000);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  let stageContent: ReactNode = <PlannerPreview time={time} />;
  if (product === 1) {
    stageContent = (
      <div className="profile panel">
        <Glow />
        <Sidebar
          title="Winter Batches"
          subtitle="Spiti & Kinnaur departures"
          active={1}
        />
        <div className="profile-body">
          <h3>Active Departures</h3>
          <div className="profile-row">
            <span>White Spiti · Batch 01</span>
            <div>9 / 12 seats filled</div>
            <small>18 Jan 2027</small>
          </div>
          <div className="profile-row">
            <span>Kinnaur Blossom</span>
            <div>10 / 10 seats filled</div>
            <small>Sold Out</small>
          </div>
        </div>
      </div>
    );
  } else if (product === 2) {
    stageContent = (
      <div className="wide-card directory panel">
        <Glow />
        <h2>Creator Workspaces</h2>
        <table>
          <thead>
            <tr>
              <td>Host</td>
              <td>Region</td>
              <td>Status</td>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Aarav Nair</td>
              <td>Spiti Valley</td>
              <td>
                <span className="badge status-0">Verified</span>
              </td>
            </tr>
            <tr>
              <td>Meera Rao</td>
              <td>Meghalaya</td>
              <td>
                <span className="badge status-0">Live</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    );
  } else if (product === 3) {
    stageContent = (
      <div className="access-granted panel">
        <Glow />
        <div className="success-check">✓</div>
        <h2>Group itinerary synced</h2>
        <p>Maps, stays, and WhatsApp lead updates are live for all travelers.</p>
      </div>
    );
  }

  return (
    <div className="demo">
      <Choice
        items={PRODUCTS}
        value={product}
        name="Romingooo experiences"
        onChange={(p) => {
          setProduct(p);
          setTab(0);
        }}
      />
      <div className="stage">
        <Background product={product} tab={tab} />
        <div className="stage-center" key={`${product}-${tab}`}>
          {stageContent}
        </div>
      </div>
      {TABS[product].length > 0 && (
        <div className="subnav">
          <Choice
            small
            items={TABS[product]}
            value={tab}
            name={`${PRODUCTS[product]} views`}
            onChange={setTab}
          />
        </div>
      )}
    </div>
  );
}

export interface RomingoooHeroDemoProps {
  plannerHref?: string;
  tripsHref?: string;
  loginHref?: string;
}

export default function RomingoooHeroDemo({
  plannerHref = "/planner",
  tripsHref = "/trips",
  loginHref = "/login",
}: RomingoooHeroDemoProps) {
  return (
    <div className="clerk-hero-theme">
      <Header
        plannerHref={plannerHref}
        tripsHref={tripsHref}
        loginHref={loginHref}
      />
      <main id="hero">
        <div className="hero-container">
          <div className="hero-intro">
            <div>
              <h1>
                Everything you need
                <br className="desktop-break" /> for creator trips
              </h1>
              <p>
                AI itineraries in 30 seconds and verified departures across
                India.
              </p>
            </div>
            <BuildPrompt />
          </div>
          <Demo />
        </div>
      </main>
      <Link className="support" href="/creator/apply" aria-label="Host support">
        <img src={asset("clerk-avatar")} alt="" />
      </Link>
    </div>
  );
}
