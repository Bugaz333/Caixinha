const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const money = (cents) => brl.format(cents / 100);

export const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const PERIODS = { week: 'Semana', month: 'Mês', year: 'Ano' };

// Intervalo [start, end] do período; offset 0 = atual, -1 = anterior. Semana começa na segunda.
export function range(period, offset) {
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
  if (period === 'week') {
    const monday = d - ((now.getDay() + 6) % 7) + offset * 7;
    const s = new Date(y, m, monday), e = new Date(y, m, monday + 6);
    const f = (x) => x.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '');
    return { start: iso(s), end: iso(e), label: `${f(s)} a ${f(e)}` };
  }
  if (period === 'month') {
    const s = new Date(y, m + offset, 1), e = new Date(y, m + offset + 1, 0);
    const label = s.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    return { start: iso(s), end: iso(e), label: label[0].toUpperCase() + label.slice(1) };
  }
  const year = y + offset;
  return { start: `${year}-01-01`, end: `${year}-12-31`, label: String(year) };
}
