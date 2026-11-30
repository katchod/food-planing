import { useEffect, useState } from 'react';

export type Route =
  | { name: 'plan' }
  | { name: 'dish'; id: string }
  | { name: 'cooking' }
  | { name: 'favorites' }
  | { name: 'sources' };

export function parse(hash: string): Route {
  const [, name, id] = hash.replace(/^#/, '').split('/');
  if (name === 'dish' && id) return { name: 'dish', id: decodeURIComponent(id) };
  if (name === 'cooking' || name === 'favorites' || name === 'sources') return { name };
  return { name: 'plan' };
}

export function href(r: Route): string {
  return r.name === 'dish' ? `#/dish/${encodeURIComponent(r.id)}` : `#/${r.name}`;
}

export function go(r: Route) {
  window.location.hash = href(r);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(window.location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parse(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
