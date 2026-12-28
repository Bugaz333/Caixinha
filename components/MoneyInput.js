import { money } from '../lib/format';

// Digita só números: 1 > R$ 0,01 ... 12345 > R$ 123,45
export default function MoneyInput({ value, onChange, ...props }) {
  return (
    <input
      {...props}
      inputMode="numeric"
      value={value ? money(value) : ''}
      placeholder="R$ 0,00"
      onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, '').slice(0, 11)))}
    />
  );
}
