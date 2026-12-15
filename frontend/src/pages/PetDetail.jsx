import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, CalendarPlus, FileHeart, Pill, Stethoscope } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { apptApi, petsApi, recordApi, rxApi } from '../services/api';
import { EmptyState, ErrorState, PageLoader, StatusBadge, Tabs } from '../components/ui';
import PetAvatar from '../components/PetAvatar';
import { fmtDate, fmtDay, fmtTime, petAge, RECORD_TYPES } from '../utils/format';

export default function PetDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const { data: pet, loading, error, reload } = useFetch(() => petsApi.get(id), [id]);
  const { data: pets } = useFetch(() => petsApi.list(), []);
  const { data: appts } = useFetch(() => apptApi.list({ pet: id, sort: 'desc' }), [id]);
  const { data: rxs } = useFetch(() => rxApi.list({ pet: id }), [id]);
  const { data: recs } = useFetch(() => recordApi.list({ pet: id }), [id]);

  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const Info = ({ label, value }) => (<div><dt className="text-xs uppercase tracking-wide text-slate-400">{label}</dt><dd className="mt-0.5 font-medium">{value || '—'}</dd></div>);

  return (
    <div className="space-y-6">
      {pets?.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {pets.map((p) => (
            <button key={p._id} onClick={() => { setTab('overview'); navigate(`/pets/${p._id}`); }}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition ${p._id === id ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white hover:border-brand-300'}`}>
              <PetAvatar pet={p} size="h-6 w-6" text="text-sm" rounded="rounded-full" />{p.name}
            </button>
          ))}
        </div>
      )}

      <div className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
        <PetAvatar pet={pet} size="h-28 w-28" text="text-6xl" rounded="rounded-3xl" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2"><h1 className="text-2xl font-bold">{pet.name}</h1><span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">{pet.type}</span></div>
          <p className="mt-1 text-slate-500">{pet.breed || 'Breed not set'} · {pet.gender} · {petAge(pet)}{pet.weight != null && ` · ${pet.weight} kg`}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to={`/appointments/book?pet=${pet._id}`} className="btn-primary"><CalendarPlus className="h-4 w-4" />Book appointment</Link>
            <Link to="/pets" className="btn-secondary">All pets</Link>
          </div>
        </div>
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'overview', label: 'Overview' }, { value: 'appointments', label: `Appointments${appts ? ` (${appts.length})` : ''}` },
        { value: 'prescriptions', label: `Prescriptions${rxs ? ` (${rxs.length})` : ''}` }, { value: 'history', label: `Medical history${recs ? ` (${recs.length})` : ''}` },
      ]} />

      {tab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card p-6"><h2 className="mb-4 font-semibold">Details</h2>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <Info label="Date of birth" value={pet.dateOfBirth && fmtDate(pet.dateOfBirth)} /><Info label="Color" value={pet.color} />
              <Info label="Weight" value={pet.weight != null && `${pet.weight} kg`} /><Info label="Microchip" value={pet.microchipNumber} /></dl></div>
          <div className="card space-y-4 p-6"><h2 className="font-semibold">Health notes</h2>
            <div className="flex gap-3 rounded-xl bg-amber-50 p-3 text-sm"><AlertCircle className="h-5 w-5 shrink-0 text-amber-600" /><div><b>Allergies</b><br />{pet.allergies || 'None recorded'}</div></div>
            <div className="flex gap-3 rounded-xl bg-brand-50 p-3 text-sm"><Stethoscope className="h-5 w-5 shrink-0 text-brand-600" /><div><b>Existing conditions</b><br />{pet.medicalConditions || 'None recorded'}</div></div></div>
        </div>
      )}

      {tab === 'appointments' && (
        <div className="card divide-y divide-slate-100">
          {!appts?.length ? <EmptyState icon={CalendarPlus} title="No appointments" text={`${pet.name} has no appointments yet.`} /> : appts.map((a) => (
            <div key={a._id} className="flex flex-wrap items-center justify-between gap-2 p-4">
              <div><p className="font-medium">{fmtDay(a.date)} · {fmtTime(a.timeSlot)}</p><p className="text-sm text-slate-500">{a.veterinarian?.name} · {a.reason}</p></div><StatusBadge status={a.status} /></div>))}
        </div>
      )}

      {tab === 'prescriptions' && (
        <div className="card divide-y divide-slate-100">
          {!rxs?.length ? <EmptyState icon={Pill} title="No prescriptions" text={`No medicines have been prescribed for ${pet.name}.`} /> : rxs.map((r) => (
            <div key={r._id} className="flex flex-wrap items-center justify-between gap-2 p-4">
              <div><p className="font-medium">{r.medicineName} <span className="text-slate-400">· {r.dosage}</span></p><p className="text-sm text-slate-500">{r.frequency} · {r.duration} · {r.veterinarian?.name}</p></div>
              <StatusBadge status={r.isActive ? 'active' : 'expired'} label={r.isActive ? 'Active' : 'Completed'} /></div>))}
        </div>
      )}

      {tab === 'history' && (
        <div className="card divide-y divide-slate-100">
          {!recs?.length ? <EmptyState icon={FileHeart} title="No medical records" text={`No records have been added for ${pet.name}.`} /> : recs.map((r) => (
            <div key={r._id} className="p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-medium">{r.title}</p><span className="text-sm text-slate-500">{fmtDate(r.date)}</span></div>
              <p className="text-sm text-slate-500">{RECORD_TYPES[r.type]}{r.diagnosis ? ` · ${r.diagnosis}` : ''}</p></div>))}
          <div className="p-4 text-center"><Link to={`/history?pet=${pet._id}`} className="text-sm font-medium text-brand-600 hover:underline">Open full timeline →</Link></div>
        </div>
      )}
    </div>
  );
}
