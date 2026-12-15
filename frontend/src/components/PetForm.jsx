import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ImagePlus } from 'lucide-react';
import { Field, Spinner } from './ui';
import PetAvatar from './PetAvatar';

const TYPES = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'];

export default function PetForm({ pet, onSubmit, onCancel, submitting }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: pet?.name || '', type: pet?.type || 'Dog', breed: pet?.breed || '', gender: pet?.gender || 'Unknown',
      dateOfBirth: pet?.dateOfBirth ? pet.dateOfBirth.slice(0, 10) : '', ageYears: pet?.ageYears ?? '', weight: pet?.weight ?? '',
      color: pet?.color || '', allergies: pet?.allergies || '', medicalConditions: pet?.medicalConditions || '', microchipNumber: pet?.microchipNumber || '',
    },
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(pet?.photo?.url || '');
  const [removePhoto, setRemovePhoto] = useState(false);

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f); setRemovePhoto(false); setPreview(URL.createObjectURL(f));
  };

  const submit = (values) => {
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => fd.append(k, v ?? ''));
    if (file) fd.append('photo', file);
    if (removePhoto) fd.append('removePhoto', 'true');
    onSubmit(fd);
  };

  const today = new Date().toLocaleDateString('en-CA');
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-5">
      <div className="flex items-center gap-4">
        {preview ? <img src={preview} alt="" className="h-20 w-20 rounded-2xl object-cover" /> : <PetAvatar pet={{ type: 'Other' }} size="h-20 w-20" text="text-3xl" />}
        <div className="space-y-1.5">
          <label className="btn-secondary cursor-pointer"><ImagePlus className="h-4 w-4" />{preview ? 'Change photo' : 'Upload photo'}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={pickFile} />
          </label>
          {preview && <button type="button" className="block text-xs text-rose-600 hover:underline" onClick={() => { setPreview(''); setFile(null); setRemovePhoto(true); }}>Remove photo</button>}
          <p className="text-xs text-slate-400">JPG, PNG or WebP, max 4MB</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Pet name *" error={errors.name?.message}>
          <input className="input" placeholder="e.g. Bruno" {...register('name', { required: 'Pet name is required' })} />
        </Field>
        <Field label="Pet type *">
          <select className="input" {...register('type')}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        </Field>
        <Field label="Breed"><input className="input" placeholder="e.g. Labrador" {...register('breed')} /></Field>
        <Field label="Gender">
          <select className="input" {...register('gender')}><option>Male</option><option>Female</option><option>Unknown</option></select>
        </Field>
        <Field label="Date of birth"><input type="date" max={today} className="input" {...register('dateOfBirth')} /></Field>
        <Field label="Or age (years)" hint="Used if date of birth is unknown" error={errors.ageYears?.message}>
          <input type="number" step="0.1" min="0" className="input" {...register('ageYears', { min: { value: 0, message: 'Must be positive' } })} />
        </Field>
        <Field label="Weight (kg)" error={errors.weight?.message}>
          <input type="number" step="0.01" min="0" className="input" {...register('weight', { min: { value: 0, message: 'Must be positive' } })} />
        </Field>
        <Field label="Color"><input className="input" placeholder="e.g. Golden" {...register('color')} /></Field>
      </div>
      <Field label="Allergies"><input className="input" placeholder="e.g. Chicken, pollen" {...register('allergies')} /></Field>
      <Field label="Existing medical conditions"><textarea rows={2} className="input" {...register('medicalConditions')} /></Field>
      <Field label="Microchip number (optional)"><input className="input" {...register('microchipNumber')} /></Field>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" className="btn-secondary" onClick={onCancel} disabled={submitting}>Cancel</button>
        <button className="btn-primary" disabled={submitting}>{submitting && <Spinner className="h-4 w-4 !text-white" />}{pet ? 'Save changes' : 'Add pet'}</button>
      </div>
    </form>
  );
}
