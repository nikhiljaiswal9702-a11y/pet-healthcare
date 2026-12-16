import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Check, MapPin, PawPrint, Video } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { apptApi, petsApi, vetApi } from '../services/api';
import { EmptyState, ErrorState, Field, PageHeader, PageLoader, Spinner } from '../components/ui';
import PetAvatar from '../components/PetAvatar';
import SlotPicker from '../components/SlotPicker';
import { errMsg, fmtDay, fmtTime, todayStr } from '../utils/format';

const Step = ({ n, title, children }) => (
  <section className="card p-6"><h2 className="mb-4 flex items-center gap-3 font-semibold"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-sm text-white">{n}</span>{title}</h2>{children}</section>
);

export default function BookAppointment() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const pets = useFetch(() => petsApi.list(), []);
  const vets = useFetch(() => vetApi.list(), []);
  const [form, setForm] = useState({ petId: params.get('pet') || '', department: '', veterinarianId: '', date: '', timeSlot: '', type: 'in-person', reason: '', notes: '' });
  const [busy, setBusy] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const departments = [
  "General Veterinary",
  "Cardiology",
  "Ophthalmology",
  "Dermatology",
  "Dentistry",
  "Orthopedics",
  "Neurology",
  "Oncology",
  "Gastroenterology",
  "Dermatology",
  "Surgery",
  "Emergency & Critical Care",
  "Internal Medicine",
  "Radiology",
  "Physiotherapy"
];
  const filteredVets = form.department
  ? (vets.data || []).filter(
      (v) =>
        v.department?.trim().toLowerCase() ===
        form.department.trim().toLowerCase()
    )
  : [];
  const vet = (vets.data || []).find((v) => v._id === form.veterinarianId);

  if (pets.loading || vets.loading) return <PageLoader />;
  if (pets.error || vets.error) return <ErrorState message={pets.error || vets.error} onRetry={() => { pets.reload(); vets.reload(); }} />;
  if (!pets.data.length) return <div className="card"><EmptyState icon={PawPrint} title="Add a pet first" text="You need at least one registered pet to book an appointment." action={<Link to="/pets?add=1" className="btn-primary">Add pet</Link>} /></div>;

  const valid = form.petId && form.veterinarianId && form.date && form.timeSlot && form.reason.trim().length >= 3;

  const submit = async () => {
    setBusy(true);
    try {
      await apptApi.create(form);
      toast.success('Appointment booked!');
      navigate('/appointments');
    } catch (e) {
      toast.error(errMsg(e));
      if (e.response?.status === 409) set({ timeSlot: '' }); // slot taken → choose again
    } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader title="Book an appointment" subtitle="Choose a pet, a veterinarian and a time that suits you." />

      <Step n={1} title="Select pet">
        <div className="grid gap-3 sm:grid-cols-2">{pets.data.map((p) => (
          <button key={p._id} type="button" onClick={() => set({ petId: p._id })}
            className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition ${form.petId === p._id ? 'border-brand-600 bg-brand-50' : 'border-slate-100 hover:border-brand-200'}`}>
            <PetAvatar pet={p} size="h-12 w-12" /><div className="flex-1"><p className="font-semibold">{p.name}</p><p className="text-xs text-slate-500">{p.breed || p.type}</p></div>
            {form.petId === p._id && <Check className="h-5 w-5 text-brand-600" />}</button>))}</div>
      </Step>

      

<Step n={2} title="Department & veterinarian">
  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

    <Field label="Department / consultation type">
      <select
        className="input !h-[58px] !min-h-0 !w-full box-border rounded-2xl px-5 text-base"
        value={form.department}
        onChange={(e) =>
          set({
            department: e.target.value,
            veterinarianId: '',
            timeSlot: ''
          })
        }
      >
        <option value="">Select department</option>
        {departments.map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
    </Field>

    <Field label="Veterinarian *">
      <select
        className="input !h-[58px] !min-h-0 !w-full box-border rounded-2xl px-5 text-base"
        value={form.veterinarianId}
        disabled={!form.department}
        onChange={(e) =>
          set({
            veterinarianId: e.target.value,
            timeSlot: '',
            type: 'in-person'
          })
        }
        required
      >
        <option value="">
          {!form.department
            ? 'First select a department'
            : filteredVets.length === 0
            ? 'No doctors available in this department'
            : 'Select veterinarian'}
        </option>

        {filteredVets.map((v) => (
          <option key={v._id} value={v._id}>
            {v.name}
          </option>
        ))}
      </select>
    </Field>

  </div>

  {vet && (
    <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
      {vet.specialization} · {vet.experienceYears} years experience · Fee ₹{vet.consultationFee}
    </div>
  )}
</Step>



      <Step n={3} title="Date & time">
        <Field label="Appointment date *"><input type="date" className="input sm:max-w-xs" min={todayStr()} value={form.date} onChange={(e) => set({ date: e.target.value, timeSlot: '' })} /></Field>
        <div className="mt-4"><label className="label">Available time slots</label><SlotPicker vetId={form.veterinarianId} date={form.date} value={form.timeSlot} onChange={(t) => set({ timeSlot: t })} /></div>
        <div className="mt-5"><label className="label">Appointment type</label>
          <div className="flex gap-3">{[['in-person', MapPin, 'In-person'], ['online', Video, 'Online consultation']].map(([v, Icon, label]) => {
            const off = vet && !vet.consultationTypes.includes(v);
            return (<button key={v} type="button" disabled={off} onClick={() => set({ type: v })}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-medium transition disabled:opacity-40 ${form.type === v ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-100 hover:border-brand-200'}`}><Icon className="h-4 w-4" />{label}</button>);
          })}</div></div>
      </Step>

      <Step n={4} title="Reason for visit">
        <div className="space-y-4">
          <Field label="Symptoms / reason *"><textarea rows={3} className="input" placeholder="Describe what’s going on…" value={form.reason} onChange={(e) => set({ reason: e.target.value })} maxLength={1000} /></Field>
          <Field label="Additional notes"><textarea rows={2} className="input" value={form.notes} onChange={(e) => set({ notes: e.target.value })} maxLength={1000} /></Field>
        </div>
      </Step>

      {valid && (
        <div className="card flex flex-wrap items-center justify-between gap-4 border-brand-200 bg-brand-50/50 p-5">
          <p className="text-sm text-slate-600"><b>{pets.data.find((p) => p._id === form.petId)?.name}</b> with <b>{vet?.name}</b><br />{fmtDay(form.date)} at {fmtTime(form.timeSlot)} · {form.type === 'online' ? 'Online' : 'In-person'}</p>
          <button className="btn-primary px-6" disabled={busy} onClick={submit}>{busy && <Spinner className="h-4 w-4 !text-white" />}Confirm booking</button>
        </div>
      )}
      {!valid && <button className="btn-primary w-full py-3" disabled>Confirm booking</button>}
    </div>
  );
}
