import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchTripBySlug, SITE_URL } from '@/lib/api';
import { BookButton } from '@/components/trips/BookButton';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const trip = await fetchTripBySlug(slug);
  if (!trip) return { title: 'Trip Not Found' };

  return {
    title: `${trip.title} — ₹${trip.pricePerSlotInr.toLocaleString('en-IN')} | Creator Trips`,
    description: trip.description.slice(0, 160),
  };
}

export default async function TripPage({ params }: Props) {
  const { slug } = await params;
  const trip = await fetchTripBySlug(slug);
  if (!trip) notFound();

  const dates = `${new Date(trip.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} – ${new Date(trip.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  const tripUrl = `${SITE_URL}/trips/${trip.slug}`;

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 pb-28 md:pb-12">
      <div className="rounded-[24px] bg-white p-6 shadow-sm md:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-sky-50 px-3.5 py-1 text-sm font-medium text-sky-600">
            {trip.destination} • {dates}
          </span>
          <span className="rounded-full bg-sun-100 px-3.5 py-1 text-sm font-semibold text-ink">
            {trip.slotsLeft > 0 ? `${trip.slotsLeft} of ${trip.totalSlots} slots left` : 'Sold out'}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-light tracking-tight text-ink md:text-5xl">
          {trip.title}
        </h1>
        <p className="mt-2 text-sm text-slate">
          Hosted by <span className="font-medium text-ink">@{trip.creator.handle}</span>
        </p>

        <p className="mt-6 text-base leading-relaxed text-ink/90">{trip.description}</p>

        {trip.costs?.length > 0 && (
          <section className="mt-8 rounded-2xl bg-sky-50 p-5">
            <h2 className="text-lg font-semibold text-ink">Cost Breakdown (Per Person)</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {trip.costs.map((c: any) => (
                <li key={c.id} className="flex justify-between border-b border-sky-300/40 pb-2">
                  <span className="text-slate">{c.category}</span>
                  <span className="font-medium text-ink">₹{c.amountInr.toLocaleString('en-IN')}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-8 hidden items-center justify-between border-t border-sky-100 pt-6 md:flex">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate">Price per slot</p>
            <p className="text-2xl font-semibold text-ink">
              ₹{trip.pricePerSlotInr.toLocaleString('en-IN')}
            </p>
          </div>
          <BookButton
            tripId={trip.id}
            tripTitle={trip.title}
            dates={dates}
            tripUrl={tripUrl}
            whatsappNumber={trip.creator.whatsappNumber}
            slotsLeft={trip.slotsLeft}
          />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between border-t border-sky-300/40 bg-white px-4 py-3 shadow-lg md:hidden">
        <div>
          <p className="text-xs text-slate">Per person</p>
          <p className="text-lg font-semibold text-ink">
            ₹{trip.pricePerSlotInr.toLocaleString('en-IN')}
          </p>
        </div>
        <BookButton
          tripId={trip.id}
          tripTitle={trip.title}
          dates={dates}
          tripUrl={tripUrl}
          whatsappNumber={trip.creator.whatsappNumber}
          slotsLeft={trip.slotsLeft}
        />
      </div>
    </main>
  );
}
