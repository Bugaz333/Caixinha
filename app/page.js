'use client';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { PERIODS, range } from '../lib/format';
import Auth from '../components/Auth';
import Setup from '../components/Setup';
import Summary from '../components/Summary';
import History from '../components/History';
import Goals from '../components/Goals';
import Profile from '../components/Profile';
import EntryForm from '../components/EntryForm';

const TABS = { summary: 'Resumo', history: 'Extrato', goals: 'Metas', profile: 'Perfil' };

async function fetchItems(start, end) {
  const all = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from('transactions').select('*')
      .gte('happened_on', start).lte('happened_on', end)
      .order('happened_on', { ascending: false }).order('created_at', { ascending: false }).order('id')
      .range(from, from + 999);
    if (error) throw error;
    all.push(...data);
    if (data.length < 1000) return all;
  }
}

export default function Page() {
  const [session, setSession] = useState(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return <p className="empty">Carregando…</p>;
  if (!session) return <Auth />;
  return <Home key={session.user.id} userId={session.user.id} />;
}

function Home({ userId }) {
  const [tab, setTab] = useState('summary');
  const [period, setPeriod] = useState('month');
  const [offset, setOffset] = useState(0);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [adding, setAdding] = useState(false);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const { start, end, label } = range(period, offset);

  // Ao voltar para o app, busca o que a outra pessoa anotou
  useEffect(() => {
    const onShow = () => document.visibilityState === 'visible' && reload();
    document.addEventListener('visibilitychange', onShow);
    return () => document.removeEventListener('visibilitychange', onShow);
  }, [reload]);

  useEffect(() => {
    let stale = false;
    (async () => {
      const [m, h, c, r, items] = await Promise.all([
        supabase.from('members').select('*'),
        supabase.from('households').select('*').maybeSingle(),
        supabase.from('categories').select('*').order('created_at').order('name'),
        supabase.from('reserve_totals').select('*'),
        fetchItems(start, end),
      ]);
      const error = m.error || h.error || c.error || r.error;
      if (error) throw error;
      if (stale) return;
      setFailed(false);
      setData({
        key: start + end, members: m.data, household: h.data, categories: c.data, items,
        totals: Object.fromEntries(r.data.map((x) => [x.category_id, x.total_cents])),
      });
    })().catch(() => !stale && setFailed(true));
    return () => { stale = true; };
  }, [start, end, version]);

  if (failed) return <main className="gate"><p>Não deu para carregar. Confira a internet.</p><button className="primary" onClick={reload}>Tentar de novo</button></main>;
  if (!data) return <p className="empty">Carregando…</p>;
  if (!data.members.some((x) => x.user_id === userId)) return <Setup onDone={reload} />;

  const ready = data.key === start + end;
  return (
    <main>
      {(tab === 'summary' || tab === 'history') && (
        <header>
          <div className="tabs">
            {Object.entries(PERIODS).map(([k, l]) => (
              <button key={k} aria-pressed={period === k} onClick={() => { setPeriod(k); setOffset(0); }}>{l}</button>
            ))}
          </div>
          <div className="stepper">
            <button aria-label="Período anterior" onClick={() => setOffset(offset - 1)}>‹</button>
            <span>{label}</span>
            <button aria-label="Próximo período" onClick={() => setOffset(offset + 1)}>›</button>
          </div>
        </header>
      )}

      {tab === 'profile'
        ? <Profile members={data.members} userId={userId} code={data.household.invite_code} onChange={reload} />
        : tab === 'goals'
        ? <Goals categories={data.categories} household={data.household.id} home={data.household} onChange={reload} />
        : !ready ? <p className="empty">Carregando…</p>
        : tab === 'summary' ? <Summary period={period} categories={data.categories} items={data.items} totals={data.totals} household={data.household} members={data.members} userId={userId} />
        : <History items={data.items} categories={data.categories} members={data.members} onChange={reload} />}

      {tab !== 'profile' && <button className="fab" onClick={() => setAdding(true)}>Anotar</button>}
      <nav>
        {Object.entries(TABS).map(([k, l]) => (
          <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => setTab(k)}>{l}</button>
        ))}
      </nav>
      {adding && <EntryForm categories={data.categories} household={data.household.id} onClose={() => setAdding(false)} onSaved={() => { setAdding(false); reload(); }} />}
    </main>
  );
}
