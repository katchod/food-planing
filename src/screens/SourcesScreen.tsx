import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BottomNav } from '../components/ui';
import { Icon } from '../components/Icon';
import { TAG_LABEL, type Tag } from '../data/recipes';
import { hostOf } from '../lib/format';
import { supabase } from '../lib/supabase';
import { useStore } from '../lib/store';
import type { Settings, Source } from '../lib/types';

function normalizeUrl(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return u.hostname.includes('.') ? u.toString() : null;
  } catch {
    return null;
  }
}

function siteName(url: string) {
  const host = hostOf(url).split('.')[0];
  return host.charAt(0).toUpperCase() + host.slice(1);
}

/** Ask our server function for the recipe page's preview photo. Resolves to '' when there is none. */
async function fetchRecipePhoto(url: string): Promise<string> {
  try {
    const res = await fetch(`/api/og-image?url=${encodeURIComponent(url)}`);
    if (!res.ok) return '';
    const { image } = (await res.json()) as { image: string | null };
    return image ?? '';
  } catch {
    return '';
  }
}

function SourceEditor({ source, onSave, onCancel, onDelete }: { source: Source; onSave: (s: Source) => void; onCancel: () => void; onDelete: () => void }) {
  const [s, setS] = useState(source);
  const [err, setErr] = useState<string | null>(null);
  const set = (patch: Partial<Source>) => setS((p) => ({ ...p, ...patch }));

  function submit(e: FormEvent) {
    e.preventDefault();
    const url = normalizeUrl(s.url);
    if (!url) return setErr('Podaj poprawny adres strony.');
    if (!s.name.trim()) return setErr('Podaj nazwę.');
    onSave({ ...s, url, name: s.name.trim() });
  }

  const pid = `e-${source.id}`;
  return (
    <form className="editor" onSubmit={submit}>
      <div className="row-between">
        <p className="strong small-text">Edycja</p>
        <button type="button" className="icon-btn plain danger" aria-label={`Usuń: ${s.name}`} onClick={onDelete}><Icon name="trash" /></button>
      </div>
      <div className="seg" role="group" aria-label="Rodzaj">
        <button type="button" className={s.kind === 'site' ? 'active' : ''} aria-pressed={s.kind === 'site'} onClick={() => set({ kind: 'site' })}>Cała strona</button>
        <button type="button" className={s.kind === 'recipe' ? 'active' : ''} aria-pressed={s.kind === 'recipe'} onClick={() => set({ kind: 'recipe' })}>Pojedynczy przepis</button>
      </div>
      <label htmlFor={`${pid}-name`} className="field-label">Nazwa</label>
      <input id={`${pid}-name`} className="input" value={s.name} onChange={(e) => set({ name: e.target.value })} />
      <label htmlFor={`${pid}-url`} className="field-label">Adres</label>
      <input id={`${pid}-url`} className="input" value={s.url} onChange={(e) => set({ url: e.target.value })} />

      {s.kind === 'recipe' && (
        <>
          <div className="row gap-8">
            <div className="flex1">
              <label htmlFor={`${pid}-tag`} className="field-label">Rodzaj dania</label>
              <select id={`${pid}-tag`} className="input" value={s.tag ?? 'glowne'} onChange={(e) => set({ tag: e.target.value as Tag })}>
                {(Object.keys(TAG_LABEL) as Tag[]).map((t) => <option key={t} value={t}>{TAG_LABEL[t]}</option>)}
              </select>
            </div>
            <div className="flex1">
              <label htmlFor={`${pid}-min`} className="field-label">Czas (min)</label>
              <input id={`${pid}-min`} className="input" type="number" min={5} max={300} value={s.cookMinutes ?? 45} onChange={(e) => set({ cookMinutes: Number(e.target.value) || 45 })} />
            </div>
            <div className="flex1">
              <label htmlFor={`${pid}-jar`} className="field-label">Słoik</label>
              <select id={`${pid}-jar`} className="input" value={s.jarMl ?? 500} onChange={(e) => set({ jarMl: Number(e.target.value) as 400 | 500 })}>
                <option value={500}>500 ml</option>
                <option value={400}>400 ml</option>
              </select>
            </div>
          </div>
          <label htmlFor={`${pid}-ing`} className="field-label">Składniki (opcjonalnie, jeden w linii)</label>
          <textarea id={`${pid}-ing`} className="input area" rows={4} value={s.ingredients ?? ''} onChange={(e) => set({ ingredients: e.target.value })} placeholder={'Ciecierzyca 400 g\nSzpinak 200 g'} />
        </>
      )}
      {err && <p className="form-error" role="alert">{err}</p>}
      <div className="row gap-8 mt-14">
        <button type="button" className="btn secondary small flex1" onClick={onCancel}>Anuluj</button>
        <button type="submit" className="btn primary small flex1">Zapisz</button>
      </div>
    </form>
  );
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="setting-row">
      <span>{label}</span>
      <div className="row gap-4">
        <button className="icon-btn" aria-label={`${label}: mniej`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <span className="stepper-val" aria-live="polite">{value}</span>
        <button className="icon-btn" aria-label={`${label}: więcej`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  );
}

export function SourcesScreen() {
  const { data, update, regenerate, email, saveState } = useStore();
  const [newUrl, setNewUrl] = useState('');
  const [addErr, setAddErr] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Source | null>(null);

  const setSettings = (patch: Partial<Settings>) => update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));

  function add(e: FormEvent) {
    e.preventDefault();
    const url = normalizeUrl(newUrl);
    if (!url) return setAddErr('Podaj poprawny adres, np. https://jadlonomia.com');
    setAddErr(null);
    const isRecipe = new URL(url).pathname.length > 1;
    const src: Source = { id: crypto.randomUUID(), kind: isRecipe ? 'recipe' : 'site', name: isRecipe ? '' : siteName(url), url };
    setDraft(src);
    setEditing(src.id);
    setNewUrl('');
  }

  const fetching = useRef(new Set<string>());

  /** Look up a photo for a recipe link once; the result (or '' for none) is saved with the source. */
  function loadPhoto(s: Source) {
    if (s.kind !== 'recipe' || s.image !== undefined || fetching.current.has(s.id)) return;
    fetching.current.add(s.id);
    fetchRecipePhoto(s.url).then((image) => {
      fetching.current.delete(s.id);
      update((d) => ({ ...d, sources: d.sources.map((x) => (x.id === s.id && x.url === s.url ? { ...x, image } : x)) }));
    });
  }

  // Recipe links added before photos existed: look theirs up once.
  useEffect(() => {
    data.sources.forEach(loadPhoto);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.sources]);

  function saveSource(s: Source) {
    const prev = data.sources.find((x) => x.id === s.id);
    const saved = prev && prev.url !== s.url ? { ...s, image: undefined } : s;
    update((d) => ({ ...d, sources: d.sources.some((x) => x.id === s.id) ? d.sources.map((x) => (x.id === s.id ? saved : x)) : [...d.sources, saved] }));
    setEditing(null);
    setDraft(null);
  }

  function deleteSource(id: string) {
    update((d) => ({ ...d, sources: d.sources.filter((x) => x.id !== id) }));
    setEditing(null);
    setDraft(null);
  }

  const list = draft && !data.sources.some((s) => s.id === draft.id) ? [...data.sources, draft] : data.sources;
  const sites = data.sources.filter((s) => s.kind === 'site');
  const customCount = data.sources.filter((s) => s.kind === 'recipe').length;

  return (
    <div className="screen">
      <main className="content">
        <p className="eyebrow">ŹRÓDŁA PRZEPISÓW</p>
        <h1 className="title">Moje strony</h1>
        <p className="lead">Twoje ulubione strony z przepisami. Wklej link do konkretnego przepisu, a trafi do losowania planu razem z wbudowanymi daniami wegetariańskimi.</p>

        <form className="mt-20" onSubmit={add}>
          <label htmlFor="new-url" className="strong small-text">Dodaj stronę lub przepis</label>
          <div className="row gap-8 mt-8">
            <input id="new-url" className="input pill flex1 min0" type="url" inputMode="url" placeholder="https://…" value={newUrl} onChange={(e) => setNewUrl(e.target.value)} />
            <button type="submit" className="round-btn" aria-label="Dodaj"><Icon name="plus" /></button>
          </div>
          {addErr && <p className="form-error" role="alert">{addErr}</p>}
        </form>

        <div className="mt-24">
          {list.map((s) =>
            editing === s.id ? (
              <SourceEditor key={s.id} source={s} onSave={saveSource} onDelete={() => deleteSource(s.id)} onCancel={() => { setEditing(null); setDraft(null); }} />
            ) : (
              <div key={s.id} className="source-row">
                <div className="source-badge">{s.kind === 'site' ? s.name.charAt(0).toUpperCase() : <Icon name="link" />}</div>
                <div className="flex1 min0">
                  <p className="strong">{s.name}</p>
                  <p className="meta small ellipsis">{s.kind === 'site' ? `Cała strona · ${hostOf(s.url)}` : `Pojedynczy przepis · ${hostOf(s.url)}`}</p>
                </div>
                <a className="icon-btn plain" href={s.url} target="_blank" rel="noreferrer" aria-label={`Otwórz ${s.name}`}><Icon name="external" /></a>
                <button className="icon-btn plain" aria-label={`Edytuj ${s.name}`} onClick={() => { setDraft(null); setEditing(s.id); }}><Icon name="edit" /></button>
              </div>
            ),
          )}
        </div>
        {sites.length > 0 && customCount === 0 && (
          <p className="meta small mt-10">Wskazówka: otwórz stronę, znajdź przepis, który lubisz, i wklej tu jego link.</p>
        )}

        <h2 className="h3 mt-32">Ustawienia planu</h2>
        <div className="mt-8">
          <Stepper label="Dań na tydzień" value={data.settings.dishesPerWeek} min={1} max={7} onChange={(n) => setSettings({ dishesPerWeek: n })} />
          <Stepper label="Porcji z jednego dania" value={data.settings.portions} min={2} max={16} onChange={(n) => setSettings({ portions: n })} />
          <label htmlFor="prefs" className="strong small-text block mt-16">Czego unikać?</label>
          <textarea id="prefs" className="input area mt-8" rows={2} placeholder="np. bez grzybów, mniej ostro" value={data.settings.avoid} onChange={(e) => setSettings({ avoid: e.target.value })} />
          <button className="btn secondary mt-12" onClick={regenerate}><Icon name="refresh" size={18} />Ułóż plan od nowa z tymi ustawieniami</button>
        </div>

        <h2 className="h3 mt-32">Konto</h2>
        <div className="setting-row">
          <span className="ellipsis min0">{email}</span>
          <button className="btn secondary small" onClick={() => supabase.auth.signOut()}><Icon name="logout" size={16} />Wyloguj</button>
        </div>
        <p className="meta small mt-8" role="status">
          {saveState === 'saving' ? 'Zapisywanie…' : saveState === 'error' ? 'Nie udało się zapisać zmian. Sprawdź połączenie.' : 'Wszystkie zmiany zapisane.'}
        </p>
      </main>
      <BottomNav active="sources" />
    </div>
  );
}
