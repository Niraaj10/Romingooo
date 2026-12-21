import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen w-full bg-white dark:bg-[#0b0e14] text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased flex items-center justify-center px-4 py-24 sm:px-8">
      <div className="w-full max-w-[640px] rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-8 sm:p-12 text-center">
        <span className="inline-flex h-[34px] items-center rounded-full bg-white dark:bg-[#0b0e14] px-4 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836]">
          Error 404 · Route Not Found
        </span>

        <h1 className="mt-6 text-[64px] sm:text-[84px] font-semibold leading-none tracking-[-0.06em] text-[#0f141c] dark:text-[#eef0f4]">
          404
        </h1>

        <h2 className="mt-3 text-[26px] sm:text-[32px] font-medium leading-[1.1] tracking-[-0.035em] text-[#0f141c] dark:text-[#eef0f4]">
          Looks like this trail{" "}
          <span className="font-serif italic font-semibold tracking-[-0.02em] text-[#1b2236] dark:text-[#dfe5f3]">
            doesn&apos;t exist.
          </span>
        </h2>

        <p className="mx-auto mt-3 max-w-md text-[14px] leading-[1.55] text-[#8b919b]">
          The expedition or page you&apos;re looking for may have moved, been
          unpublished, or the link might be broken.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/trips"
            className="inline-flex h-[44px] items-center justify-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-6 text-[13px] font-medium text-white dark:text-[#0b0e14] hover:bg-[#2f6bff] hover:text-white transition-colors"
          >
            Browse Expeditions
          </Link>

          <Link
            href="/"
            className="inline-flex h-[44px] items-center justify-center rounded-full bg-white dark:bg-[#0b0e14] px-6 text-[13px] font-medium text-[#0f141c] dark:text-[#eef0f4] ring-1 ring-[#e7e8eb] dark:ring-[#222836] hover:bg-[#e7e8eb] dark:hover:bg-[#1e2532] transition-colors"
          >
            Back Home
          </Link>
        </div>
      </div>
    </main>
  );
}
