"use client";

export function AdminProfileView({
  user,
  onSignOut,
}: {
  user: { name?: string | null; email: string };
  onSignOut: () => void;
}) {
  const displayName = user.name || "Administrator";
  const initial = displayName[0]?.toUpperCase() || "A";

  const quickModules = [
    {
      title: "Creator Verification",
      desc: "Approve or decline pending creator applications & assign Verified Host badges.",
      href: "/admin/creators",
      cta: "Review Applications →",
    },
    {
      title: "Trip Moderation",
      desc: "Monitor published expeditions, handle flagged listings, and audit seat updates.",
      href: "/admin/trips",
      cta: "Moderate Trips →",
    },
    {
      title: "Public Marketplace",
      desc: "Inspect live SSR trip pages and verify WhatsApp deep-link previews.",
      href: "/trips",
      cta: "Open Marketplace →",
    },
    {
      title: "AI Planner Ops",
      desc: "Test itinerary generation flows and inspect saved blueprint output quality.",
      href: "/planner",
      cta: "Open AI Planner →",
    },
  ];

  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] pt-24 sm:pt-28 text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
      <div className="mx-auto max-w-[1260px] space-y-6 px-4 pb-24 sm:px-8">
        {/* Admin Hero Card */}
        <section className="relative overflow-hidden rounded-[30px] bg-[#14111d] p-7 sm:p-10 text-white shadow-[0_30px_60px_-28px_rgba(15,10,30,0.5)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-rose-500/20 blur-3xl"
          />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-center gap-5">
              <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-[24px] bg-rose-500 text-[28px] font-semibold">
                {initial}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-rose-500/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-rose-300 ring-1 ring-rose-400/30">
                    ● Platform Admin
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.06em]">
                    Full Access
                  </span>
                </div>
                <h1 className="mt-2.5 text-[32px] sm:text-[38px] font-medium leading-[1.08] tracking-[-0.04em]">
                  {displayName}
                </h1>
                <p className="mt-1 text-[13.5px] text-white/70">
                  {user.email} · Romingooo Platform Operations &amp; Moderation
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href="/admin/creators"
                className="inline-flex h-[46px] items-center rounded-full bg-white px-5 text-[13px] font-semibold text-[#0f141c] transition-colors hover:bg-rose-500 hover:text-white"
              >
                Verify Creators →
              </a>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex h-[46px] items-center rounded-full bg-white/12 px-5 text-[13px] font-medium text-white hover:bg-white/20"
              >
                Sign out
              </button>
            </div>
          </div>
        </section>

        {/* Admin Control Grid */}
        <section className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-6 sm:p-8">
          <span className="inline-flex h-[30px] items-center rounded-full bg-white dark:bg-[#171c26] px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em]">
            Admin Console
          </span>
          <h2 className="mt-3 text-[24px] font-medium tracking-[-0.035em]">
            Moderation{" "}
            <span className="font-serif italic font-semibold">
              &amp; operations.
            </span>
          </h2>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {quickModules.map((mod) => (
              <div
                key={mod.title}
                className="flex flex-col justify-between rounded-[22px] bg-white dark:bg-[#0b0e14] p-6"
              >
                <div>
                  <h3 className="text-[17px] font-semibold tracking-[-0.02em]">
                    {mod.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.5] text-[#8b919b]">
                    {mod.desc}
                  </p>
                </div>
                <a
                  href={mod.href}
                  className="mt-5 inline-flex h-[40px] w-fit items-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-5 text-[12.5px] font-medium text-white dark:text-[#0b0e14] hover:bg-rose-500 hover:text-white transition-colors"
                >
                  {mod.cta}
                </a>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
