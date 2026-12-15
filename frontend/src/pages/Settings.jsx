import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TOKEN_KEY, userApi } from '../services/api';
import { Field, PageHeader, Spinner } from '../components/ui';
import { errMsg, fmtDate } from '../utils/format';

export default function Settings() {
  const { user, logout } = useAuth();
  const { register, handleSubmit, watch, reset, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async ({ currentPassword, newPassword }) => {
    try {
      const r = await userApi.password({ currentPassword, newPassword });
      localStorage.setItem(TOKEN_KEY, r.data.data.token); // keep this session alive with the new token
      toast.success('Password changed'); reset();
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Settings" subtitle="Security and account preferences." />
      <div className="card p-6">
        <h2 className="mb-4 flex items-center gap-2 font-semibold"><ShieldCheck className="h-5 w-5 text-brand-600" />Change password</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Field label="Current password" error={errors.currentPassword?.message}><input type="password" autoComplete="current-password" className="input" {...register('currentPassword', { required: 'Required' })} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="New password" error={errors.newPassword?.message} hint="8+ chars, a letter and a number">
              <input type="password" autoComplete="new-password" className="input" {...register('newPassword', { required: 'Required', minLength: { value: 8, message: 'At least 8 characters' }, validate: (v) => (/[A-Za-z]/.test(v) && /\d/.test(v)) || 'Include a letter and a number' })} /></Field>
            <Field label="Confirm new password" error={errors.confirm?.message}><input type="password" autoComplete="new-password" className="input" {...register('confirm', { validate: (v) => v === watch('newPassword') || 'Passwords do not match' })} /></Field>
          </div>
          <div className="flex justify-end"><button className="btn-primary" disabled={isSubmitting}>{isSubmitting && <Spinner className="h-4 w-4 !text-white" />}Update password</button></div>
        </form>
      </div>
      <div className="card p-6">
        <h2 className="mb-4 font-semibold">Account details</h2>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          {[['Name', user.fullName], ['Email', user.email], ['Mobile', user.mobile], ['Account type', user.role], ['Member since', fmtDate(user.createdAt)], ['Account ID', user._id]].map(([k, v]) => (
            <div key={k}><dt className="text-xs uppercase tracking-wide text-slate-400">{k}</dt><dd className="mt-0.5 break-all font-medium capitalize">{v}</dd></div>))}
        </dl>
        <button onClick={logout} className="btn-secondary mt-6 text-rose-600"><LogOut className="h-4 w-4" />Log out</button>
      </div>
    </div>
  );
}
