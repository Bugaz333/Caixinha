import { money } from '../lib/format';
import Pig from './Pig';
import SpendCharts from './SpendCharts';

export default function Summary({ period, categories, items, totals, household, members, userId }) {
  const goalKey = `goal_${period}`;
  const spent = {};
  for (const t of items) spent[t.category_id] = (spent[t.category_id] || 0) + t.amount_cents;
  const sum = (kind) => categories.filter((c) => c.kind === kind).reduce((a, c) => a + (spent[c.id] || 0), 0);
  const [income, out, saved] = [sum('receita'), sum('gasto'), sum('reserva')];
  const visible = (kind) => categories.filter((c) => c.kind === kind && (!c.archived || spent[c.id] || totals[c.id]));

  const total = Object.values(totals).reduce((a, v) => a + Number(v), 0);

  return (
    <>
      <Pig total={total} medium={household.pig_medium} fat={household.pig_fat} />

      <section className="balance">
        <p>Saldo do período</p>
        <strong className={income - out - saved < 0 ? 'neg' : ''}>{money(income - out - saved)}</strong>
        <dl>
          <div><dt>Entrou</dt><dd>{money(income)}</dd></div>
          <div><dt>Gastamos</dt><dd>{money(out)}</dd></div>
          <div><dt>Guardamos</dt><dd>{money(saved)}</dd></div>
        </dl>
      </section>

      <SpendCharts categories={categories} items={items} members={members} userId={userId} />

      <h2>Reservas</h2>
      <ul className="limits">
        {visible('reserva').map((c) => {
          const v = spent[c.id] || 0, goal = c[goalKey];
          return (
            <li key={c.id}>
              <div><b>{c.name}</b><span>{money(v)}{goal ? ` de ${money(goal)}` : ''}</span></div>
              {goal ? <progress max={goal} value={Math.max(0, v)} aria-label={c.name} /> : null}
              <small>Total guardado: {money(totals[c.id] || 0)}</small>
            </li>
          );
        })}
      </ul>

      <h2>Limites de gastos</h2>
      <ul className="limits">
        {visible('gasto').map((c) => {
          const v = spent[c.id] || 0, goal = c[goalKey];
          const ratio = goal ? v / goal : 0;
          const state = ratio > 1 ? 'over' : ratio >= 0.8 ? 'near' : '';
          return (
            <li key={c.id} className={state}>
              <div><b>{c.name}</b><span>{money(v)}{goal ? ` de ${money(goal)}` : ''}</span></div>
              {goal ? (
                <>
                  <progress max={goal} value={v} aria-label={c.name} />
                  <small>{ratio > 1 ? `Passou ${money(v - goal)}` : `Restam ${money(goal - v)}`}</small>
                </>
              ) : <small>Sem limite definido. Crie na aba Metas.</small>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
