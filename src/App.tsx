import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { StoreProvider } from './lib/store';
import { useRoute } from './lib/router';
import { Login } from './screens/Login';
import { PlanScreen } from './screens/PlanScreen';
import { DishScreen } from './screens/DishScreen';
import { CookingScreen } from './screens/CookingScreen';
import { FavoritesScreen } from './screens/FavoritesScreen';
import { SourcesScreen } from './screens/SourcesScreen';

function Screens() {
  const route = useRoute();
  switch (route.name) {
    case 'dish':
      return <DishScreen id={route.id} />;
    case 'cooking':
      return <CookingScreen />;
    case 'favorites':
      return <FavoritesScreen />;
    case 'sources':
      return <SourcesScreen />;
    default:
      return <PlanScreen />;
  }
}

export function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <div className="center-msg">Wczytywanie…</div>;
  if (!session) return <Login />;
  return (
    <StoreProvider key={session.user.id} userId={session.user.id} email={session.user.email ?? ''}>
      <Screens />
    </StoreProvider>
  );
}
