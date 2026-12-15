const mongoose = require('mongoose');

class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const isId = (v) => typeof v === 'string' && mongoose.isValidObjectId(v);
const str = (v) => (typeof v === 'string' ? v.trim() : '');
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const mobileRe = /^\+?[0-9\s-]{7,15}$/;
const dateRe = /^\d{4}-\d{2}-\d{2}$/;
const timeRe = /^([01]\d|2[0-3]):[0-5]\d$/;
const pick = (obj, keys) => keys.reduce((o, k) => (obj[k] !== undefined ? ((o[k] = obj[k]), o) : o), {});
const blankToUndef = (v) => (v === '' || v === 'null' || v === 'undefined' ? undefined : v);

// Current date/time in the clinic timezone (strings: YYYY-MM-DD and HH:mm)
function nowInTZ() {
  const tz = process.env.TIMEZONE || 'Asia/Kolkata';
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date());
  const g = (t) => parts.find((p) => p.type === t).value;
  return { date: `${g('year')}-${g('month')}-${g('day')}`, time: `${g('hour')}:${g('minute')}` };
}
function addDays(dateStr, n) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
const parseCSV = (v) => (typeof v === 'string' && v ? v.split(',').map((s) => s.trim()).filter(Boolean) : []);

module.exports = { ApiError, asyncHandler, isId, str, emailRe, mobileRe, dateRe, timeRe, pick, blankToUndef, nowInTZ, addDays, parseCSV };
