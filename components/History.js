import { money } from '../lib/format';
import { supabase } from '../lib/supabase';

export default function History({ items, categories, members, onChange }) {
  const cat = Object.fromEntries(categories.map((c) => [c.id, c]));
  const who = Object.fromEntries(members.map((m) => [m.user_id, m.display_name]));

  async function remove(t) {
    if (!confirm(`Apagar ${money(Math.abs(t.amount_cents))} de ${cat[t.category_id]?.name}?`)) return;
    const { error } = await supabase.from('transactions').delete().eq('id', t.id);
    if (error) alert('Não apagou. Tente de novo.'); else onChange();
  }

  if (!items.length) return <p className="empty">Nada anotado neste período. Toque em “Anotar” para começar.</p>;
  return (
    <ul className="history">
      {items.map((t) => {
        const c = cat[t.category_id];
        const plus = c?.kind === 'receita';
        return (
          <li key={t.id}>
            <div>
              <b>{c?.name}{c?.kind === 'reserva' && (t.amount_cents < 0 ? ' (retirada)' : ' (guardado)')}</b>
              <small>{t.happened_on.split('-').reverse().slice(0, 2).join('/')}, {who[t.created_by]}{t.note ? `: ${t.note}` : ''}</small>
            </div>
            <span className={plus ? 'plus' : ''}>{plus ? '+ ' : ''}{money(Math.abs(t.amount_cents))}</span>
            <button onClick={() => remove(t)} aria-label="Apagar lançamento">✕</button>
          </li>
        );
      })}
    </ul>
  );
}
