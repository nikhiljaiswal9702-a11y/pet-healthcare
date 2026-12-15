export const errMsg = (e) => e?.response?.data?.message || (e?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Please check your connection.' : e?.message) || 'Something went wrong';

const toDate = (d) => (typeof d === 'string' && d.length === 10 ? new Date(`${d}T00:00:00`) : new Date(d));
export const fmtDate = (d) => (d ? toDate(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
export const fmtDay = (d) => (d ? toDate(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) : '—');
export const fmtTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
};
export const todayStr = () => new Date().toLocaleDateString('en-CA');
export const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
export const timeAgo = (d) => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
  return fmtDate(d);
};
export const petAge = (pet) => {
  if (pet.dateOfBirth) {
    const b = new Date(pet.dateOfBirth); const n = new Date();
    const months = (n.getFullYear() - b.getFullYear()) * 12 + n.getMonth() - b.getMonth();
    if (months >= 12) { const y = Math.floor(months / 12); return `${y} yr${y > 1 ? 's' : ''}`; }
    return `${Math.max(months, 0)} mo`;
  }
  return pet.ageYears != null ? `${pet.ageYears} yrs` : '—';
};
export const PET_EMOJI = { Dog: '🐶', Cat: '🐱', Bird: '🐦', Rabbit: '🐰', Other: '🐾' };
export const RECORD_TYPES = {
  consultation: 'Consultation', vaccination: 'Vaccination', surgery: 'Surgery',
  'lab-report': 'Lab report', document: 'Document', other: 'Other',
};
