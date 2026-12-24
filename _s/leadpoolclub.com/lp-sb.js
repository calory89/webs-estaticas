// Shared Supabase client for the LeadPool static panels (/ops/, /my-leads/). Uses the same session as the main app. 5-dec-2026
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.0/+esm';
export const sb = createClient('https://gmdalfsvtfhzepyrdmjj.supabase.co', 'sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz', { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
export const FN = 'https://gmdalfsvtfhzepyrdmjj.supabase.co/functions/v1/lp-signal';
export const $ = (s, r = document) => r.querySelector(s);
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// tanda 196: numbers and dates follow the panel language, not only the browser (a Spanish panel in an English browser showed "Dec 14")
const LOC = () => (/^es/.test(document.documentElement.lang || '') ? 'es-ES' : undefined);
export const nf = (n) => (n == null || n === '' ? '-' : Number(n).toLocaleString(LOC()));
export const dt = (d) => (d ? new Date(d).toLocaleDateString(LOC(), { day: 'numeric', month: 'short', year: 'numeric' }) : '-');
export async function rpc(name, args) {
  const { data, error } = await sb.rpc(name, args || {});
  if (error) throw new Error(error.message);
  return data;
}
export async function needLogin(next) {
  const { data } = await sb.auth.getSession();
  if (!data.session) { location.href = '/auth?mode=login&next=' + encodeURIComponent(next); return null; }
  return data.session;
}
// Generic table from an array of objects (keys of the first row unless cols given)
export function table(rows, cols, fmt = {}) {
  if (!rows || !rows.length) return '<p class="mut">-</p>';
  cols = cols || Object.keys(rows[0]);
  return '<div class="tw"><table><thead><tr>' + cols.map((c) => '<th data-k="' + esc(c) + '">' + esc((window.LP_LABELS && window.LP_LABELS[c]) || c.replace(/_/g, ' ')) + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map((r) => '<tr>' + cols.map((c) => '<td>' + (fmt[c] ? fmt[c](r[c], r) : cell(r[c])) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}
function cell(v) {
  if (v == null) return '<span class="mut">-</span>';
  if (typeof v === 'object') return '<code>' + esc(JSON.stringify(v).slice(0, 160)) + '</code>';
  if (typeof v === 'string' && /^\d{4}-\d\d-\d\dT/.test(v)) return dt(v);
  if (typeof v === 'number') return nf(v);
  return esc(v);
}
export function csv(rows, name) {
  if (!rows || !rows.length) return;
  const cols = Object.keys(rows[0]);
  const q = (v) => { v = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); if (/^[=+\-@\t\r]/.test(v) && !/^-?\d[\d.,]*$/.test(v)) v = "'" + v; return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const blob = new Blob(['﻿' + [cols.join(',')].concat(rows.map((r) => cols.map((c) => q(r[c])).join(','))).join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export function links(token, zone) {
  const z = zone ? '&z=' + encodeURIComponent(zone) : '';
  return {
    unsubscribe_url: 'https://leadpoolclub.com/u/?t=' + token + z,
    interested_url: 'https://leadpoolclub.com/i/?t=' + token + z,
    survey_url: 'https://leadpoolclub.com/s/?t=' + token + z,
    open_pixel: FN + '?a=open&t=' + token,
    click_prefix: FN + '?a=click&t=' + token + '&r=',
  };
}
