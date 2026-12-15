import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Activity, ExternalLink, FileHeart, FileText, FlaskConical, Printer, Scissors, Stethoscope, Syringe, Trash2, Upload } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { petsApi, recordApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ConfirmDialog, EmptyState, ErrorState, Field, Modal, PageHeader, PageLoader, Spinner } from '../components/ui';
import { errMsg, fmtDate, RECORD_TYPES, todayStr } from '../utils/format';
import { printRecord } from '../utils/print';

const ICONS = { consultation: Stethoscope, vaccination: Syringe, surgery: Scissors, 'lab-report': FlaskConical, document: FileText, other: Activity };
const COLORS = { consultation: 'bg-brand-100 text-brand-700', vaccination: 'bg-emerald-100 text-emerald-700', surgery: 'bg-rose-100 text-rose-700', 'lab-report': 'bg-violet-100 text-violet-700', document: 'bg-amber-100 text-amber-700', other: 'bg-slate-100 text-slate-600' };

export default function MedicalHistory() {
  const { user } = useAuth();
  const [qs] = useSearchParams();
  const [f, setF] = useState({ pet: qs.get('pet') || '', type: '', from: '', to: '' });
  const pets = useFetch(() => petsApi.list(), []);
  const { data, loading, error, reload } = useFetch(() => recordApi.list(Object.fromEntries(Object.entries(f).filter(([, v]) => v))), [f]);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ petId: '', title: '', date: todayStr(), remarks: '' });
  const [files, setFiles] = useState([]);
  const set = (p) => setF((x) => ({ ...x, ...p }));

  const openUpload = () => { setForm({ petId: f.pet || pets.data?.[0]?._id || '', title: '', date: todayStr(), remarks: '' }); setFiles([]); setUploading(true); };

  const upload = async (e) => {
    e.preventDefault();
    if (!form.petId || !form.title.trim() || !files.length) return toast.error('Choose a pet, enter a title and attach a file');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    files.forEach((file) => fd.append('files', file));
    setBusy(true);
    try { await recordApi.upload(fd); toast.success('Document uploaded'); setUploading(false); reload(); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const remove = async () => {
    setBusy(true);
    try { await recordApi.remove(deleting._id); toast.success('Document deleted'); setDeleting(null); reload(); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Medical History" subtitle="A complete timeline of your pets’ health records.">
        <button className="btn-primary" onClick={openUpload} disabled={!pets.data?.length}><Upload className="h-4 w-4" />Upload document</button>
      </PageHeader>

      <div className="card mb-6 grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4">
        <Field label="Pet"><select className="input" value={f.pet} onChange={(e) => set({ pet: e.target.value })}><option value="">All pets</option>{pets.data?.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}</select></Field>
        <Field label="Record type"><select className="input" value={f.type} onChange={(e) => set({ type: e.target.value })}><option value="">All types</option>{Object.entries(RECORD_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></Field>
        <Field label="From"><input type="date" className="input" value={f.from} onChange={(e) => set({ from: e.target.value })} /></Field>
        <Field label="To"><input type="date" className="input" value={f.to} onChange={(e) => set({ to: e.target.value })} /></Field>
      </div>

      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : data.length === 0 ? (
        <div className="card"><EmptyState icon={FileHeart} title="No records found" text="Consultations, vaccinations, surgeries and lab reports will appear here as a timeline." /></div>
      ) : (
        <ol className="relative ml-4 space-y-6 border-l-2 border-brand-100 pl-8">
          {data.map((r) => { const Icon = ICONS[r.type] || Activity; return (
            <li key={r._id} className="fade-up relative">
              <span className={`absolute -left-[3.15rem] flex h-9 w-9 items-center justify-center rounded-full ring-4 ring-slate-50 ${COLORS[r.type]}`}><Icon className="h-4 w-4" /></span>
              <div className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{r.title}</h3><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${COLORS[r.type]}`}>{RECORD_TYPES[r.type]}</span></div>
                    <p className="text-sm text-slate-500">{r.pet?.name} · {fmtDate(r.date)}{r.veterinarian && ` · ${r.veterinarian.name}`}</p></div>
                  <div className="flex gap-1">
                    <button className="btn-ghost !px-2.5 !py-1.5" title="Download report" onClick={() => printRecord(r, user.fullName)}><Printer className="h-4 w-4" /></button>
                    {r.uploadedByRole === 'owner' && r.type === 'document' && <button className="btn-ghost !px-2.5 !py-1.5 text-rose-600 hover:!bg-rose-50" title="Delete" onClick={() => setDeleting(r)}><Trash2 className="h-4 w-4" /></button>}
                  </div>
                </div>
                <dl className="mt-3 space-y-1.5 text-sm">
                  {[['Diagnosis', r.diagnosis], ['Treatment', r.treatment], ['Vaccine', r.vaccine?.name && `${r.vaccine.name}${r.vaccine.nextDueDate ? ` (next due ${fmtDate(r.vaccine.nextDueDate)})` : ''}`],
                    ['Follow-up', r.followUpDate && fmtDate(r.followUpDate)], [r.type === 'document' ? 'Notes' : 'Vet remarks', r.remarks]].filter(([, v]) => v)
                    .map(([k, v]) => <div key={k} className="flex gap-3"><dt className="w-24 shrink-0 text-slate-400">{k}</dt><dd>{v}</dd></div>)}</dl>
                {r.documents?.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{r.documents.map((d, i) => (
                  <a key={i} href={d.url} target="_blank" rel="noreferrer" download={d.name} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-brand-50 hover:text-brand-700"><ExternalLink className="h-3.5 w-3.5" />{d.name}</a>))}</div>}
              </div>
            </li>); })}
        </ol>
      )}

      <Modal open={uploading} onClose={() => setUploading(false)} title="Upload medical document">
        <form onSubmit={upload} className="space-y-4">
          <Field label="Pet *"><select className="input" value={form.petId} onChange={(e) => setForm({ ...form, petId: e.target.value })}>{pets.data?.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}</select></Field>
          <Field label="Title *"><input className="input" placeholder="e.g. Blood test report – Jan 2026" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Date"><input type="date" max={todayStr()} className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          <Field label="Notes"><textarea rows={2} className="input" value={form.remarks} onChange={(e) => setForm({ ...form, remarks: e.target.value })} /></Field>
          <Field label="Files * (PDF, JPG, PNG – up to 4MB total)"><input type="file" multiple accept="application/pdf,image/png,image/jpeg,image/webp" onChange={(e) => setFiles([...e.target.files].slice(0, 5))} className="input file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1 file:text-sm file:font-medium file:text-brand-700" /></Field>
          <div className="flex justify-end gap-3"><button type="button" className="btn-secondary" onClick={() => setUploading(false)}>Cancel</button><button className="btn-primary" disabled={busy}>{busy && <Spinner className="h-4 w-4 !text-white" />}Upload</button></div>
        </form>
      </Modal>
      <ConfirmDialog open={!!deleting} danger loading={busy} title="Delete document?" confirmText="Delete" message={`“${deleting?.title}” will be permanently removed.`} onConfirm={remove} onClose={() => setDeleting(null)} />
    </>
  );
}
