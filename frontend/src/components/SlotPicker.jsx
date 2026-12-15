import { useEffect, useState } from 'react';
import { vetApi } from '../services/api';
import { fmtTime } from '../utils/format';
import { Spinner } from './ui';

// Loads availability from the backend for (vet, date) and lets the user choose a free slot.
export default function SlotPicker({ vetId, date, value, onChange, excludeId }) {
  const [slots, setSlots] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!vetId || !date) { setSlots(null); return undefined; }
    let live = true;
    setSlots(null); setError('');
    vetApi.slots(vetId, date, excludeId)
      .then((r) => live && setSlots(r.data.data))
      .catch((e) => live && setError(e.response?.data?.message || 'Could not load time slots'));
    return () => { live = false; };
  }, [vetId, date, excludeId]);

  if (!vetId || !date) return <p className="text-sm text-slate-400">Select a veterinarian and date to see available slots.</p>;
  if (error) return <p className="text-sm text-rose-600">{error}</p>;
  if (!slots) return <Spinner className="h-5 w-5" />;
  if (!slots.length) return <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">No slots on this date – the veterinarian is unavailable. Try another day.</p>;
  if (!slots.some((s) => s.available)) return <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">All slots are booked for this date. Please choose another day.</p>;

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {slots.map((s) => (
        <button type="button" key={s.time} disabled={!s.available} onClick={() => onChange(s.time)}
          className={`rounded-xl border px-2 py-2 text-sm font-medium transition ${
            value === s.time ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
              : s.available ? 'border-slate-200 bg-white hover:border-brand-400 hover:bg-brand-50'
              : 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300 line-through'}`}>
          {fmtTime(s.time)}
        </button>
      ))}
    </div>
  );
}
