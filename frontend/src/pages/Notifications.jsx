import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Bell, CalendarCheck, CalendarClock, CalendarX2, CheckCheck, Pill, Syringe, Trash2, Info } from 'lucide-react';
import useFetch from '../hooks/useFetch';
import { notifApi } from '../services/api';
import { EmptyState, ErrorState, PageHeader, PageLoader } from '../components/ui';
import { errMsg, timeAgo } from '../utils/format';

const META = {
  appointment_confirmation: [CalendarCheck, 'bg-brand-50 text-brand-600'], appointment_reminder: [CalendarClock, 'bg-amber-50 text-amber-600'],
  appointment_cancellation: [CalendarX2, 'bg-rose-50 text-rose-600'], appointment_update: [CalendarCheck, 'bg-brand-50 text-brand-600'],
  prescription_update: [Pill, 'bg-violet-50 text-violet-600'], vaccination_reminder: [Syringe, 'bg-emerald-50 text-emerald-600'],
  follow_up: [CalendarClock, 'bg-sky-50 text-sky-600'], system: [Info, 'bg-slate-100 text-slate-600'],
};
const changed = () => window.dispatchEvent(new Event('notif:changed'));

export default function Notifications() {
  const navigate = useNavigate();
  const { data, meta, loading, error, reload, setData } = useFetch(() => notifApi.list(), []);

  const open = async (n) => {
    if (!n.isRead) { try { await notifApi.read(n._id); setData(data.map((x) => (x._id === n._id ? { ...x, isRead: true } : x))); changed(); } catch { /* ignore */ } }
    if (n.link) navigate(n.link);
  };
  const readAll = async () => { try { await notifApi.readAll(); toast.success('All marked as read'); reload(); changed(); } catch (e) { toast.error(errMsg(e)); } };
  const remove = async (e, n) => { e.stopPropagation(); try { await notifApi.remove(n._id); setData(data.filter((x) => x._id !== n._id)); changed(); } catch (er) { toast.error(errMsg(er)); } };

  return (
    <>
      <PageHeader title="Notifications" subtitle={meta?.unreadCount ? `${meta.unreadCount} unread` : 'You’re all caught up'}>
        {meta?.unreadCount > 0 && <button className="btn-secondary" onClick={readAll}><CheckCheck className="h-4 w-4" />Mark all as read</button>}
      </PageHeader>
      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : data.length === 0 ? (
        <div className="card"><EmptyState icon={Bell} title="No notifications" text="Appointment, prescription and vaccination alerts will show up here." /></div>
      ) : (
        <div className="card divide-y divide-slate-100 overflow-hidden">
          {data.map((n) => { const [Icon, tone] = META[n.type] || META.system; return (
            <div key={n._id} onClick={() => open(n)} className={`group flex cursor-pointer items-start gap-4 p-4 transition hover:bg-slate-50 sm:p-5 ${n.isRead ? '' : 'bg-brand-50/40'}`}>
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}><Icon className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="font-semibold">{n.title}</p>{!n.isRead && <span className="h-2 w-2 rounded-full bg-brand-500" />}</div>
                <p className="text-sm text-slate-600">{n.message}</p><p className="mt-1 text-xs text-slate-400">{timeAgo(n.createdAt)}</p></div>
              <button onClick={(e) => remove(e, n)} className="rounded-lg p-2 text-slate-300 opacity-0 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100 max-sm:opacity-100" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
            </div>); })}
        </div>
      )}
    </>
  );
}
