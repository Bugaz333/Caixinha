import { money } from '../lib/format';

// Um gráfico por pessoa e um do casal. Os três usam a mesma escala, para dar para comparar.
export default function SpendCharts({ categories, items, members, userId }) {
  const spending = new Set(categories.filter((c) => c.kind === 'gasto').map((c) => c.id));
  const list = items.filter((t) => spending.has(t.category_id));
  const sumBy = (rows) => rows.reduce((acc, t) => ({ ...acc, [t.category_id]: (acc[t.category_id] || 0) + t.amount_cents }), {});
  const both = sumBy(list);
  const rows = categories.filter((c) => both[c.id]).sort((a, b) => both[b.id] - both[a.id]);
  const max = Math.max(1, ...Object.values(both));

  const people = [...members].sort((a, b) => (b.user_id === userId) - (a.user_id === userId));
  const charts = [
    ...people.map((m, i) => ({
      key: m.user_id, title: `Gastos de ${m.display_name}`, tone: i ? 'other' : 'me',
      data: sumBy(list.filter((t) => t.created_by === m.user_id)),
    })),
    ...(people.length > 1 ? [{ key: 'both', title: 'Gastos de nós dois', tone: 'both', data: both }] : []),
  ];

  return charts.map(({ key, title, tone, data }) => {
    const total = Object.values(data).reduce((a, v) => a + v, 0);
    return (
      <section key={key}>
        <h2>{title}</h2>
        <div className={`chart ${tone}`}>
          <strong>{money(total)}</strong>
          {total ? (
            <ul>
              {rows.filter((c) => data[c.id]).map((c) => (
                <li key={c.id}>
                  <div><span>{c.name}</span><b>{money(data[c.id])}</b></div>
                  <i style={{ width: `${(data[c.id] / max) * 100}%` }} />
                </li>
              ))}
            </ul>
          ) : <small>Nenhum gasto anotado neste período.</small>}
        </div>
      </section>
    );
  });
}
