"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { creatorsApi, type PublicCreator } from "@/lib/api/creators";
import { LANDING_CSS } from "../landing/styles";
import { RipplePulseLoader } from "../ui/ripple-pulse-loader";

function formatFollowers(count: number): string {
    if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
    if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
    return String(count);
}

export default function CreatorsDirectorySection() {
    const [creators, setCreators] = useState<PublicCreator[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [query, setQuery] = useState("");

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        setError(null);

        creatorsApi.listPublic()
            .then((list) => {
                if (!cancelled) setCreators(list);
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(
                        err instanceof Error ? err.message : "Failed to load creators."
                    );
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return creators;
        return creators.filter(
            (c) =>
                c.name.toLowerCase().includes(q) ||
                c.handle.toLowerCase().includes(q) ||
                c.bio.toLowerCase().includes(q)
        );
    }, [creators, query]);

    return (
        <main className="hj-root min-h-screen w-full bg-white dark:bg-[#0b0e14] pt-24 sm:pt-28 pb-24 text-[#0f141c] dark:text-[#eef0f4] font-sans antialiased">
            <style>{LANDING_CSS}</style>

            <section className="mx-auto max-w-[1340px] px-4 pt-2 pb-6 sm:px-8">
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <div>
                        <span className="inline-flex h-[34px] items-center rounded-full bg-[#f2f3f5] dark:bg-[#171c26] px-4 text-[10px] font-semibold uppercase tracking-[0.08em]">
                            Verified Expedition Hosts
                        </span>
                        <h1 className="mt-4 text-[38px] sm:text-[54px] font-medium leading-[1.03] tracking-[-0.045em]">
                            Meet our{" "}
                            <span className="font-serif italic font-semibold tracking-[-0.025em] text-[#1b2236] dark:text-[#dfe5f3]">
                                creators.
                            </span>
                        </h1>
                    </div>

                    <input
                        type="search"
                        placeholder="Search creator or handle..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="h-[44px] w-full sm:w-72 rounded-full bg-[#f3f4f6] dark:bg-[#141922] px-5 text-[13px] placeholder:text-[#8b919b] ring-1 ring-[#e7e8eb] dark:ring-[#222836] focus:outline-none focus:ring-2 focus:ring-[#2f6bff]"
                    />
                </div>
            </section>

            <section className="mx-auto max-w-[1340px] px-4 sm:px-8">
                {loading ? (
                    <div className="flex justify-center items-center pt-28">
                        {/* Loading verified creators... */}
                        <RipplePulseLoader />
                    </div>
                ) : error ? (
                    <div className="rounded-[30px] bg-red-500/10 p-8 text-center text-[14px] font-medium text-red-600 dark:text-red-400">
                        {error}
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="rounded-[30px] bg-[#f3f4f6] dark:bg-[#141922] p-14 text-center">
                        <h2 className="text-[20px] font-semibold tracking-[-0.02em]">
                            No creators found
                        </h2>
                        <p className="mt-1.5 text-[13.5px] text-[#8b919b]">
                            Try a different name or handle.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {filtered.map((creator) => {
                            const initials = creator.name
                                .split(" ")
                                .map((p) => p[0])
                                .join("")
                                .slice(0, 2)
                                .toUpperCase();

                            return (
                                <div
                                    key={creator.id}
                                    className="flex flex-col justify-between rounded-[26px] bg-[#f3f4f6] dark:bg-[#141922] p-6"
                                >
                                    <div>
                                        <div className="flex items-center gap-3.5">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] text-[14px] font-semibold text-white dark:text-[#0b0e14]">
                                                {initials}
                                            </div>
                                            <div className="min-w-0">
                                                <h2 className="truncate text-[17px] font-semibold tracking-[-0.02em]">
                                                    {creator.name}
                                                </h2>
                                                <p className="truncate text-[12.5px] text-[#8b919b]">
                                                    @{creator.handle}
                                                </p>
                                            </div>
                                        </div>

                                        <p className="mt-4 line-clamp-3 text-[13.5px] leading-[1.55] text-[#4b5563] dark:text-[#9ca3af]">
                                            {creator.bio}
                                        </p>
                                    </div>

                                    <div className="mt-6 flex items-center justify-between border-t border-[#e5e7eb] dark:border-[#222836] pt-4">
                                        <div className="flex items-center gap-4 text-[12px] font-medium text-[#6b7280] dark:text-[#9ca3af]">
                                            <span>{formatFollowers(creator.followers)} followers</span>
                                            <span>
                                                {creator.tripsCount}{" "}
                                                {creator.tripsCount === 1 ? "trip" : "trips"}
                                            </span>
                                        </div>

                                        <Link
                                            href={`/trips?q=${encodeURIComponent(creator.handle)}`}
                                            className="inline-flex h-9 items-center rounded-full bg-[#0f141c] dark:bg-[#eef0f4] px-4 text-[12px] font-medium !text-white dark:!text-[#0b0e14] hover:bg-[#2f6bff] hover:!text-white dark:hover:bg-[#2f6bff] dark:hover:!text-white transition-colors"
                                        >
                                            View Trips
                                        </Link>

                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        </main>
    );
}
