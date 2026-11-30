import { BottomNav } from '../components/ui';
import { Icon } from '../components/Icon';
import { formatClock, formatDuration, parseClock } from '../lib/format';
import { buildTimeline, jarSummary } from '../lib/plan';
import { href } from '../lib/router';
import { useStore } from '../lib/store';
import type { Recipe } from '../data/recipes';

export function CookingScreen() {
  const { data, recipeById, update } = useStore();
  const dishes = (data.plan?.dishIds ?? []).map(recipeById).filter((r): r is Recipe => Boolean(r));
  const start = parseClock(data.settings.startTime);
  const { steps, end } = buildTimeline(dishes, data.settings, start);
  const done = new Set(data.cookingDone);
  const doneCount = steps.filter((s) => done.has(s.id)).length;
  const current = steps.find((s) => !done.has(s.id));
  const jars = jarSummary(dishes, data.settings.portions);

  const toggle = (id: string) =>
    update((d) => ({ ...d, cookingDone: d.cookingDone.includes(id) ? d.cookingDone.filter((x) => x !== id) : [...d.cookingDone, id] }));

  return (
    <div className="screen">
      <main className="content">
        <p className="eyebrow">DZIEŃ GOTOWANIA</p>
        <h1 className="title">Gotowanie<br />i wekowanie</h1>

        <div className="mt-20">
          <div className="row-between small-text">
            <span className="strong">{doneCount} z {steps.length} kroków</span>
            <span className="muted">koniec ok. {formatClock(end)}</span>
          </div>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={doneCount} aria-label="Postęp gotowania">
            <div style={{ width: `${steps.length ? (doneCount / steps.length) * 100 : 0}%` }} />
          </div>
        </div>

        <div className="row gap-8 mt-20 wrap">
          {jars.map((j) => (
            <div key={j.ml} className="stat row gap-10 flex1">
              <Icon name="jar" size={22} />
              <div><p className="strong">{j.count} × {j.ml} ml</p><p className="meta small">słoiki</p></div>
            </div>
          ))}
          <label className="stat row gap-10 flex1 time-field">
            <Icon name="clock" size={22} />
            <div>
              <input type="time" value={data.settings.startTime} onChange={(e) => update((d) => ({ ...d, settings: { ...d.settings, startTime: e.target.value || '10:00' } }))} />
              <p className="meta small">start</p>
            </div>
          </label>
        </div>

        <ol className="timeline mt-28">
          {steps.map((s) => {
            const isDone = done.has(s.id);
            const isNow = current?.id === s.id;
            const recipe = s.recipeId ? recipeById(s.recipeId) : undefined;
            return (
              <li key={s.id} className={`tl-step ${isDone ? 'done' : ''} ${isNow ? 'now' : ''}`}>
                <button className="tl-check" aria-label={isDone ? `Odznacz: ${s.title}` : `Oznacz jako zrobione: ${s.title}`} aria-pressed={isDone} onClick={() => toggle(s.id)}>
                  {isDone && <Icon name="check" size={14} strokeWidth={2.5} />}
                </button>
                <div className="flex1">
                  <p className={`meta small ${isNow ? 'now-label' : ''}`}>
                    {isNow ? 'TERAZ · ' : ''}{formatClock(s.start)} · {formatDuration(s.duration)}
                  </p>
                  <p className="tl-title">{s.title}</p>
                  {isNow && recipe?.tip && <p className="tl-tip">{recipe.tip}</p>}
                  {isNow && recipe && (
                    <a href={href({ name: 'dish', id: recipe.id })} className="text-link">Zobacz przepis <Icon name="arrow" size={14} strokeWidth={2} /></a>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {doneCount === steps.length && steps.length > 0 && (
          <p className="form-notice mt-12" role="status">Gotowe! Słoiki czekają w lodówce.</p>
        )}

        <div className="note bordered mt-16">
          <Icon name="shield" />
          <p>Słoiki z gotowanymi daniami trzymaj w lodówce i zjedz w ciągu 4–5 dni. Na dłużej zamroź je albo użyj szybkowaru do wekowania.</p>
        </div>
      </main>
      <BottomNav active="cooking" />
    </div>
  );
}
