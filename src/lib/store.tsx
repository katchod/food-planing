import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { RECIPES, type Recipe } from '../data/recipes';
import { mondayOf } from './format';
import { pickDishes } from './plan';
import { supabase } from './supabase';
import { defaultData, type Data, type Source } from './types';

interface Store {
  data: Data;
  recipes: Recipe[];
  recipeById: (id: string) => Recipe | undefined;
  update: (fn: (d: Data) => Data) => void;
  regenerate: () => void;
  swapDish: (id: string) => string | null;
  saveState: 'saved' | 'saving' | 'error';
  email: string;
}

const Ctx = createContext<Store | null>(null);

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}

function sourceToRecipe(s: Source): Recipe {
  const lines = (s.ingredients ?? '').split('\n').map((l) => l.trim()).filter(Boolean);
  const cook = s.cookMinutes ?? 45;
  return {
    id: `u-${s.id}`,
    name: s.name,
    source: s.url,
    url: s.url,
    tags: [s.tag ?? 'glowne'],
    jarMl: s.jarMl ?? 500,
    cookMinutes: cook,
    activeMinutes: Math.min(cook, 20),
    firstStep: 'gotuj według przepisu',
    baseServings: 8,
    ingredients: lines.map((name) => ({ name })),
    steps: [],
    custom: true,
    image: s.image || undefined,
  };
}

/** Move to a new week if needed: last week's dishes go to "to rate" and count as eaten. */
function rollWeek(d: Data, recipes: Recipe[]): Data {
  const week = mondayOf();
  if (d.plan?.weekStart === week) return d;
  let next = { ...d };
  if (d.plan) {
    const eaten = { ...d.eaten };
    for (const id of d.plan.dishIds) eaten[id] = (eaten[id] ?? 0) + 1;
    next = { ...next, eaten, toRate: d.plan.dishIds.filter((id) => d.ratings[id] == null) };
  }
  const dishIds = pickDishes(recipes, next, next.settings.dishesPerWeek);
  return { ...next, plan: { id: crypto.randomUUID(), weekStart: week, dishIds }, cookingDone: [] };
}

export function StoreProvider({ userId, email, children }: { userId: string; email: string; children: ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<Store['saveState']>('saved');
  const timer = useRef<number | undefined>(undefined);

  const recipes = useMemo(() => {
    const custom = (data?.sources ?? []).filter((s) => s.kind === 'recipe').map(sourceToRecipe);
    return [...RECIPES, ...custom];
  }, [data?.sources]);

  const persist = useCallback(
    (d: Data) => {
      setSaveState('saving');
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(async () => {
        const { error } = await supabase
          .from('user_data')
          .upsert({ user_id: userId, data: d, updated_at: new Date().toISOString() });
        setSaveState(error ? 'error' : 'saved');
      }, 600);
    },
    [userId],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: row, error } = await supabase.from('user_data').select('data').eq('user_id', userId).maybeSingle();
      if (cancelled) return;
      if (error) {
        setLoadError('Nie udało się wczytać danych. Sprawdź połączenie i odśwież stronę.');
        return;
      }
      const loaded: Data = { ...defaultData(), ...((row?.data as Partial<Data>) ?? {}) };
      const custom = loaded.sources.filter((s) => s.kind === 'recipe').map(sourceToRecipe);
      const rolled = rollWeek(loaded, [...RECIPES, ...custom]);
      setData(rolled);
      if (rolled !== loaded || !row) persist(rolled);
    })();
    return () => {
      cancelled = true;
    };
  }, [userId, persist]);

  const update = useCallback(
    (fn: (d: Data) => Data) => {
      setData((prev) => {
        if (!prev) return prev;
        const next = fn(prev);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const recipeById = useCallback((id: string) => recipes.find((r) => r.id === id), [recipes]);

  const regenerate = useCallback(() => {
    update((d) => ({
      ...d,
      plan: { id: crypto.randomUUID(), weekStart: mondayOf(), dishIds: pickDishes(recipes, d, d.settings.dishesPerWeek) },
      cookingDone: [],
    }));
  }, [recipes, update]);

  const swapDish = useCallback(
    (id: string): string | null => {
      if (!data?.plan) return null;
      const [replacement] = pickDishes(recipes, data, 1, data.plan.dishIds);
      if (!replacement) return null;
      update((d) => (d.plan ? { ...d, plan: { ...d.plan, dishIds: d.plan.dishIds.map((x) => (x === id ? replacement : x)) } } : d));
      return replacement;
    },
    [data, recipes, update],
  );

  if (loadError) return <div className="center-msg">{loadError}</div>;
  if (!data) return <div className="center-msg">Wczytywanie…</div>;

  return (
    <Ctx.Provider value={{ data, recipes, recipeById, update, regenerate, swapDish, saveState, email }}>
      {children}
    </Ctx.Provider>
  );
}
