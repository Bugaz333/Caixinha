'use client';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { iso } from '../lib/format';
import MoneyInput from './MoneyInput';

const TYPES = { gasto: 'Gasto', reserva: 'Guardar', receita: 'Entrada' };

export default function EntryForm({ categories, household, onClose, onSaved }) {
  const ref = useRef(null);
  const [kind, setKind] = useState('gasto');
  const [amount, setAmount] = useState(0);
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(iso(new Date()));
  const [note, setNote] = useState('');
  const [withdraw, setWithdraw] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { ref.current.showModal(); }, []);
  const options = categories.filter((c) => c.kind === kind && !c.archived);

  async function save(e) {
    e.preventDefault();
    if (!amount) return setMsg('Digite o valor.');
    if (!categoryId) return setMsg('Escolha a categoria.');
    setBusy(true);
    const { error } = await supabase.from('transactions').insert({
      household_id: household,
      category_id: categoryId,
      amount_cents: kind === 'reserva' && withdraw ? -amount : amount,
      happened_on: date,
      note: note.trim() || null,
    });
    setBusy(false);
    if (error) setMsg('Não salvou. Confira a internet e tente de novo.');
    else onSaved();
  }

  return (
    <dialog ref={ref} onClose={onClose} aria-label="Anotar">
      <form onSubmit={save}>
        <div className="tabs">
          {Object.entries(TYPES).map(([k, label]) => (
            <button type="button" key={k} aria-pressed={kind === k} onClick={() => { setKind(k); setCategoryId(''); }}>{label}</button>
          ))}
        </div>
        <label>Valor<MoneyInput className="big" autoFocus value={amount} onChange={setAmount} /></label>
        <div className="chips" role="group" aria-label="Categoria">
          {options.map((c) => (
            <button type="button" key={c.id} aria-pressed={categoryId === c.id} onClick={() => setCategoryId(c.id)}>{c.name}</button>
          ))}
        </div>
        {kind === 'reserva' && (
          <label className="check"><input type="checkbox" checked={withdraw} onChange={(e) => setWithdraw(e.target.checked)} />Retirar da reserva</label>
        )}
        <label>Data<input type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label>Observação (opcional)<input maxLength={140} value={note} onChange={(e) => setNote(e.target.value)} /></label>
        {msg && <p role="alert" className="error">{msg}</p>}
        <button className="primary" disabled={busy}>Salvar</button>
        <button type="button" className="link" onClick={() => ref.current.close()}>Cancelar</button>
      </form>
    </dialog>
  );
}
