import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthLayout from '../layouts/AuthLayout';
import { Field, Spinner } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../utils/format';

export default function ResetPassword() {
  const { token } = useParams();
  const { resetPassword } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async ({ password }) => {
    try {
      await resetPassword(token, password);
      toast.success('Password updated. You are now logged in.');
      navigate('/dashboard', { replace: true });
    } catch (e) { toast.error(errMsg(e)); }
  };

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong password for your account."
      footer={<Link to="/login" className="font-semibold text-brand-600 hover:underline">← Back to login</Link>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Field label="New password" error={errors.password?.message} hint="8+ chars, a letter and a number">
          <input type="password" className="input" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'At least 8 characters' }, validate: (v) => (/[A-Za-z]/.test(v) && /\d/.test(v)) || 'Include a letter and a number' })} /></Field>
        <Field label="Confirm password" error={errors.confirm?.message}>
          <input type="password" className="input" {...register('confirm', { validate: (v) => v === watch('password') || 'Passwords do not match' })} /></Field>
        <button className="btn-primary w-full py-3" disabled={isSubmitting}>{isSubmitting && <Spinner className="h-4 w-4 !text-white" />}Reset password</button>
      </form>
    </AuthLayout>
  );
}
