import { DishTile } from '../components/ui';
import { Icon } from '../components/Icon';
import { DAY_LONG, formatDuration, formatQty, hostOf } from '../lib/format';
import { jarsFor } from '../lib/plan';
import { go, href } from '../lib/router';
import { useStore } from '../lib/store';

export function DishScreen({ id }: { id: string }) {
  const { data, recipeById, update, swapDish } = useStore();
  const recipe = recipeById(id);

  if (!recipe) {
    return (
      <div className="screen">
        <main className="content">
          <p>Nie znaleziono tego dania.</p>
          <a className="btn secondary mt-12" href={href({ name: 'plan' })}>Wróć do planu</a>
        </main>
      </div>
    );
  }

  const { portions } = data.settings;
  const factor = portions / recipe.baseServings;
  const dayIndex = data.plan?.dishIds.indexOf(recipe.id) ?? -1;
  const fav = data.favorites.includes(recipe.id);
  const rating = data.ratings[recipe.id] ?? 0;
  const eaten = data.eaten[recipe.id] ?? 0;

  const setRating = (n: number) =>
    update((d) => ({ ...d, ratings: { ...d.ratings, [recipe.id]: n }, toRate: d.toRate.filter((x) => x !== recipe.id) }));
  const toggleFav = () =>
    update((d) => ({ ...d, favorites: fav ? d.favorites.filter((x) => x !== recipe.id) : [...d.favorites, recipe.id] }));
  const swap = () => {
    const next = swapDish(recipe.id);
    if (next) go({ name: 'dish', id: next });
  };

  return (
    <div className="screen">
      <main className="content flush">
        <div className="hero">
          <DishTile recipe={recipe} height={320} radius={0} />
          <a href={href({ name: 'plan' })} className="icon-btn float left" aria-label="Wróć do planu"><Icon name="back" /></a>
          <button className={`icon-btn float right ${fav ? 'on' : ''}`} aria-label={fav ? 'Usuń z ulubionych' : 'Dodaj do ulubionych'} aria-pressed={fav} onClick={toggleFav}>
            <Icon name="heart" filled={fav} />
          </button>
        </div>

        <div className="pad">
          <p className="meta">
            {dayIndex >= 0 ? `${DAY_LONG[dayIndex]} · ` : ''}
            {recipe.custom ? hostOf(recipe.source) : recipe.source}
          </p>
          <h1 className="dish-title">{recipe.name}</h1>

          <div className="row gap-10 mt-14">
            <div className="stars" role="group" aria-label="Twoja ocena">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} className="star-btn" aria-label={`${n} na 5`} aria-pressed={rating === n} onClick={() => setRating(n)}>
                  <Icon name="star" filled={n <= rating} strokeWidth={1.5} />
                </button>
              ))}
            </div>
            <span className="meta">{eaten ? `Jedliście ${eaten} ${eaten === 1 ? 'raz' : 'razy'}` : 'Jeszcze nie jedliście'}</span>
          </div>

          <div className="facts mt-22">
            <div className="fact"><Icon name="jar" /><p className="fact-num">{jarsFor(recipe, portions)} × {recipe.jarMl} ml</p><p className="meta small">słoiki</p></div>
            <div className="fact"><Icon name="people" /><p className="fact-num">{portions} porcji</p><p className="meta small">po przeliczeniu</p></div>
            <div className="fact"><Icon name="clock" /><p className="fact-num">{formatDuration(recipe.cookMinutes)}</p><p className="meta small">gotowania</p></div>
          </div>

          {recipe.ingredients.length > 0 && (
            <>
              <h2 className="h3 mt-30">Składniki <span className="muted">· {recipe.custom ? 'z przepisu' : `${portions} porcji`}</span></h2>
              <ul className="ingredients">
                {recipe.ingredients.map((i) => (
                  <li key={i.name}><span>{i.name}</span><span className="muted">{formatQty(i, factor)}</span></li>
                ))}
              </ul>
            </>
          )}

          {recipe.steps.length > 0 && (
            <>
              <h2 className="h3 mt-30">Przygotowanie</h2>
              <ol className="steps">
                {recipe.steps.map((s) => <li key={s}>{s}</li>)}
              </ol>
            </>
          )}

          {recipe.tip && (
            <div className="note mt-22"><Icon name="info" /><p>{recipe.tip}</p></div>
          )}
          <div className="note mt-12">
            <Icon name="shield" />
            <p>Pasteryzuj 20 min w garnku. Trzymaj słoiki w lodówce i zjedz w ciągu 4–5 dni. Dania na koniec tygodnia możesz zamrozić (zostaw 2–3 cm wolnego miejsca w słoiku).</p>
          </div>

          <div className="row gap-8 mt-24">
            {dayIndex >= 0 && (
              <button className="btn secondary flex1" onClick={swap}><Icon name="swap" size={18} />Podmień</button>
            )}
            {recipe.url && (
              <a className="btn primary flex1" href={recipe.url} target="_blank" rel="noreferrer">
                Pełny przepis <Icon name="external" size={16} />
              </a>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
