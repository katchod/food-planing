import { useState } from 'react';
import type { Recipe } from '../data/recipes';
import type { Route } from '../lib/router';
import { href } from '../lib/router';
import { Icon } from './Icon';

const TILES = [
  ['#E9E4DA', '#8A8276'],
  ['#E4E8DF', '#6F7A69'],
  ['#EFE1D4', '#8C7563'],
  ['#EDE3DF', '#8A706A'],
  ['#E6E2EA', '#766F80'],
  ['#E2E8E8', '#5F7676'],
];

function tileColors(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return TILES[h % TILES.length];
}

/** Dish photo; falls back to a coloured tile with a jar when there is no photo or it fails to load. */
export function DishTile({ recipe, height, radius = 16, children }: { recipe: Recipe; height: number; radius?: number; children?: React.ReactNode }) {
  const [bg, fg] = tileColors(recipe.id);
  const [failed, setFailed] = useState(false);
  const photo = recipe.image && !failed ? recipe.image : null;
  return (
    <div className="tile" style={{ height, borderRadius: radius, background: bg, color: fg }}>
      {photo ? (
        <img className="tile-photo" src={photo} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />
      ) : (
        <Icon name="jar" size={Math.min(40, height / 4)} strokeWidth={1.5} />
      )}
      {children}
    </div>
  );
}

const NAV: { route: Route['name']; label: string; icon: string }[] = [
  { route: 'plan', label: 'Plan', icon: 'calendar' },
  { route: 'cooking', label: 'Gotowanie', icon: 'pot' },
  { route: 'favorites', label: 'Ulubione', icon: 'heart' },
  { route: 'sources', label: 'Moje strony', icon: 'globe' },
];

export function BottomNav({ active }: { active: Route['name'] }) {
  return (
    <nav className="bottom-nav" aria-label="Nawigacja główna">
      {NAV.map((n) => (
        <a key={n.route} href={href({ name: n.route } as Route)} className={n.route === active ? 'active' : ''} aria-current={n.route === active ? 'page' : undefined}>
          <Icon name={n.icon} size={22} />
          {n.label}
        </a>
      ))}
    </nav>
  );
}

export function Stars({ value, size = 20 }: { value: number; size?: number }) {
  return (
    <span className="stars" role="img" aria-label={`Ocena: ${value} na 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name="star" size={size} filled={i <= value} strokeWidth={1.5} />
      ))}
    </span>
  );
}
