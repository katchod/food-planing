import { useState, type FormEvent } from 'react';
import { Icon } from '../components/Icon';
import { authErrorMessage, supabase, supabaseConfigured } from '../lib/supabase';

export function Login() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) setError(authErrorMessage(error.message));
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin + window.location.pathname },
        });
        if (error) setError(authErrorMessage(error.message));
        else if (!data.session) setNotice('Sprawdź skrzynkę i kliknij link, żeby potwierdzić konto.');
      }
    } catch {
      setError('Brak połączenia z serwerem. Spróbuj ponownie.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="screen login">
      <div className="login-tiles" aria-hidden="true">
        <div className="tile" style={{ gridRow: 'span 2', background: '#E9E4DA', color: '#8A8276' }}><Icon name="jar" size={40} strokeWidth={1.5} /></div>
        <div className="tile" style={{ background: '#E4E8DF', color: '#6F7A69' }}><Icon name="pot" size={32} strokeWidth={1.5} /></div>
        <div className="tile" style={{ background: '#EFE1D4', color: '#8C7563' }}><Icon name="heart" size={32} strokeWidth={1.5} /></div>
      </div>

      <div className="login-body">
        <div className="brand">
          <Icon name="jar" size={22} />
          <span>Słoikowy Plan</span>
        </div>
        <h1 className="login-title">Jedno gotowanie.<br />Cały tydzień w słoikach.</h1>
        <p className="lead">Wegetariański plan dań na cały tydzień, co tydzień.</p>

        {!supabaseConfigured && (
          <p className="alert" role="alert">Brak konfiguracji Supabase. Uzupełnij plik <code>.env.local</code> (zobacz README).</p>
        )}

        <form className="stack" onSubmit={submit}>
          <label htmlFor="email" className="sr-only">E-mail</label>
          <input id="email" className="input pill" type="email" autoComplete="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label htmlFor="password" className="sr-only">Hasło</label>
          <input id="password" className="input pill" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder="Hasło (min. 6 znaków)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          {error && <p className="form-error" role="alert">{error}</p>}
          {notice && <p className="form-notice" role="status">{notice}</p>}
          <button className="btn primary" type="submit" disabled={busy}>
            {busy ? 'Chwileczkę…' : mode === 'login' ? 'Zaloguj się' : 'Załóż konto'}
          </button>
        </form>
        <p className="switch">
          {mode === 'login' ? 'Nie masz konta? ' : 'Masz już konto? '}
          <button type="button" className="link-btn" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(null); setNotice(null); }}>
            {mode === 'login' ? 'Zarejestruj się' : 'Zaloguj się'}
          </button>
        </p>
      </div>
    </div>
  );
}
