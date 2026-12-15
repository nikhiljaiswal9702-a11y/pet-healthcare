import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { userApi } from '../services/api';
import { Field, PageHeader, Spinner } from '../components/ui';
import { errMsg, fmtDate, initials } from '../utils/format';

export default function Profile() {
  const { user, setUser } = useAuth();
  const a = user.address || {};
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { fullName: user.fullName, email: user.email, mobile: user.mobile, line1: a.line1 || '', line2: a.line2 || '', city: a.city || '', state: a.state || '', postalCode: a.postalCode || '', country: a.country || '' },
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(user.avatar?.url || '');

  const onSubmit = async ({ fullName, email, mobile, ...addr }) => {
    const fd = new FormData();
    fd.append('fullName', fullName); fd.append('email', email); fd.append('mobile', mobile);
    fd.append('address', JSON.stringify(addr));
    if (file) fd.append('avatar', file);
    try { const r = await userApi.update(fd); setUser(r.data.data); setFile(null); toast.success('Profile updated'); }
    catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="My Profile" subtitle="Manage your personal details and address." />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card flex items-center gap-5 p-6">
          <div className="relative">
            {preview ? <img src={preview} alt="" className="h-24 w-24 rounded-full object-cover" /> : <span className="flex h-24 w-24 items-center justify-center rounded-full bg-brand-100 text-2xl font-bold text-brand-700">{initials(user.fullName)}</span>}
            <label className="absolute -bottom-1 -right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-brand-600 text-white shadow transition hover:bg-brand-700"><Camera className="h-4 w-4" />
              <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile(f); setPreview(URL.createObjectURL(f)); } }} /></label>
          </div>
          <div><p className="text-lg font-semibold">{user.fullName}</p><p className="text-sm text-slate-500">{user.email}</p><p className="mt-1 text-xs text-slate-400">Member since {fmtDate(user.createdAt)} · <span className="capitalize">{user.role}</span> account</p></div>
        </div>

        <div className="card space-y-4 p-6"><h2 className="font-semibold">Personal information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" error={errors.fullName?.message}><input className="input" {...register('fullName', { required: 'Required', minLength: { value: 2, message: 'Too short' } })} /></Field>
            <Field label="Mobile number" error={errors.mobile?.message}><input className="input" {...register('mobile', { required: 'Required', pattern: { value: /^\+?[0-9\s-]{7,15}$/, message: 'Invalid number' } })} /></Field>
            <div className="sm:col-span-2"><Field label="Email" error={errors.email?.message}><input type="email" className="input" {...register('email', { required: 'Required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })} /></Field></div>
          </div></div>

        <div className="card space-y-4 p-6"><h2 className="font-semibold">Address</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Address line 1"><input className="input" {...register('line1')} /></Field></div>
            <div className="sm:col-span-2"><Field label="Address line 2"><input className="input" {...register('line2')} /></Field></div>
            <Field label="City"><input className="input" {...register('city')} /></Field><Field label="State"><input className="input" {...register('state')} /></Field>
            <Field label="Postal code"><input className="input" {...register('postalCode')} /></Field><Field label="Country"><input className="input" {...register('country')} /></Field>
          </div></div>

        <div className="flex justify-end"><button className="btn-primary px-6" disabled={isSubmitting}>{isSubmitting && <Spinner className="h-4 w-4 !text-white" />}Save changes</button></div>
      </form>
    </div>
  );
}
