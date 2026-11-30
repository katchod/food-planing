import type { Recipe } from '../data/recipes';
import type { Data, Settings } from './types';

/** Assumed size of one portion, used to turn portions into jars. */
const PORTION_ML = 250;

export function jarsFor(recipe: Recipe, portions: number): number {
  return Math.ceil((portions * PORTION_ML) / recipe.jarMl);
}

/** Words from "Czego unikać?", e.g. "bez grzybów, mniej ostro". */
function avoidRules(text: string) {
  const parts = text
    .toLowerCase()
    .split(/[,;\n]/)
    .map((p) => p.trim())
    .filter(Boolean);
  const avoidSpicy = parts.some((p) => p.includes('ostr'));
  const stems = parts
    .filter((p) => !p.includes('ostr'))
    .map((p) => p.replace(/^(bez|nie|no)\s+/, '').trim())
    .filter((p) => p.length >= 3)
    // crude Polish stemming: "grzybów" -> "grzyb", "cebuli" -> "cebul"
    .map((p) => p.slice(0, Math.max(4, Math.min(p.length - 2, 6))));
  return { avoidSpicy, stems };
}

function matchesAvoid(recipe: Recipe, stems: string[]): boolean {
  const haystack = [recipe.name, recipe.keywords ?? '', ...recipe.ingredients.map((i) => i.name)]
    .join(' ')
    .toLowerCase();
  return stems.some((s) => haystack.includes(s));
}

function weightOf(recipe: Recipe, data: Data, avoidSpicy: boolean, lastWeek: Set<string>): number {
  const rating = data.ratings[recipe.id];
  if (rating != null && rating <= 2) return 0; // low-rated dishes stop being proposed
  let w = rating == null ? 1 : rating === 3 ? 1 : rating === 4 ? 2 : 3;
  if (data.favorites.includes(recipe.id)) w *= 1.5;
  if (recipe.custom) w *= 1.5;
  if (lastWeek.has(recipe.id)) w *= 0.25;
  if (avoidSpicy && recipe.spicy) w *= 0.2;
  return w;
}

function weightedPick(pool: { recipe: Recipe; w: number }[]): Recipe | null {
  const total = pool.reduce((s, p) => s + p.w, 0);
  if (total <= 0) return null;
  let r = Math.random() * total;
  for (const p of pool) {
    r -= p.w;
    if (r <= 0) return p.recipe;
  }
  return pool[pool.length - 1].recipe;
}

function candidates(recipes: Recipe[], data: Data, exclude: Set<string>) {
  const { avoidSpicy, stems } = avoidRules(data.settings.avoid);
  const lastWeek = new Set(data.toRate);
  return recipes
    .filter((r) => !exclude.has(r.id) && !matchesAvoid(r, stems))
    .map((recipe) => ({ recipe, w: weightOf(recipe, data, avoidSpicy, lastWeek) }))
    .filter((p) => p.w > 0);
}

export function pickDishes(recipes: Recipe[], data: Data, count: number, exclude: string[] = []): string[] {
  const chosen: string[] = [];
  const taken = new Set(exclude);
  let soups = 0;
  while (chosen.length < count) {
    // at most 2 soups a week, unless there's nothing else left
    let pool = candidates(recipes, data, taken);
    const noSoup = pool.filter((p) => !p.recipe.tags.includes('zupa'));
    if (soups >= 2 && noSoup.length) pool = noSoup;
    const pick = weightedPick(pool);
    if (!pick) break;
    chosen.push(pick.id);
    taken.add(pick.id);
    if (pick.tags.includes('zupa')) soups++;
  }
  return chosen;
}

export interface TimelineStep {
  id: string;
  start: number; // minutes from midnight
  duration: number;
  title: string;
  recipeId?: string;
  background?: boolean;
}

export function buildTimeline(dishes: Recipe[], settings: Settings, startMinutes: number) {
  const totalJars = dishes.reduce((s, d) => s + jarsFor(d, settings.portions), 0);
  const steps: TimelineStep[] = [];
  let t = startMinutes;
  steps.push({ id: 'sterilize', start: t, duration: 15, title: `Wyparz ${totalJars} słoików i wieczka` });
  t += 15;

  // Longest dishes first; start the next one once the hands-on part is done.
  const ordered = [...dishes].sort((a, b) => b.cookMinutes - a.cookMinutes);
  let lastFinish = t;
  for (const d of ordered) {
    steps.push({ id: `cook-${d.id}`, start: t, duration: d.cookMinutes, title: `${d.name}: ${d.firstStep}`, recipeId: d.id });
    lastFinish = Math.max(lastFinish, t + d.cookMinutes);
    t += d.activeMinutes;
  }
  t = Math.max(t, lastFinish);
  steps.push({ id: 'fill', start: t, duration: 20, title: 'Rozlej gorące dania do gorących słoików, zakręć' });
  t += 20;
  steps.push({ id: 'pasteurize', start: t, duration: 40, title: 'Pasteryzuj 20 min, ostudź i wstaw do lodówki' });
  t += 40;
  return { steps, end: t, totalMinutes: t - startMinutes };
}

export function jarSummary(dishes: Recipe[], portions: number): { ml: number; count: number }[] {
  const by = new Map<number, number>();
  for (const d of dishes) by.set(d.jarMl, (by.get(d.jarMl) ?? 0) + jarsFor(d, portions));
  return [...by.entries()].sort((a, b) => b[0] - a[0]).map(([ml, count]) => ({ ml, count }));
}
