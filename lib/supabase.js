import { createClient } from '@supabase/supabase-js';

// Endereço e chave "publishable" são públicos por natureza (vão para o navegador).
// Quem protege os dados são as regras de acesso (RLS) do banco.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ubuujydgftegiglawnva.supabase.co';
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_a1RLeUudlgHoCztDUrVLUQ_eR52frgI';

export const supabase = createClient(url, key);
