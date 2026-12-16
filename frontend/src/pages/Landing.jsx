import { Link } from 'react-router-dom';
import { Bell, CalendarCheck, CheckCircle2, FileHeart, Lock, MessageCircle, PawPrint, Pill, Stethoscope, Syringe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PawBot from '../components/PawBot';

const openBot = () => window.dispatchEvent(new CustomEvent('pawbot:open'));

function AuthButtons({ size = 'lg', className = '' }) {
  const { user } = useAuth();
  const pad = size === 'lg' ? '!px-6 !py-3.5 !text-base' : '';
  if (user) return <Link to="/dashboard" className={`btn-primary ${pad} ${className}`}>Open your dashboard</Link>;
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      <Link to="/register" className={`btn-primary ${pad}`}>Get started</Link>
      <Link to="/login" className={`btn-secondary ${pad}`}>Login</Link>
    </div>
  );
}

function Nav() {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-brand-100/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link to="/" className="flex items-center gap-2.5 font-display text-xl font-bold text-brand-800">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white"><Stethoscope className="h-5 w-5" /></span>PawCare
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex" aria-label="Page sections">
          <a href="#features" className="transition hover:text-brand-700">Features</a>
          <a href="#pawbot" className="transition hover:text-brand-700">PawBot</a>
          <a href="#how" className="transition hover:text-brand-700">How it works</a>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <Link to="/dashboard" className="btn-primary">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Login</Link>
              <Link to="/register" className="btn-primary">Get started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

// Illustrative pet record shown in the hero (sample data, not real).
function HeroCard() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:ml-auto">
      <div className="absolute -right-3 top-6 hidden h-full w-full rotate-3 rounded-3xl bg-brand-100 sm:block" aria-hidden="true" />
      <div className="hero-reveal relative overflow-hidden rounded-3xl border border-slate-100 border-l-[10px] border-l-brand-600 bg-white p-6 shadow-xl shadow-brand-900/10" style={{ '--d': '0s' }}>
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-3xl" aria-hidden="true">🐶</span>
          <div>
            <p className="font-display text-2xl font-bold text-slate-900">Biscuit</p>
            <p className="text-sm text-slate-500">Beagle · 3 yrs · 11.4 kg</p>
          </div>
          <span className="ml-auto self-start rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">Sample</span>
        </div>

        <dl className="mt-6 divide-y divide-slate-100 text-sm">
          <div className="flex items-start gap-3 py-3.5">
            <Syringe className="mt-0.5 h-5 w-5 text-brand-600" />
            <div className="flex-1"><dt className="font-semibold text-slate-800">Rabies booster</dt><dd className="text-slate-500">Given 12 Oct · next due 14 Jan</dd></div>
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">Due soon</span>
          </div>
          <div className="flex items-start gap-3 py-3.5">
            <CalendarCheck className="mt-0.5 h-5 w-5 text-brand-600" />
            <div className="flex-1"><dt className="font-semibold text-slate-800">Check-up with Dr. Rao</dt><dd className="text-slate-500">Sat 20 Dec · 10:30 AM · in person</dd></div>
            <span className="rounded-full bg-leaf-100 px-2.5 py-1 text-xs font-semibold text-leaf-600">Confirmed</span>
          </div>
          <div className="flex items-start gap-3 py-3.5">
            <Pill className="mt-0.5 h-5 w-5 text-brand-600" />
            <div className="flex-1"><dt className="font-semibold text-slate-800">Skin ointment</dt><dd className="text-slate-500">Twice daily · 7 days left</dd></div>
          </div>
        </dl>
      </div>

      <div className="hero-reveal relative -mb-6 ml-6 mt-4 max-w-[19rem] rounded-2xl rounded-tl-md bg-brand-800 p-4 text-sm text-white shadow-xl shadow-brand-900/20 sm:-ml-6" style={{ '--d': '.25s' }}>
        <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-brand-200"><PawPrint className="h-3.5 w-3.5" />Your PawBot</p>
        Biscuit's rabies booster is due on 14 January. Want me to find a slot with Dr. Rao?
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: CalendarCheck, title: 'Book a vet in a few taps', text: 'See live open slots, choose in-person or online, and reschedule or cancel without a phone call. A slot can never be double-booked.' },
  { icon: Pill, title: 'Prescriptions you can find again', text: 'Every prescription from your vet, filterable by pet and date, with a PDF to download or print.' },
  { icon: Bell, title: 'Reminders that come to you', text: 'Appointment, vaccination and follow-up alerts, so nothing slips past.' },
  { icon: Lock, title: 'Private by default', text: 'You only ever see your own pets and records.' },
];

const TIMELINE = [
  ['Annual check-up', 'Consultation', '3 Nov'],
  ['Rabies booster', 'Vaccination', '12 Oct'],
  ['Blood panel results', 'Lab report · PDF attached', '28 Aug'],
  ['Dental cleaning', 'Surgery', '9 May'],
];

