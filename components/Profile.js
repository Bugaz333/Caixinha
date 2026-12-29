'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';
import Reminder from './Reminder';

export default function Profile({ members, userId, code, onChange }) {
  const me = members.find((m) => m.user_id === userId);
  const partner = members.find((m) => m.user_id !== userId);
  const [name, setName] = useState(me.display_name);
  const [msg, setMsg] = useState('');

  async function save(e) {
    e.preventDefault();
    if (!name.trim()) return setMsg('Escreva um apelido.');
    const { error } = await supabase.rpc('set_name', { p_name: name });
    if (error) return setMsg('Não salvou. Confira a internet e tente de novo.');
    setMsg('Apelido salvo.');
    onChange();
  }

  return (
    <>
      <h2>Perfil</h2>
      <form className="card" onSubmit={save}>
        <label>Seu apelido<input maxLength={30} value={name} onChange={(e) => { setName(e.target.value); setMsg(''); }} /></label>
        {msg && <p role="status">{msg}</p>}
        <button className="primary">Salvar apelido</button>
      </form>

      <Reminder />

      <h2>Conta do casal</h2>
      <div className="card">
        {partner
          ? <p>Você divide esta conta com {partner.display_name}.</p>
          : <p>Código de convite: <b className="code">{code}</b></p>}
      </div>

      <button className="secondary logout" onClick={() => supabase.auth.signOut()}>Sair do app</button>
    </>
  );
}
