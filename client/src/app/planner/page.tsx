'use client';

import { useState } from 'react';
import { API_URL } from '@/lib/api';

export default function PlannerPage() {
  const [destination, setDestination] = useState('Spiti Valley');
  const [days, setDays] = useState(5);
  const [budgetInr, setBudgetInr] = useState(25000);
  const [groupType, setGroupType] = useState<'solo' | 'friends' | 'family'>('solo');
  const [pace, setPace] = useState<'relaxed' | 'balanced' | 'packed'>('balanced');
  const [status, setStatus] = useState<string>('');
  const [itineraries, setItineraries] = useState<any[]>([]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setStatus('Queuing AI planner...');
    setItineraries([]);

    const res = await fetch(`${API_URL}/planner/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-dev-user-id': 'demo-traveller-id',
      },
      body: JSON.stringify({ destination, days, budgetInr, groupType, pace, interests: ['nature'] }),
    });

    const data = await res.json();
    if (!res.ok) {
      setStatus(`Error: ${data.error || 'Failed to queue'}`);
      return;
    }

    setStatus('Generating 3 itineraries...');
    const poll = setInterval(async () => {
      const pollRes = await fetch(`${API_URL}/planner/requests/${data.requestId}`, {
        headers: { 'x-dev-user-id': 'demo-traveller-id' },
      });
      const pollData = await pollRes.json();
      if (pollData.status === 'DONE') {
        clearInterval(poll);
        setStatus('');
        setItineraries(pollData.itineraries || []);
      } else if (pollData.status === 'FAILED') {
        clearInterval(poll);
        setStatus(`Failed: ${pollData.error}`);
      }
    }, 2000);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <div className="rounded-[24px] bg-white p-6 shadow-sm md:p-10">
        <h1 className="text-3xl font-light text-ink">AI Trip Planner</h1>
        <p className="mt-1 text-sm text-slate">
          Get three distinct itineraries (Budget, Balanced, Comfort) you can compare and save.
        </p>

        <form onSubmit={handleGenerate} className="mt-6 grid gap-4 sm:grid-cols-3">
          <input
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Destination (e.g. Spiti)"
            className="rounded-xl border border-sky-300 px-4 py-2.5 text-sm"
            required
          />
          <input
            type="number"
            min={1}
            max={21}
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="rounded-xl border border-sky-300 px-4 py-2.5 text-sm"
            required
          />
          <input
            type="number"
            min={1000}
            value={budgetInr}
            onChange={(e) => setBudgetInr(Number(e.target.value))}
            className="rounded-xl border border-sky-300 px-4 py-2.5 text-sm"
            required
          />
          <select
            value={groupType}
            onChange={(e) => setGroupType(e.target.value as any)}
            className="rounded-xl border border-sky-300 px-4 py-2.5 text-sm"
          >
            <option value="solo">Solo</option>
            <option value="friends">Friends</option>
            <option value="family">Family</option>
          </select>
          <select
            value={pace}
            onChange={(e) => setPace(e.target.value as any)}
            className="rounded-xl border border-sky-300 px-4 py-2.5 text-sm"
          >
            <option value="relaxed">Relaxed</option>
            <option value="balanced">Balanced</option>
            <option value="packed">Packed</option>
          </select>
          <button
            type="submit"
            className="min-h-[44px] rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-white"
          >
            Generate 3 Plans
          </button>
        </form>

        {status && <p className="mt-6 text-sm font-medium text-sky-600">{status}</p>}

        {itineraries.length > 0 && (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {itineraries.map((plan) => (
              <div key={plan.id} className="rounded-2xl border border-sky-300/60 bg-sky-50 p-5">
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase text-sky-600">
                  {plan.style}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-ink">{plan.title}</h3>
                <p className="mt-1 text-xs text-slate">{plan.summary}</p>
                <p className="mt-3 text-sm font-semibold text-ink">
                  Est. ₹{plan.totalCostMinInr.toLocaleString('en-IN')} – ₹
                  {plan.totalCostMaxInr.toLocaleString('en-IN')}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
