import { Link } from 'react-router-dom';
import { CalendarDays, MessageCircle, PawPrint, Pill, Stethoscope } from 'lucide-react';

const FEATURES = [
  [PawPrint, 'Your pets', 'Keep every pet’s profile and history in one place.'],
  [CalendarDays, 'Appointments', 'Book a vet visit and get reminders.'],
  [Pill, 'Prescriptions', 'View prescriptions and medical records.'],
  [MessageCircle, 'AI Assistant', 'Ask questions about your pet’s care.'],
];

export default function Landing() {
  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-4 py-12 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 text-white"><Stethoscope className="h-8 w-8" /></span>
      <h1 className="mt-6 text-4xl font-bold text-brand-700 sm:text-5xl">PawCare</h1>
      <p className="mt-4 max-w-xl text-lg text-slate-500">Everything your pet’s health needs, in one place.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/register" className="btn-primary">Get Started</Link>
        <Link to="/login" className="btn-secondary">Login</Link>
      </div>
      <div className="mt-14 grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(([Icon, title, text]) => (
          <div key={title} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft">
            <Icon className="mx-auto h-7 w-7 text-brand-600" />
            <h2 className="mt-3 font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-slate-500">{text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
