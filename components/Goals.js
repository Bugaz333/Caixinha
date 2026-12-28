'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { money, PERIODS } from '../lib/format';
import MoneyInput from './MoneyInput';

const GROUPS = { gasto: 'Limites de gastos', reserva: 'Metas de reserva', receita: 'Entradas' };

function Editor({ item, household, onDone }) {
  const [f, setF] = useState(item);
  const [msg, setMsg] = useState('');
  const set = (k) => (v) => setF({ ...f, [k]: v });

  async function save(extra = {}) {
    if (!f.name.trim()) return setMsg('Dê um nome.');
    const row = {
      household_id: household, name: f.name.trim(), kind: f.kind,
      goal_week: f.goal_week || null, goal_month: f.goal_month || null, goal_year: f.goal_year || null,
      ...extra,
    };
    const q = supabase.from('categories');
    const { error } = f.id ? await q.update(row).eq('id', f.id) : await q.insert(row);
    if (error) setMsg('Não salvou. Tente de novo.'); else onDone();
  }

  return (
    <form className="editor" onSubmit={(e) => { e.preventDefault(); save(); }}>
      <label>Nome<input maxLength={40} value={f.name} onChange={(e) => set('name')(e.target.value)} /></label>
      {f.kind !== 'receita' && Object.entries(PERIODS).map(([k, label]) => (
        <label key={k}>{f.kind === 'gasto' ? 'Limite' : 'Meta'} por {label.toLowerCase()}
          <MoneyInput value={f[`goal_${k}`]} onChange={set(`goal_${k}`)} />
        </label>
      ))}
      {msg && <p role="alert" className="error">{msg}</p>}
      <button className="primary">Salvar</button>
      <button type="button" className="link" onClick={onDone}>Cancelar</button>
      {f.id && <button type="button" className="link danger" onClick={() => save({ archived: true })}>Arquivar categoria</button>}
    </form>
  );
}

function PigGoals({ home, onDone }) {
  const [medium, setMedium] = useState(home.pig_medium);
  const [fat, setFat] = useState(home.pig_fat);
  const [msg, setMsg] = useState('');

  async function save(e) {
    e.preventDefault();
    if (!medium || fat <= medium) return setMsg('O valor do gordinho precisa ser maior que o do médio.');
    const { error } = await supabase.rpc('set_pig', { p_medium: medium, p_fat: fat });
    if (error) return setMsg('Não salvou. Tente de novo.');
    setMsg('Salvo.');
    onDone();
  }

  return (
    <form className="editor card" onSubmit={save}>
      <label>Fica médio a partir de<MoneyInput value={medium} onChange={setMedium} /></label>
      <label>Fica gordinho a partir de<MoneyInput value={fat} onChange={setFat} /></label>
      {msg && <p role="status">{msg}</p>}
      <button className="primary">Salvar porquinho</button>
    </form>
  );
}

export default function Goals({ categories, household, home, code, members, onChange }) {
  const [editing, setEditing] = useState(null);
  const done = () => { setEditing(null); onChange(); };

  return (
    <>
      <section>
        <h2>Porquinho</h2>
        <PigGoals home={home} onDone={onChange} />
      </section>
      {Object.entries(GROUPS).map(([kind, title]) => (
        <section key={kind}>
          <h2>{title}</h2>
          <ul className="goals">
            {categories.filter((c) => c.kind === kind && !c.archived).map((c) => (
              <li key={c.id}>
                {editing === c.id ? <Editor item={c} household={household} onDone={done} /> : (
                  <button onClick={() => setEditing(c.id)}>
                    <b>{c.name}</b>
                    <small>{kind === 'receita' ? 'Toque para editar' :
                      Object.entries(PERIODS).filter(([k]) => c[`goal_${k}`])
                        .map(([k, l]) => `${l}: ${money(c[`goal_${k}`])}`).join(', ') || 'Toque para definir'}</small>
                  </button>
                )}
              </li>
            ))}
          </ul>
          {editing === `new-${kind}`
            ? <Editor item={{ name: '', kind }} household={household} onDone={done} />
            : <button className="secondary" onClick={() => setEditing(`new-${kind}`)}>Nova categoria</button>}
        </section>
      ))}
      <section className="account">
        <h2>Conta do casal</h2>
        <p>{members.map((m) => m.display_name).join(' e ')}</p>
        {members.length < 2 && <p>Código de convite: <b className="code">{code}</b></p>}
        <button className="link" onClick={() => supabase.auth.signOut()}>Sair</button>
      </section>
    </>
  );
}
