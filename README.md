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
2. No **SQL Editor** do Supabase, execute na ordem:
   - `supabase/migrations/001_initial_schema.sql` (tabelas, trigger de limite, Realtime e políticas RLS)
   - `supabase/seed.sql` (dados iniciais de equipamentos, perfis e alunos)
3. Copie `.env.example` para `.env` e preencha suas credenciais:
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
