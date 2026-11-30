import { BottomNav, DishTile } from '../components/ui';
import { Icon } from '../components/Icon';
import { DAY_SHORT, parseClock, weekRangeLabel } from '../lib/format';
import { buildTimeline, jarsFor } from '../lib/plan';
import { href } from '../lib/router';
import { useStore } from '../lib/store';
import type { Recipe } from '../data/recipes';

export function PlanScreen() {
  const { data, recipeById, update, regenerate, swapDish } = useStore();
  const plan = data.plan;
  const dishes = (plan?.dishIds ?? []).map(recipeById).filter((r): r is Recipe => Boolean(r));
  const { portions } = data.settings;
  const jars = dishes.reduce((s, d) => s + jarsFor(d, portions), 0);
  const { totalMinutes } = buildTimeline(dishes, data.settings, parseClock(data.settings.startTime));
  const [hero, ...rest] = dishes;

  const toggleFav = (id: string) =>
    update((d) => ({ ...d, favorites: d.favorites.includes(id) ? d.favorites.filter((x) => x !== id) : [...d.favorites, id] }));

  return (
    <div className="screen">
      <main className="content">
        <div className="row-between">
          <p className="eyebrow">{plan ? weekRangeLabel(plan.weekStart) : ''}</p>
          <a href={href({ name: 'sources' })} className="icon-btn" aria-label="Profil i ustawienia"><Icon name="user" /></a>
        </div>
        <h1 className="title">Ten tydzień<br />w słoikach</h1>

        <div className="stats">
          <div className="stat"><p className="stat-num">{dishes.length}</p><p className="stat-label">dań</p></div>
          <div className="stat"><p className="stat-num">{jars}</p><p className="stat-label">słoików</p></div>
          <div className="stat"><p className="stat-num">~{Math.round(totalMinutes / 30) / 2} h</p><p className="stat-label">gotowania</p></div>
        </div>

        {!hero && (
          <div className="empty">
            <p>Brak dań pasujących do Twoich ustawień. Zmień listę „Czego unikać?” albo dodaj własne przepisy.</p>
            <a className="btn secondary" href={href({ name: 'sources' })}>Ustawienia</a>
          </div>
        )}

        {hero && (
          <>
            <a href={href({ name: 'dish', id: hero.id })} className="block mt-28" aria-label={hero.name}>
              <DishTile recipe={hero} height={200} radius={20} />
            </a>
            <div className="row-between top mt-12">
              <div>
                <p className="meta">{DAY_SHORT[0]} · {hero.custom ? 'Twój przepis' : hero.source}</p>
                <h2 className="h2"><a href={href({ name: 'dish', id: hero.id })}>{hero.name}</a></h2>
                <p className="meta icon-line"><Icon name="jar" size={16} />{jarsFor(hero, portions)} × {hero.jarMl} ml</p>
              </div>
              <div className="row gap-4">
                <button className={`icon-btn ${data.favorites.includes(hero.id) ? 'on' : ''}`} aria-label={data.favorites.includes(hero.id) ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'} aria-pressed={data.favorites.includes(hero.id)} onClick={() => toggleFav(hero.id)}>
                  <Icon name="heart" filled={data.favorites.includes(hero.id)} />
                </button>
                <button className="icon-btn" aria-label="Podmień danie" onClick={() => swapDish(hero.id)}><Icon name="swap" /></button>
              </div>
            </div>
          </>
        )}

        <div className="grid2 mt-28">
          {rest.map((d, i) => (
            <div key={d.id}>
              <a href={href({ name: 'dish', id: d.id })} className="block">
                <DishTile recipe={d} height={130} />
                <p className="meta small mt-10">{DAY_SHORT[i + 1] ?? ''} · {d.custom ? 'Twój przepis' : d.source}</p>
                <p className="card-title">{d.name}</p>
              </a>
              <div className="row-between">
                <p className="meta small">{jarsFor(d, portions)} × {d.jarMl} ml</p>
                <button className="mini-btn" aria-label={`Podmień: ${d.name}`} onClick={() => swapDish(d.id)}><Icon name="swap" size={16} /></button>
              </div>
            </div>
          ))}
        </div>

        {hero && (
          <a href={href({ name: 'cooking' })} className="btn primary mt-28">
            Plan gotowania i wekowania <Icon name="arrow" size={18} />
          </a>
        )}
        <button className="btn ghost mt-8" onClick={regenerate}><Icon name="refresh" size={18} />Wylosuj nowy plan</button>
      </main>
      <BottomNav active="plan" />
    </div>
  );
}
