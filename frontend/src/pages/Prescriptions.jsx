import { useState } from 'react';
import { Download, Pill, Printer } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { petsApi, rxApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { EmptyState, ErrorState, Field, Modal, PageHeader, PageLoader, StatusBadge, Tabs } from '../components/ui';
import { fmtDate } from '../utils/format';
import { printPrescription } from '../utils/print';

export default function Prescriptions() {
  const { user } = useAuth();
  const [f, setF] = useState({ pet: '', status: 'active', from: '', to: '' });
  const pets = useFetch(() => petsApi.list(), []);
  const { data, loading, error, reload } = useFetch(() => rxApi.list(Object.fromEntries(Object.entries(f).filter(([, v]) => v))), [f]);
  const [open, setOpen] = useState(null);
  const set = (p) => setF((x) => ({ ...x, ...p }));

  return (
    <>
      <PageHeader title="Prescriptions" subtitle="Medicines prescribed by your veterinarians (read-only)." />
      <div className="card mb-5 space-y-4 p-4 sm:p-5">
        <Tabs value={f.status} onChange={(status) => set({ status })} tabs={[{ value: 'active', label: 'Active' }, { value: 'completed', label: 'Completed' }, { value: '', label: 'All history' }]} />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Pet"><select className="input" value={f.pet} onChange={(e) => set({ pet: e.target.value })}><option value="">All pets</option>{pets.data?.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}</select></Field>
          <Field label="From"><input type="date" className="input" value={f.from} onChange={(e) => set({ from: e.target.value })} /></Field>
          <Field label="To"><input type="date" className="input" value={f.to} onChange={(e) => set({ to: e.target.value })} /></Field>
        </div>
      </div>

      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : data.length === 0 ? (
        <div className="card"><EmptyState icon={Pill} title="No prescriptions found" text="Prescriptions added by your veterinarian will appear here." /></div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>
                {['Medicine', 'Pet', 'Dosage', 'Frequency', 'Duration', 'Veterinarian', 'Date', 'Status', ''].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">{data.map((r) => (
                <tr key={r._id} className="cursor-pointer transition hover:bg-brand-50/40" onClick={() => setOpen(r)}>
                  <td className="px-4 py-3.5 font-semibold">{r.medicineName}</td><td className="px-4 py-3.5">{r.pet?.name}</td><td className="px-4 py-3.5">{r.dosage}</td>
                  <td className="px-4 py-3.5">{r.frequency}</td><td className="px-4 py-3.5">{r.duration}</td><td className="px-4 py-3.5">{r.veterinarian?.name}</td>
                  <td className="whitespace-nowrap px-4 py-3.5">{fmtDate(r.prescribedDate)}</td>
                  <td className="px-4 py-3.5"><StatusBadge status={r.isActive ? 'active' : 'expired'} label={r.isActive ? 'Active' : 'Completed'} /></td>
                  <td className="px-4 py-3.5"><button className="btn-ghost !px-2 !py-1.5" title="Download / print PDF" onClick={(e) => { e.stopPropagation(); printPrescription(r, user.fullName); }}><Download className="h-4 w-4" /></button></td>
                </tr>))}</tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.medicineName || ''}>
        {open && (<div className="space-y-4 text-sm">
          <dl className="space-y-2.5">{[['Pet', open.pet?.name], ['Dosage', open.dosage], ['Frequency', open.frequency], ['Duration', open.duration], ['Prescribed on', fmtDate(open.prescribedDate)],
            ['Expiry date', open.expiryDate && fmtDate(open.expiryDate)], ['Veterinarian', `${open.veterinarian?.name} (${open.veterinarian?.department})`]].filter(([, v]) => v)
            .map(([k, v]) => <div key={k} className="flex gap-4"><dt className="w-32 shrink-0 text-slate-400">{k}</dt><dd className="font-medium">{v}</dd></div>)}</dl>
          {open.instructions && <div className="rounded-xl bg-brand-50 p-3"><b>Instructions</b><p className="mt-1 text-slate-600">{open.instructions}</p></div>}
          <div className="flex justify-end"><button className="btn-primary" onClick={() => printPrescription(open, user.fullName)}><Printer className="h-4 w-4" />Download / print PDF</button></div>
        </div>)}
      </Modal>
    </>
  );
}
