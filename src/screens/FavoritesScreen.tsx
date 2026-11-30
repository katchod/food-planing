import { useState } from 'react';
import { BottomNav, DishTile } from '../components/ui';
import { Icon } from '../components/Icon';
import { TAG_LABEL, type Tag } from '../data/recipes';
import { href } from '../lib/router';
import { useStore } from '../lib/store';

type Filter = 'all' | Tag;

export function FavoritesScreen() {
  const { data, recipes, recipeById, update } = useStore();
  const [filter, setFilter] = useState<Filter>('all');

  const toRate = data.toRate.map(recipeById).filter(Boolean);
  const rateNext = toRate[0];
  const ratedCount = Object.keys(data.ratings).length;

  const liked = recipes.filter((r) => data.favorites.includes(r.id) || (data.ratings[r.id] ?? 0) >= 4);
  const shown = liked.filter((r) => filter === 'all' || r.tags.includes(filter));

  const rate = (id: string, n: number) =>
    update((d) => ({ ...d, ratings: { ...d.ratings, [id]: n }, toRate: d.toRate.filter((x) => x !== id) }));
  const unfav = (id: string) => update((d) => ({ ...d, favorites: d.favorites.filter((x) => x !== id) }));

  return (
    <div className="screen">
      <main className="content">
        <p className="eyebrow">{data.favorites.length} ULUBIONYCH · {ratedCount} OCEN</p>
        <h1 className="title">Ulubione</h1>
        <p className="lead">Dania z oceną 4–5 wracają częściej, a te z 1–2 przestajemy proponować.</p>

        {rateNext && (
          <div className="rate-card mt-22">
            <p className="kicker">DO OCENY Z ZESZŁEGO TYGODNIA</p>
            <div className="row gap-12 mt-12">
              <div style={{ width: 56, flex: '0 0 auto' }}><DishTile recipe={rateNext} height={56} radius={14} /></div>
              <div className="min0">
                <p className="strong">{rateNext.name}</p>
                <p className="meta small">{rateNext.custom ? 'Twój przepis' : rateNext.source}</p>
              </div>
            </div>
            <div className="rate-row mt-12" role="group" aria-label={`Oceń: ${rateNext.name}`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} className="rate-btn" aria-label={`${n} na 5`} onClick={() => rate(rateNext.id, n)}>
                  <Icon name="star" filled={false} strokeWidth={1.5} />
                  <span>{n}</span>
                </button>
              ))}
            </div>
            {toRate.length > 1 && <p className="meta small center mt-10">Jeszcze {toRate.length - 1} do oceny</p>}
          </div>
        )}

        <div className="chips mt-24" role="group" aria-label="Filtr">
          {(['all', 'zupa', 'glowne', 'straczki'] as Filter[]).map((f) => (
            <button key={f} className={`chip ${filter === f ? 'active' : ''}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === 'all' ? 'Wszystkie' : TAG_LABEL[f]}
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <p className="empty mt-18">Tu pojawią się dania, które polubisz (serduszko) albo ocenisz na 4–5 gwiazdek.</p>
        ) : (
          <div className="grid2 mt-18">
            {shown.map((r) => {
              const rating = data.ratings[r.id];
              const eaten = data.eaten[r.id] ?? 0;
              const fav = data.favorites.includes(r.id);
              return (
                <div key={r.id} className="fav-card">
                  <a href={href({ name: 'dish', id: r.id })} className="block">
                    <DishTile recipe={r} height={150} />
                    <p className="card-title mt-10">{r.name}</p>
                    <p className="meta small">
                      {rating ? `${rating},0 ★` : 'bez oceny'}{eaten ? ` · ${eaten} ${eaten === 1 ? 'raz' : 'razy'}` : ''}
                    </p>
                  </a>
                  {fav && (
                    <button className="fav-badge" aria-label={`Usuń z ulubionych: ${r.name}`} onClick={() => unfav(r.id)}>
                      <Icon name="heart" size={16} filled />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
      <BottomNav active="favorites" />
    </div>
  );
}
