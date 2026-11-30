import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseConfigured = Boolean(url && anonKey);

export const supabase = createClient(url ?? 'http://localhost', anonKey ?? 'missing-key');

/** Turn Supabase auth errors into Polish messages for the login screen. */
export function authErrorMessage(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Nieprawidłowy e-mail lub hasło.';
  if (m.includes('already registered')) return 'Konto z tym adresem już istnieje. Zaloguj się.';
  if (m.includes('email not confirmed')) return 'Potwierdź adres e-mail, klikając link z wiadomości.';
  if (m.includes('password')) return 'Hasło musi mieć co najmniej 6 znaków.';
  if (m.includes('email')) return 'Podaj poprawny adres e-mail.';
  return 'Coś poszło nie tak. Spróbuj ponownie.';
}
