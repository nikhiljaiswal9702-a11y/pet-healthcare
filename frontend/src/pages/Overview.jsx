import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CalendarCheck, CalendarClock, CalendarPlus, FilePlus2, FileText, PawPrint, Pill, PlusCircle, Video, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import { dashApi } from '../services/api';
import { EmptyState, ErrorState, PageLoader, StatCard } from '../components/ui';
import PetAvatar from '../components/PetAvatar';
import { fmtDay, fmtTime, petAge, timeAgo } from '../utils/format';

const ACT_ICON = { record: FileText, prescription: Pill, appointment: CalendarCheck };
const monthLabel = (m) => new Date(`${m}-01T00:00:00`).toLocaleDateString('en-IN', { month: 'short' });

export default function Overview() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(() => dashApi.overview(), []);
  if (loading) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const { stats, recentPets, upcomingList, activity, chart } = data;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-600 to-leaf-600 p-6 text-white shadow-soft sm:p-8">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />
        <h1 className="relative text-2xl font-bold sm:text-3xl">{greet}, {user.fullName.split(' ')[0]} 👋</h1>
        <p className="relative mt-1 text-white/85">Here’s what’s happening with your pets today.</p>
        <div className="relative mt-5 flex flex-wrap gap-3">
          <Link to="/pets?add=1" className="btn bg-white text-brand-700 hover:bg-brand-50"><PlusCircle className="h-4 w-4" />Add Pet</Link>
          <Link to="/appointments/book" className="btn bg-white/15 text-white hover:bg-white/25"><CalendarPlus className="h-4 w-4" />Book Appointment</Link>
          <Link to="/history" className="btn bg-white/15 text-white hover:bg-white/25"><FilePlus2 className="h-4 w-4" />View Records</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={PawPrint} label="Registered pets" value={stats.totalPets} />
        <StatCard icon={CalendarClock} label="Upcoming appointments" value={stats.upcoming} tone="amber" />
        <StatCard icon={CalendarCheck} label="Completed appointments" value={stats.completed} tone="leaf" />
        <StatCard icon={Pill} label="Active prescriptions" value={stats.activeRx} tone="violet" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-semibold">Appointment activity</h2>
          <p className="mb-4 text-sm text-slate-500">Last 6 months</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chart.map((c) => ({ ...c, label: monthLabel(c.month) }))} barSize={22}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} width={28} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="completed" name="Completed" stackId="a" fill="#0f8179" />
              <Bar dataKey="upcoming" name="Upcoming" stackId="a" fill="#5cd6c5" />
              <Bar dataKey="cancelled" name="Cancelled" stackId="a" fill="#fda4af" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Recent activity</h2></div>
          {activity.length === 0 ? <p className="py-8 text-center text-sm text-slate-400">No activity yet</p> : (
            <ul className="space-y-4">
              {activity.map((a) => { const Icon = ACT_ICON[a.kind]; return (
                <li key={`${a.kind}-${a.id}`} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-4 w-4" /></span>
                  <div className="min-w-0"><p className="truncate text-sm font-medium">{a.title}</p><p className="truncate text-xs text-slate-500">{a.subtitle} · {timeAgo(a.at)}</p></div>
                </li>); })}
            </ul>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Upcoming appointments</h2><Link to="/appointments" className="text-sm font-medium text-brand-600 hover:underline">View all</Link></div>
          {upcomingList.length === 0 ? (
            <EmptyState icon={CalendarPlus} title="Nothing scheduled" text="Book a visit to keep your pet’s health on track." action={<Link to="/appointments/book" className="btn-primary">Book appointment</Link>} />
          ) : (
            <div className="space-y-3">{upcomingList.map((a) => (
              <div key={a._id} className="flex items-center gap-4 rounded-2xl border border-slate-100 p-3 transition hover:border-brand-200 hover:bg-brand-50/40">
                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-600 text-white">
                  <span className="text-lg font-bold leading-none">{new Date(`${a.date}T00:00:00`).getDate()}</span>
                  <span className="text-[10px] uppercase">{new Date(`${a.date}T00:00:00`).toLocaleDateString('en-IN', { month: 'short' })}</span></div>
                <div className="min-w-0 flex-1"><p className="truncate font-medium">{a.pet?.name} · {a.veterinarian?.name}</p>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">{fmtDay(a.date)}, {fmtTime(a.timeSlot)} · {a.type === 'online' ? <><Video className="h-3 w-3" />Online</> : <><MapPin className="h-3 w-3" />In-person</>}</p></div>
              </div>))}</div>
          )}
        </div>

        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Recently added pets</h2><Link to="/pets" className="text-sm font-medium text-brand-600 hover:underline">View all</Link></div>
          {recentPets.length === 0 ? (
            <EmptyState icon={PawPrint} title="No pets yet" text="Add your first pet to start tracking their health." action={<Link to="/pets?add=1" className="btn-primary">Add pet</Link>} />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">{recentPets.map((p) => (
              <Link key={p._id} to={`/pets/${p._id}`} className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3 transition hover:border-brand-200 hover:shadow-sm">
                <PetAvatar pet={p} /><div className="min-w-0"><p className="truncate font-semibold">{p.name}</p><p className="truncate text-xs text-slate-500">{p.breed || p.type} · {petAge(p)}</p></div>
              </Link>))}</div>
          )}
        </div>
      </div>
    </div>
  );
}
