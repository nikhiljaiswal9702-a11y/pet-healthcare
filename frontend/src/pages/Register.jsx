import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from '../layouts/AuthLayout';
import { Field, Spinner } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../utils/format';

export default function Register() {
  const { register: signup } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async ({ confirm, ...v }) => {
    try {
      await signup(v);
      toast.success('Account created! Let’s add your first pet.');
      navigate('/dashboard', { replace: true });
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Start managing your pets' healthcare today."
      footer={<>Already registered? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Log in</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field label="Full name" error={errors.fullName?.message}>
          <input className="input" autoComplete="name" {...register('fullName', { required: 'Full name is required', minLength: { value: 2, message: 'Too short' } })} /></Field>
        <Field label="Email" error={errors.email?.message}>
          <input type="email" className="input" autoComplete="email" {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' } })} /></Field>
        <Field label="Mobile number" error={errors.mobile?.message}>
          <input type="tel" className="input" autoComplete="tel" {...register('mobile', { required: 'Mobile number is required', pattern: { value: /^\+?[0-9\s-]{7,15}$/, message: 'Enter a valid mobile number' } })} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" error={errors.password?.message} hint="8+ chars, a letter and a number">
            <input type="password" className="input" autoComplete="new-password" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'At least 8 characters' }, validate: (v) => (/[A-Za-z]/.test(v) && /\d/.test(v)) || 'Include a letter and a number' })} /></Field>
          <Field label="Confirm password" error={errors.confirm?.message}>
            <input type="password" className="input" autoComplete="new-password" {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} /></Field>
        </div>
        <button className="btn-primary w-full py-3" disabled={isSubmitting}>{isSubmitting && <Spinner className="h-4 w-4 !text-white" />}Create account</button>
      </form>
    </AuthLayout>
  );
}
