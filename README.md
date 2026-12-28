# Caixinha: finanças do casal

## 1. Banco de dados (Supabase)
1. Crie uma conta em https://supabase.com e um projeto novo (região São Paulo).
2. Abra **SQL Editor > New query**, cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
   Depois faça o mesmo com `supabase/porquinho.sql` (é o que faz o porquinho mudar).
   Por último, rode `supabase/apelido.sql` (permite mudar o apelido).
3. Em **Authentication**, nas opções do provedor de e-mail, desative **Confirm email**.
4. Copie a **URL do projeto** e a chave **anon** ou **publishable** (botão Connect ou Settings > API Keys).
   Nunca use a chave `service_role` / `secret` no app.

## 2. Publicar (GitHub + Vercel)
1. Crie um repositório **privado** no GitHub e envie os arquivos desta pasta.
2. Na Vercel: **Add New > Project**, importe o repositório.
3. Em **Environment Variables**, adicione:
   - `NEXT_PUBLIC_SUPABASE_URL` = URL do projeto
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = chave anon/publishable
4. Clique em **Deploy**.

## 3. Primeiro acesso
1. Você: abra o link, **Criar minha conta**, informe seu nome e **Começar a conta do casal**.
2. Na aba **Perfil**, copie o código de convite.
3. Sua esposa: cria a conta dela e usa **Entrar com o código**.
4. Com os dois dentro, desative no Supabase a opção **Allow new users to sign up** (Authentication).

## 4. Instalar no celular
- iPhone (Safari): Compartilhar > Adicionar à Tela de Início.
- Android (Chrome): menu ⋮ > Instalar app (ou Adicionar à tela inicial).

## Bom saber
- No plano grátis, o Supabase pausa projetos com pouca atividade por 7 dias.
  Usando o app com frequência isso não deve ocorrer; se ocorrer, reative no painel (Resume project).
- O app precisa de internet.
- A semana vai de segunda a domingo. Cada meta (semana, mês, ano) é definida separadamente.

## Rodar no computador (opcional)
Copie `.env.example` para `.env.local`, preencha, e rode `npm install && npm run dev`.
