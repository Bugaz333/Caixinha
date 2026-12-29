'use client';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

// Chave pública das notificações (a privada fica só no servidor)
const VAPID = 'BAhxkjEw5AyOb2sDizgXXSlk3_76lAW9jHYwImVAlDWuPVx0zzvacoWySt66k4WZJnFkNwukmfrM6fifTknU1gY';

const toBytes = (b64) => Uint8Array.from(atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

const HELP = {
  unsupported: 'Para receber o aviso no iPhone, adicione o app à Tela de Início e abra por lá (iOS 16.4 ou mais novo).',
  denied: 'As notificações estão bloqueadas. Libere o Caixinha nos ajustes de notificação do celular.',
};

export default function Reminder() {
  const [state, setState] = useState('loading');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return setState('unsupported');
      if (Notification.permission === 'denied') return setState('denied');
      const reg = await navigator.serviceWorker.register('/sw.js');
      const sub = await reg.pushManager.getSubscription();
      if (!sub) return setState('off');
      const { data } = await supabase.from('push_subscriptions').select('endpoint').eq('endpoint', sub.endpoint);
      setState(data?.length ? 'on' : 'off');
    })().catch(() => setState('off'));
  }, []);

  async function enable() {
    setMsg('');
    try {
      // A permissão precisa ser pedida logo no toque (exigência do iPhone)
      if ((await Notification.requestPermission()) !== 'granted') return setState(Notification.permission === 'denied' ? 'denied' : 'off');
      await navigator.serviceWorker.register('/sw.js');
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(VAPID) });
      const { keys, endpoint } = sub.toJSON();
      const { error } = await supabase.rpc('save_subscription', { p_endpoint: endpoint, p_p256dh: keys.p256dh, p_auth: keys.auth });
      if (error) throw error;
      setState('on');
    } catch {
      setMsg('Não deu para ativar. Confira a internet e tente de novo.');
    }
  }

  async function disable() {
    setMsg('');
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      const { error } = await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
      if (error) return setMsg('Não deu para desativar. Tente de novo.');
      await sub.unsubscribe();
    }
    setState('off');
  }

  if (state === 'loading') return null;
  return (
    <>
      <h2>Lembrete diário</h2>
      <div className="card">
        <p>{HELP[state] || (state === 'on' ? 'Ativado neste celular. Todo dia às 19h30.' : 'Receba um aviso às 19h30 para anotar os gastos do dia.')}</p>
        {state === 'off' && <button className="primary full" onClick={enable}>Ativar lembrete</button>}
        {state === 'on' && <button className="link" onClick={disable}>Desativar neste celular</button>}
        {msg && <p role="alert" className="error">{msg}</p>}
      </div>
    </>
  );
}
