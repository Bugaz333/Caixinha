import { money } from '../lib/format';

// h = altura do recorte: todos na mesma escala, para o porquinho crescer de verdade
const STAGES = {
  magro: { name: 'Magrinho', h: 660 },
  medio: { name: 'Médio', h: 680 },
  gordo: { name: 'Gordinho', h: 760 },
};

export default function Pig({ total, medium, fat }) {
  const key = total >= fat ? 'gordo' : total >= medium ? 'medio' : 'magro';
  const [from, to, nextName] = key === 'magro' ? [0, medium, 'médio'] : [medium, fat, 'gordinho'];
  const s = STAGES[key];
  return (
    <section className="pig">
      <div className="stage">
        <img key={key} src={`/porco-${key}.png`} alt={`Porquinho ${s.name.toLowerCase()}`} style={{ height: `${(s.h / 760) * 100}%` }} />
      </div>
      <p>Guardado por vocês</p>
      <strong>{money(total)}</strong>
      {key === 'gordo' ? <small>Porquinho gordinho. Vocês chegaram lá.</small> : (
        <>
          <progress max={to - from} value={Math.max(0, total - from)} aria-label={`Caminho até o porquinho ${nextName}`} />
          <small>Faltam {money(to - total)} para ele ficar {nextName}</small>
        </>
      )}
    </section>
  );
}
