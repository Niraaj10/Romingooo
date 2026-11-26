import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12">
      <div className="rounded-[24px] bg-white p-8 shadow-sm md:p-14">
        <span className="inline-block rounded-full bg-sky-50 px-4 py-1.5 text-sm font-medium text-sky-600">
          India-First Creator Group Travel
        </span>
        <h1 className="mt-6 text-4xl font-light tracking-tight text-ink md:text-6xl">
          Travel with creators you trust, or build your own plan in seconds.
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate">
          Browse verified creator-led trips with transparent cost breakdowns, or let the AI planner
          craft three distinct itineraries you can mix, edit, and save.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/trips/spiti-valley-7-days-demo"
            className="min-h-[44px] inline-flex items-center rounded-full bg-sun-400 px-6 py-3 text-sm font-semibold text-ink transition hover:brightness-95"
          >
            View Sample Creator Trip
          </Link>
          <Link
            href="/planner"
            className="min-h-[44px] inline-flex items-center rounded-full bg-ink px-6 py-3 text-sm font-medium text-white transition hover:opacity-90"
          >
            Try AI Trip Planner
          </Link>
        </div>
      </div>
    </main>
  );
}
