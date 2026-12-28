'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Setup({ onDone }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');

  async function run(fn, args) {
    if (!name.trim()) return setMsg('Escreva seu nome primeiro.');
    const { error } = await supabase.rpc(fn, args);
    if (error) setMsg(error.message); else onDone();
  }

  return (
    <main className="gate">
      <h1>Quem é você?</h1>
      <label>Seu nome<input maxLength={30} value={name} onChange={(e) => setName(e.target.value)} /></label>
      <button className="primary" onClick={() => run('create_household', { p_name: name })}>Começar a conta do casal</button>
      <p>Seu amor já começou? Use o código que aparece na aba Perfil do celular dele(a).</p>
      <label>Código de convite<input value={code} maxLength={8} autoCapitalize="characters" onChange={(e) => setCode(e.target.value)} /></label>
      <button className="secondary" disabled={!code.trim()} onClick={() => run('join_household', { p_code: code, p_name: name })}>Entrar com o código</button>
      {msg && <p role="alert" className="error">{msg}</p>}
      <button className="link" onClick={() => supabase.auth.signOut()}>Sair</button>
    </main>
  );
}
