import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Pencil, PawPrint, Plus, Trash2, Weight } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { petsApi } from '../services/api';
import { ConfirmDialog, EmptyState, ErrorState, Modal, PageHeader, PageLoader } from '../components/ui';
import PetForm from '../components/PetForm';
import PetAvatar from '../components/PetAvatar';
import { errMsg, petAge } from '../utils/format';

export default function Pets() {
  const [params, setParams] = useSearchParams();
  const { data: pets, loading, error, reload } = useFetch(() => petsApi.list(), []);
  const [editing, setEditing] = useState(null); // pet object | 'new'
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const formOpen = editing !== null || params.get('add') === '1';

  const closeForm = () => { setEditing(null); if (params.get('add')) setParams({}); };

  const save = async (fd) => {
    setBusy(true);
    try {
      if (editing && editing !== 'new') { await petsApi.update(editing._id, fd); toast.success('Pet updated'); }
      else { await petsApi.create(fd); toast.success('Pet added 🐾'); }
      closeForm(); reload();
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  const remove = async () => {
    setBusy(true);
    try { await petsApi.remove(deleting._id); toast.success(`${deleting.name} was deleted`); setDeleting(null); reload(); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="My Pets" subtitle="Register and manage all your pets.">
        <button className="btn-primary" onClick={() => setEditing('new')}><Plus className="h-4 w-4" />Add pet</button>
      </PageHeader>

      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : pets.length === 0 ? (
        <div className="card"><EmptyState icon={PawPrint} title="No pets registered" text="Add your first pet to book appointments and track their medical history."
          action={<button className="btn-primary" onClick={() => setEditing('new')}><Plus className="h-4 w-4" />Add your first pet</button>} /></div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {pets.map((p) => (
            <div key={p._id} className="card fade-up group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
              <Link to={`/pets/${p._id}`} className="block">
                <div className="relative h-40 bg-gradient-to-br from-brand-100 to-leaf-100">
                  {p.photo?.url ? <img src={p.photo.url} alt={p.name} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center"><PetAvatar pet={p} size="h-20 w-20" text="text-5xl" rounded="rounded-full" /></div>}
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-brand-700 shadow-sm">{p.type}</span>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-semibold group-hover:text-brand-700">{p.name}</h3>
                  <p className="text-sm text-slate-500">{p.breed || 'Breed not set'} · {p.gender}</p>
                  <div className="mt-3 flex gap-4 text-xs text-slate-500">
                    <span>Age: <b className="text-slate-700">{petAge(p)}</b></span>
                    {p.weight != null && <span className="flex items-center gap-1"><Weight className="h-3 w-3" /><b className="text-slate-700">{p.weight} kg</b></span>}
                  </div>
                </div>
              </Link>
              <div className="flex gap-2 border-t border-slate-100 px-5 py-3">
                <Link to={`/pets/${p._id}`} className="btn-ghost flex-1 !py-2">View</Link>
                <button className="btn-ghost !py-2" onClick={() => setEditing(p)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                <button className="btn-ghost !py-2 text-rose-600 hover:!bg-rose-50" onClick={() => setDeleting(p)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={formOpen} onClose={closeForm} title={editing && editing !== 'new' ? `Edit ${editing.name}` : 'Add a new pet'} wide>
        <PetForm key={editing?._id || 'new'} pet={editing && editing !== 'new' ? editing : null} onSubmit={save} onCancel={closeForm} submitting={busy} />
      </Modal>
      <ConfirmDialog open={!!deleting} danger loading={busy} title="Delete pet?" confirmText="Delete"
        message={`This permanently deletes ${deleting?.name} along with all their appointments, prescriptions and medical records. This cannot be undone.`}
        onConfirm={remove} onClose={() => setDeleting(null)} />
    </>
  );
}
