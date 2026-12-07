# FitMais MVP

SaaS de gestão operacional em tempo real para salões de musculação, substituindo fichas de papel por uma interface **Desktop (ADM / Recepção)** e uma interface **Tablet touch-first (Treinador)** conectadas via **Supabase Realtime** (com suporte a **PWA** e **Modo Demo local**).

---

## Funcionalidades Implementadas

- **Regras de Negócio:**
  - **Limite rígido de 4 alunos simultâneos por treinador**, garantido via Trigger PostgreSQL (`trg_limite_alunos_treinador`) e refletido visualmente nos cards da recepção.
  - **Sugestão automática da divisão do dia** (`A -> B -> C -> A`) com base na última sessão finalizada do aluno.
  - **Treino customizado na hora pelo treinador** (avulso apenas para o dia ou salvo como nova divisão na ficha fixa).
  - **Alerta visual de restrições médicas** quando `observacoes_medicas` estiver preenchido.
- **Visão ADM / Recepção (`/adm`):**
  - Dashboard em tempo real com lotação dos treinadores em turno (`0/4` a `4/4`) e check-in rápido.
  - CRUD completo de **Alunos**, **Treinadores** (controle de turno), **Equipamentos** e **Gestão de Fichas** (com duplicação entre alunos).
- **Visão Tablet Treinador (`/treinador`):**
  - Grid `2x2` (até 4 alunos ativos) atualizado em tempo real.
  - Tela de execução touch-first (`min-h-[48px]`) com ajuste rápido de carga (`-` / `+`), histórico das últimas 10 sessões e finalização de treino.

---

## Como Rodar Localmente

### 1. Instalar dependências e iniciar (Modo Demo imediato)
```bash
npm install
npm run dev
```
Se o arquivo `.env` ainda não estiver configurado, o aplicativo abre automaticamente com o **Modo Demo Local**, permitindo testar tanto a visão da Recepção quanto a dos Treinadores com dados pré-carregados em `localStorage`.

### 2. Conectar ao Supabase (Produção / Homologação)
1. Crie um projeto no [Supabase](https://supabase.com).
2. No **SQL Editor** do Supabase, execute todas as migrations em ordem:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_bike_sessions.sql`
   - `supabase/migrations/003_ficha_6_semanas.sql`
   - `supabase/migrations/004_configuracoes_e_agenda_bike.sql`
   - `supabase/migrations/005_bike_horario_treinador.sql`
   - `supabase/migrations/006_security_auth_and_reset.sql`
   - `supabase/migrations/007_relatorios_status_log.sql`
   - `supabase/migrations/008_perfil_avatar_e_email_tokens.sql`
   - `supabase/migrations/009_perfis_telefone.sql`
   - `supabase/seed.sql` (dados iniciais de equipamentos, perfis e alunos)
3. Para **cadastro de usuários, troca de e-mail por token e reset de senha (Twilio SendGrid)**, configure os secrets e faça deploy das Edge Functions:
```bash
supabase secrets set TWILIO_SENDGRID_API_KEY=SG.sua-chave-aqui EMAIL_FROM=no-reply@sua-academia.com APP_URL=https://seu-dominio.com
supabase functions deploy admin-create-user
supabase functions deploy password-reset --no-verify-jwt
supabase functions deploy email-change
```
4. Copie `.env.example` para `.env` e preencha suas credenciais:
```bash
cp .env.example .env
```
```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-anon-key-aqui
```
4. Reinicie o servidor de desenvolvimento (`npm run dev`).

---

## Scripts Disponíveis

- `npm run dev`: inicia o servidor Vite em modo desenvolvimento.
- `npm run typecheck`: valida a tipagem TypeScript (`tsc --noEmit`).
- `npm run build`: gera o build de produção + arquivos PWA em `dist/`.
- `npm run preview`: pré-visualiza o build de produção localmente.
