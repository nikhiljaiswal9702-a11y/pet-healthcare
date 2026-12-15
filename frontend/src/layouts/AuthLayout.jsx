import { Link } from 'react-router-dom';
import { CalendarCheck, FileHeart, PawPrint, ShieldCheck } from 'lucide-react';

const points = [
  [PawPrint, 'All your pets in one place'], [CalendarCheck, 'Book vet appointments in seconds'],
  [FileHeart, 'Prescriptions & medical history, always at hand'], [ShieldCheck, 'Private and secure records'],
];

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-leaf-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -left-16 h-96 w-96 rounded-full bg-white/5" />
        <Link to="/login" className="relative flex items-center gap-2 text-2xl font-bold"><span className="text-3xl">🐾</span> PawCare</Link>
        <div className="relative">
          <h2 className="max-w-md text-4xl font-bold leading-tight">Better care for the ones who can't tell you how they feel.</h2>
          <ul className="mt-8 space-y-4">
            {points.map(([Icon, text]) => (
              <li key={text} className="flex items-center gap-3 text-white/90"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><Icon className="h-5 w-5" /></span>{text}</li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/70">© {new Date().getFullYear()} PawCare Veterinary Platform</p>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="fade-up w-full max-w-md">
          <div className="mb-8 flex items-center gap-2 text-2xl font-bold text-brand-700 lg:hidden"><span>🐾</span> PawCare</div>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mb-8 mt-2 text-slate-500">{subtitle}</p>
          {children}
          <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>
        </div>
      </div>
    </div>
  );
}