function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 sm:py-24">
      <h2 className="max-w-2xl font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Everything about your pet's health, kept together</h2>
      <p className="mt-4 max-w-xl text-lg text-slate-600">No more hunting through WhatsApp chats and paper folders before a vet visit.</p>

      <div className="mt-12 grid gap-10 lg:grid-cols-5">
        <div className="rounded-3xl bg-brand-900 p-7 text-white sm:p-9 lg:col-span-3">
          <FileHeart className="h-8 w-8 text-brand-300" />
          <h3 className="mt-5 font-display text-2xl font-bold">A medical history that grows with your pet</h3>
          <p className="mt-2 max-w-md text-brand-100/80">Consultations, vaccinations, surgeries and lab reports in one timeline, with documents attached.</p>
          <ol className="mt-8 space-y-0 border-l border-brand-600 pl-6">
            {TIMELINE.map(([title, kind, date]) => (
              <li key={title} className="relative pb-6 last:pb-0">
                <span className="absolute -left-[1.85rem] top-1.5 h-3 w-3 rounded-full border-2 border-brand-900 bg-brand-300" />
                <p className="font-semibold">{title}</p>
                <p className="text-sm text-brand-200/80">{kind} · {date}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-xs text-brand-200/60">Sample timeline</p>
        </div>

        <ul className="flex flex-col justify-center divide-y divide-slate-200 lg:col-span-2">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4 py-6 first:pt-0 last:pb-0">
              <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" /></span>
              <div><h3 className="font-semibold text-slate-900">{title}</h3><p className="mt-1 text-sm leading-relaxed text-slate-600">{text}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function PawBotSection() {
  const { user } = useAuth();
  return (
    <section id="pawbot" className="scroll-mt-20 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-5">
        <h2 className="max-w-2xl font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Meet PawBot, your pet-care assistant</h2>
        <p className="mt-4 max-w-xl text-lg text-slate-600">Ask a question any time. PawBot gives general guidance and tells you when it's time to see a vet.</p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 p-7">
            <MessageCircle className="h-7 w-7 text-brand-600" />
            <h3 className="mt-4 font-display text-xl font-bold">For everyone</h3>
            <p className="mt-2 text-slate-600">No account needed. Ask about feeding, vaccines, grooming, warning signs, or how PawCare works.</p>
            <button onClick={openBot} className="btn-primary mt-6">{user ? 'Chat with PawBot' : 'Try PawBot now'}</button>
          </div>
          <div className="rounded-3xl bg-brand-50 p-7">
            <PawPrint className="h-7 w-7 text-brand-700" />
            <h3 className="mt-4 font-display text-xl font-bold">Your personal PawBot</h3>
            <p className="mt-2 text-slate-600">After you log in, PawBot knows your pets. Ask when the next appointment is, which medicines are active, or whether a vaccine is due.</p>
            {!user && <div className="mt-6"><AuthButtons size="md" /></div>}
          </div>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  ['Create your account', 'Sign up with your email and mobile number. It takes about a minute.'],
  ['Add your pets', 'Add a photo, breed, allergies and conditions for each pet.'],
  ['Book and track care', 'Book visits, keep prescriptions and records, and let PawBot answer the rest.'],
];

function How() {
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 sm:py-24">
      <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Up and running in three steps</h2>
      <ol className="mt-12 grid gap-8 md:grid-cols-3">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="flex gap-4">
            <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-brand-600 font-display text-lg font-bold text-white">{i + 1}</span>
            <div><h3 className="font-semibold text-slate-900">{title}</h3><p className="mt-1.5 text-slate-600">{text}</p></div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function FinalCta() {
  const { user } = useAuth();
  return (
    <section className="px-5 pb-20">
      <div className="mx-auto max-w-6xl rounded-3xl bg-brand-800 px-7 py-14 text-center text-white sm:px-12">
        <h2 className="mx-auto max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">{user ? 'Your pets are waiting' : 'Give your pet the care record they deserve'}</h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {user ? (
            <Link to="/dashboard" className="btn !bg-white !px-6 !py-3.5 !text-base !text-brand-800 hover:!bg-brand-50">Open your dashboard</Link>
          ) : (
            <>
              <Link to="/register" className="btn !bg-white !px-6 !py-3.5 !text-base !text-brand-800 hover:!bg-brand-50">Get started</Link>
              <Link to="/login" className="btn border border-white/40 !px-6 !py-3.5 !text-base text-white hover:bg-white/10">Login</Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Landing() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-brand-50/60 text-slate-800">
      <Nav />
      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-14 sm:pt-20 lg:grid-cols-2">
          <div>
            <h1 className="hero-reveal font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-6xl" style={{ '--d': '0s' }}>
              Every vet visit, vaccine and prescription, in one place.
            </h1>
            <p className="hero-reveal mt-6 max-w-lg text-lg leading-relaxed text-slate-600" style={{ '--d': '.1s' }}>
              PawCare helps pet owners keep health records, book veterinarians and stay on top of reminders, so you always know what your pet needs next.
            </p>
            <div className="hero-reveal mt-9" style={{ '--d': '.2s' }}><AuthButtons /></div>
            {!user && <p className="hero-reveal mt-4 flex items-center gap-2 text-sm text-slate-500" style={{ '--d': '.3s' }}><CheckCircle2 className="h-4 w-4 text-brand-600" />Set up takes about a minute</p>}
          </div>
          <HeroCard />
        </section>

        <Features />
        <PawBotSection />
        <How />
        <FinalCta />
      </main>

      <footer className="border-t border-brand-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 font-semibold text-brand-800"><span aria-hidden="true">🐾</span> PawCare</p>
          <p className="max-w-md">PawBot gives general pet-care information and is not a substitute for a veterinarian. In an emergency, contact your vet right away.</p>
          <p>© {new Date().getFullYear()} PawCare</p>
        </div>
      </footer>

      <PawBot mode={user?.role === 'owner' ? 'personal' : 'public'} />
    </div>
  );
}
