import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarDays, CalendarPlus, CalendarX2, MapPin, Video } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { apptApi } from '../services/api';
import { ConfirmDialog, EmptyState, ErrorState, Field, Modal, PageHeader, PageLoader, Spinner, StatusBadge, Tabs } from '../components/ui';
import PetAvatar from '../components/PetAvatar';
import SlotPicker from '../components/SlotPicker';
import { errMsg, fmtDate, fmtDay, fmtTime, todayStr } from '../utils/format';

const TABS = {
  upcoming: { label: 'Upcoming', params: { status: 'pending,confirmed' } },
  completed: { label: 'Completed', params: { status: 'completed', sort: 'desc' } },
  cancelled: { label: 'Cancelled', params: { status: 'cancelled', sort: 'desc' } },
};

export default function Appointments() {
  const [tab, setTab] = useState('upcoming');
  const { data, loading, error, reload } = useFetch(() => apptApi.list(TABS[tab].params), [tab]);
  const [details, setDetails] = useState(null);
  const [resched, setResched] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [date, setDate] = useState('');
  const [slot, setSlot] = useState('');
  const [busy, setBusy] = useState(false);

  const openResched = (a) => { setResched(a); setDate(a.date); setSlot(''); };

  const doResched = async () => {
    setBusy(true);
    try { await apptApi.update(resched._id, { date, timeSlot: slot }); toast.success('Appointment rescheduled'); setResched(null); reload(); }
    catch (e) { toast.error(errMsg(e)); setSlot(''); } finally { setBusy(false); }
  };
  const doCancel = async () => {
    setBusy(true);
    try { await apptApi.cancel(cancelling._id); toast.success('Appointment cancelled'); setCancelling(null); reload(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Appointments" subtitle="View, reschedule or cancel your veterinary visits.">
        <Link to="/appointments/book" className="btn-primary"><CalendarPlus className="h-4 w-4" />Book appointment</Link>
      </PageHeader>
      <div className="mb-5 max-w-md"><Tabs value={tab} onChange={setTab} tabs={Object.entries(TABS).map(([value, t]) => ({ value, label: t.label }))} /></div>

      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : data.length === 0 ? (
        <div className="card"><EmptyState icon={tab === 'cancelled' ? CalendarX2 : CalendarDays} title={`No ${tab} appointments`}
          action={tab === 'upcoming' && <Link to="/appointments/book" className="btn-primary">Book appointment</Link>} /></div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {data.map((a) => (
            <div key={a._id} className="card fade-up p-5 transition hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3"><PetAvatar pet={a.pet} size="h-12 w-12" />
                  <div><p className="font-semibold">{a.pet?.name}</p><p className="text-sm text-slate-500">{a.veterinarian?.name} · {a.department}</p></div></div>
                <StatusBadge status={a.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-brand-600" />{fmtDay(a.date)}, {fmtTime(a.timeSlot)}</span>
                <span className="flex items-center gap-1.5">{a.type === 'online' ? <Video className="h-4 w-4 text-brand-600" /> : <MapPin className="h-4 w-4 text-brand-600" />}{a.type === 'online' ? 'Online' : 'In-person'}</span>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-slate-500">{a.reason}</p>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                <button className="btn-secondary !py-2" onClick={() => setDetails(a)}>Details</button>
                {['pending', 'confirmed'].includes(a.status) && (<>
                  <button className="btn-secondary !py-2" onClick={() => openResched(a)}>Reschedule</button>
                  <button className="btn-ghost !py-2 text-rose-600 hover:!bg-rose-50" onClick={() => setCancelling(a)}>Cancel</button></>)}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!details} onClose={() => setDetails(null)} title="Appointment details">
        {details && (<dl className="space-y-3 text-sm">
          {[['Pet', details.pet?.name], ['Veterinarian', `${details.veterinarian?.name} (${details.department})`], ['Date', fmtDate(details.date)], ['Time', fmtTime(details.timeSlot)],
            ['Type', details.type === 'online' ? 'Online consultation' : 'In-person'], ['Reason', details.reason], ['Notes', details.notes], ['Cancellation reason', details.cancelReason]]
            .filter(([, v]) => v).map(([k, v]) => <div key={k} className="flex gap-4"><dt className="w-36 shrink-0 text-slate-400">{k}</dt><dd className="font-medium">{v}</dd></div>)}
          <div className="flex gap-4"><dt className="w-36 shrink-0 text-slate-400">Status</dt><dd><StatusBadge status={details.status} /></dd></div>
        </dl>)}
      </Modal>

      <Modal open={!!resched} onClose={() => setResched(null)} title="Reschedule appointment">
        {resched && (<div className="space-y-4">
          <p className="text-sm text-slate-500">{resched.pet?.name} with {resched.veterinarian?.name}. Currently {fmtDay(resched.date)} at {fmtTime(resched.timeSlot)}.</p>
          <Field label="New date"><input type="date" min={todayStr()} className="input" value={date} onChange={(e) => { setDate(e.target.value); setSlot(''); }} /></Field>
          <div><label className="label">Available slots</label><SlotPicker vetId={resched.veterinarian?._id} date={date} value={slot} onChange={setSlot} excludeId={resched._id} /></div>
          <div className="flex justify-end gap-3 pt-2"><button className="btn-secondary" onClick={() => setResched(null)}>Close</button>
            <button className="btn-primary" disabled={!slot || busy} onClick={doResched}>{busy && <Spinner className="h-4 w-4 !text-white" />}Confirm new time</button></div>
        </div>)}
      </Modal>

      <ConfirmDialog open={!!cancelling} danger loading={busy} title="Cancel appointment?" confirmText="Yes, cancel"
        message={cancelling && `Cancel ${cancelling.pet?.name}'s appointment on ${fmtDay(cancelling.date)} at ${fmtTime(cancelling.timeSlot)}? The time slot will be released.`}
        onConfirm={doCancel} onClose={() => setCancelling(null)} />
    </>
  );
}
