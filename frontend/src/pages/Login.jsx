import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { Field, Spinner } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../utils/format';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [show, setShow] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (v) => {
    try {
      await login(v);
      toast.success('Welcome back!');
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to manage your pets' health."
      footer={<>New to PawCare? <Link to="/register" className="font-semibold text-brand-600 hover:underline">Create an account</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Field label="Email" error={errors.email?.message}>
          <div className="relative"><Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input type="email" autoComplete="email" className="input pl-10" placeholder="you@example.com" {...register('email', { required: 'Email is required' })} /></div>
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <div className="relative"><Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input type={show ? 'text' : 'password'} autoComplete="current-password" className="input pl-10 pr-10" placeholder="••••••••" {...register('password', { required: 'Password is required' })} />
            <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
        </Field>
        <div className="text-right"><Link to="/forgot-password" className="text-sm font-medium text-brand-600 hover:underline">Forgot password?</Link></div>
        <button className="btn-primary w-full py-3" disabled={isSubmitting}>{isSubmitting && <Spinner className="h-4 w-4 !text-white" />}Log in</button>
      </form>
    </AuthLayout>
  );
}
