import type { Ingredient } from '../data/recipes';

const num = (n: number) => n.toLocaleString('pl-PL', { maximumFractionDigits: 1 });

export function formatQty(item: Ingredient, factor: number): string {
  if (item.qty == null) return '';
  let q = item.qty * factor;
  const unit = item.unit ?? '';
  if (unit === 'g') return q >= 1000 ? `${num(Math.round(q / 100) / 10)} kg` : `${Math.round(q / 10) * 10} g`;
  if (unit === 'ml') return q >= 1000 ? `${num(Math.round(q / 100) / 10)} l` : `${Math.round(q / 10) * 10} ml`;
  if (q < 1) {
    const quarters = Math.max(1, Math.round(q * 4));
    return `${quarters === 1 ? '¼' : quarters === 2 ? '½' : quarters === 3 ? '¾' : '1'} ${unit}`.trim();
  }
  q = Math.round(q * 2) / 2;
  return `${num(q)} ${unit}`.trim();
}

export function formatDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function formatClock(minutesFromMidnight: number): string {
  const t = ((Math.round(minutesFromMidnight) % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

export function parseClock(value: string): number {
  const [h, m] = value.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

const MONTHS = ['STY', 'LUT', 'MAR', 'KWI', 'MAJ', 'CZE', 'LIP', 'SIE', 'WRZ', 'PAŹ', 'LIS', 'GRU'];
export const DAY_SHORT = ['Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob', 'Nd'];
export const DAY_LONG = ['Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota', 'Niedziela'];

/** ISO date (YYYY-MM-DD) of the Monday of the week containing `d`. */
export function mondayOf(d = new Date()): string {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}

export function weekRangeLabel(weekStart: string): string {
  const [y, m, d] = weekStart.split('-').map(Number);
  const start = new Date(y, m - 1, d);
  const end = new Date(y, m - 1, d + 6);
  return `${start.getDate()} ${MONTHS[start.getMonth()]} – ${end.getDate()} ${MONTHS[end.getMonth()]}`;
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
