'use client';
import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function Auth() {
  const [isNew, setIsNew] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMsg('');
    const creds = { email, password };
    const { data, error } = isNew
      ? await supabase.auth.signUp(creds)
      : await supabase.auth.signInWithPassword(creds);
    setBusy(false);
    if (error) setMsg(isNew ? `Não foi possível criar a conta: ${error.message}` : 'E-mail ou senha não conferem.');
    else if (isNew && !data.session) setMsg('Conta criada. Confirme pelo link enviado ao seu e-mail e entre.');
  }

  return (
    <main className="gate">
      <h1>Caixinha</h1>
      <p>As contas de vocês dois no mesmo lugar.</p>
      <form onSubmit={submit}>
        <label>E-mail<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Senha<input type="password" required minLength={8} autoComplete={isNew ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {msg && <p role="alert" className="error">{msg}</p>}
        <button className="primary" disabled={busy}>{isNew ? 'Criar conta' : 'Entrar'}</button>
      </form>
      <button className="link" onClick={() => { setIsNew(!isNew); setMsg(''); }}>
        {isNew ? 'Já tenho conta' : 'Criar minha conta'}
      </button>
    </main>
  );
}
