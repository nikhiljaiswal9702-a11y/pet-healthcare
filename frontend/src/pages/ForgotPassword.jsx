import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MailCheck } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { Field, Spinner } from '../components/ui';
import { authApi } from '../services/api';
import { errMsg } from '../utils/format';

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const [result, setResult] = useState(null);

  const onSubmit = async ({ email }) => {
    try { setResult((await authApi.forgot(email)).data); } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <AuthLayout title="Forgot password?" subtitle="Enter your email and we'll send you a reset link."
      footer={<Link to="/login" className="font-semibold text-brand-600 hover:underline">← Back to login</Link>}>
      {result ? (
        <div className="card space-y-3 p-6 text-center">
          <MailCheck className="mx-auto h-10 w-10 text-brand-600" />
          <p className="text-sm text-slate-600">{result.message}</p>
          {result.devResetUrl && (
            <p className="break-all rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
              Dev mode (no email configured): <a className="font-semibold underline" href={result.devResetUrl}>open reset link</a>
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Field label="Email" error={errors.email?.message}>
            <input type="email" className="input" placeholder="you@example.com" {...register('email', { required: 'Email is required' })} /></Field>
          <button className="btn-primary w-full py-3" disabled={isSubmitting}>{isSubmitting && <Spinner className="h-4 w-4 !text-white" />}Send reset link</button>
        </form>
      )}
    </AuthLayout>
  );
}
