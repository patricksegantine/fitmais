# FitMais MVP — Especificação Técnica & Instruções para Agente Autônomo

> **Objetivo deste documento:** Servir como prompt mestre / especificação executável para desenvolvimento autônomo do MVP **FitMais** (SaaS de gestão operacional de salão de musculação) utilizando **React + TypeScript + Tailwind CSS** no Frontend, **Supabase (PostgreSQL + Realtime + Auth)** no Backend, com versionamento contínuo no **GitHub**.

---

## 1. Contexto e Problema Resolvido

A academia **FitMais** opera atualmente com fichas de papel:
1. O aluno chega à recepção, que verifica visualmente qual treinador está livre (máximo de **4 alunos simultâneos por treinador**) e anota o nome do treinador na ficha.
2. O aluno entrega a ficha ao treinador, que identifica a divisão do dia (`A`, `B`, `C`, etc.), prepara os equipamentos e acompanha a execução.
3. Ao final, o treinador devolve a ficha e o aluno a entrega na recepção, liberando a vaga.

**A Solução Digital (FitMais SaaS):**
- **Visão ADM / Recepção (Desktop):** Gerencia cadastros, monta fichas base, monitora a lotação dos treinadores em tempo real (`0/4` a `4/4`) e faz o check-in do aluno direcionando-o ao treinador disponível.
- **Visão Treinador (Tablet na mão):** Recebe o aluno instantaneamente na tela via Realtime, visualiza o treino sugerido do dia, marca equipamentos concluídos, consulta histórico e **pode montar um treino customizado avulso na hora** para atender necessidades específicas (dores, restrições temporárias, aparelho quebrado/ocupado ou treino especial do dia).

---

## 2. Stack Tecnológica & Padrões

- **Frontend:** React 18+, Vite, TypeScript, Tailwind CSS, Lucide React (ícones), React Router DOM.
- **UI & UX:**
  - Layout responsivo adaptativo: Densidade informacional para **Desktop (ADM/Recepção)** e interface *touch-first* com botões grandes (`min-h-[48px]`) para **Tablet (Treinador)**.
  - Configurado como **PWA** (`vite-plugin-pwa`) para instalação em tela cheia nos tablets.
- **Backend / BaaS:** Supabase:
  - **PostgreSQL** com Triggers e Constraints para integridade de regras de negócio.
  - **Supabase Realtime** (`postgres_changes`) para sincronização instantânea entre Recepção e Tablets.
  - **Supabase Auth** com controle de perfis (`admin`, `recepcao`, `treinador`).
- **Controle de Versão:** Git + GitHub CLI (`gh`) ou comandos `git` padrão.

---

## 3. Regras de Negócio Críticas (Invioláveis)

1. **Limite Rígido de 4 Alunos por Treinador:**
   - Um treinador só pode ter no máximo `4` registros na tabela `sessoes_treino` com `status = 'ativo'`.
   - Esta regra deve ser garantida **no banco de dados via Trigger PostgreSQL** (para evitar *race conditions* de cliques simultâneos na recepção) e refletida visualmente na UI (card bloqueado/vermelho ao atingir `4/4`).
2. **Sugestão Automática da Divisão do Dia:**
   - Ao iniciar uma sessão (`check-in`), o sistema consulta a última sessão com `status = 'finalizado'` da ficha ativa do aluno e seleciona automaticamente a próxima letra da sequência (ex: `A -> B -> C -> A`).
3. **Treino Customizado na Hora pelo Treinador (Nova Regra):**
   - Durante uma sessão ativa no tablet, o treinador pode clicar em **"Montar Treino Customizado / Avulso"**.
   - **Comportamento:**
     - Permite criar uma sessão/lista de exercícios personalizada *ad-hoc* para aquele dia, selecionando equipamentos do catálogo da academia, definindo séries, repetições, carga e motivo (ex: *"Dor no ombro"*, *"Treino metabólico rápido"*, *"Adaptação"*).
     - O treinador pode escolher:
       - **Modo Avulso (Somente Hoje):** Substitui os itens da `sessao_treino` atual sem alterar a ficha fixa (`A/B/C`) do aluno para os próximos dias.
       - **Salvar como Nova Divisão na Ficha (Opcional):** Incorpora esse treino customizado à ficha vigente do aluno.
     - Todos os exercícios realizados no treino customizado ficam gravados no histórico (`sessao_itens_log`) com a flag `is_customizado = true`.
4. **Alerta de Restrições Médicas:**
   - Se o campo `observacoes_medicas` do aluno não estiver vazio, deve aparecer um banner de alerta vermelho/âmbar no card do aluno no tablet do treinador.

---

## 4. Modelagem do Banco de Dados (Supabase / PostgreSQL)

Execute o SQL abaixo no Supabase (`supabase/migrations/001_initial_schema.sql`):

```sql
-- Extensões
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Perfis de Usuários (vinculado ao auth.users)
CREATE TABLE public.perfis (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'recepcao', 'treinador')),
  ativo BOOLEAN NOT NULL DEFAULT true,
  em_turno BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Alunos
CREATE TABLE public.alunos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  cpf TEXT UNIQUE,
  telefone TEXT,
  observacoes_medicas TEXT,
  status TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo', 'inadimplente')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Catálogo de Equipamentos / Exercícios
CREATE TABLE public.equipamentos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  codigo_aparelho TEXT,
  grupo_muscular TEXT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Fichas de Treino (Plano geral do aluno)
CREATE TABLE public.fichas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  aluno_id UUID NOT NULL REFERENCES public.alunos(id) ON DELETE CASCADE,
  objetivo TEXT,
  ativa BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Divisões da Ficha (Treino A, B, C, etc.)
CREATE TABLE public.ficha_divisoes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  ficha_id UUID NOT NULL REFERENCES public.fichas(id) ON DELETE CASCADE,
  letra TEXT NOT NULL, -- Ex: 'A', 'B', 'C', 'D'
  descricao TEXT,      -- Ex: 'Peito e Tríceps'
  ordem INT NOT NULL DEFAULT 1
);

-- 6. Itens Prescritos na Divisão
CREATE TABLE public.ficha_itens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  divisao_id UUID NOT NULL REFERENCES public.ficha_divisoes(id) ON DELETE CASCADE,
  equipamento_id UUID NOT NULL REFERENCES public.equipamentos(id),
  ordem INT NOT NULL DEFAULT 1,
  series INT NOT NULL DEFAULT 3,
  repeticoes TEXT NOT NULL DEFAULT '12',
  carga_kg NUMERIC(6,2) DEFAULT 0,
  observacao TEXT
);

-- 7. Sessões de Treino (Controle em Tempo Real + Histórico)
CREATE TABLE public.sessoes_treino (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  aluno_id UUID NOT NULL REFERENCES public.alunos(id),
  treinador_id UUID NOT NULL REFERENCES public.perfis(id),
  divisao_id UUID REFERENCES public.ficha_divisoes(id), -- NULL se for 100% customizado na hora
  is_customizado BOOLEAN NOT NULL DEFAULT false,
  motivo_customizacao TEXT,
  status TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'finalizado', 'cancelado')),
  inicio_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fim_em TIMESTAMPTZ
);

-- 8. Logs de Execução dos Equipamentos no Dia (Suporta Ficha Padrão e Treino Customizado)
CREATE TABLE public.sessao_itens_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sessao_id UUID NOT NULL REFERENCES public.sessoes_treino(id) ON DELETE CASCADE,
  ficha_item_id UUID REFERENCES public.ficha_itens(id), -- NULL quando adicionado na hora pelo treinador
  equipamento_id UUID NOT NULL REFERENCES public.equipamentos(id),
  ordem INT NOT NULL DEFAULT 1,
  series INT NOT NULL DEFAULT 3,
  repeticoes TEXT NOT NULL DEFAULT '12',
  carga_utilizada_kg NUMERIC(6,2) DEFAULT 0,
  observacao TEXT,
  concluido BOOLEAN NOT NULL DEFAULT false,
  concluido_em TIMESTAMPTZ
);

-- TRIGGER: Garantir máximo de 4 alunos ativos simultaneamente por treinador
CREATE OR REPLACE FUNCTION check_limite_alunos_treinador()
RETURNS TRIGGER AS $$
DECLARE
  total_ativos INT;
BEGIN
  IF NEW.status = 'ativo' THEN
    SELECT COUNT(*) INTO total_ativos
    FROM public.sessoes_treino
    WHERE treinador_id = NEW.treinador_id
      AND status = 'ativo'
      AND id <> COALESCE(NEW.id, uuid_nil());

    IF total_ativos >= 4 THEN
      RAISE EXCEPTION 'LIMITE_EXCEDIDO: Este treinador já atingiu o limite máximo de 4 alunos simultâneos.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_limite_alunos_treinador
BEFORE INSERT OR UPDATE ON public.sessoes_treino
FOR EACH ROW
EXECUTE FUNCTION check_limite_alunos_treinador();

-- Habilitar Realtime nas tabelas operacionais
ALTER PUBLICATION supabase_realtime ADD TABLE public.sessoes_treino;
ALTER PUBLICATION supabase_realtime ADD TABLE public.sessao_itens_log;
ALTER PUBLICATION supabase_realtime ADD TABLE public.perfis;
```

---

## 5. Estrutura de Diretórios do Projeto

```text
fitmais/
├── .env.example
├── package.json
├── vite.config.ts
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   └── seed.sql                  # Dados iniciais (equipamentos, treinadores e alunos mock)
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── lib/
    │   └── supabase.ts           # Cliente Supabase tipado
    ├── types/
    │   └── database.ts           # Interfaces TypeScript espelhando o banco
    ├── contexts/
    │   └── AuthContext.tsx       # Sessão e redirecionamento por role (admin vs treinador)
    ├── hooks/
    │   ├── useRealtimeSessoes.ts # Escuta sessões ativas em tempo real
    │   └── useTreinadoresStatus.ts # Calcula vagas disponíveis (X/4) em tempo real
    ├── components/
    │   ├── ui/                   # Botões, Cards, Modais, Badges
    │   ├── adm/
    │   │   ├── PainelCapacidadeTreinadores.tsx
    │   │   ├── ModalCheckinAluno.tsx
    │   │   └── MontadorFichaModal.tsx
    │   └── treinador/
    │       ├── CardAlunoAtivo.tsx
    │       ├── ChecklistExecucao.tsx
    │       ├── ModalTreinoCustomizado.tsx  # Regra de negócio: treino avulso na hora
    │       └── ModalHistoricoAluno.tsx
    └── pages/
        ├── Login.tsx
        ├── adm/
        │   ├── DashboardRecepcao.tsx
        │   ├── CadastroAlunos.tsx
        │   ├── CadastroTreinadores.tsx
        │   ├── CadastroEquipamentos.tsx
        │   └── GestaoFichas.tsx
        └── treinador/
            ├── PainelTreinador.tsx         # Tela principal do Tablet (até 4 cards)
            └── ExecucaoTreino.tsx          # Detalhe do aluno + checklist + treino customizado
```

---

## 6. Detalhamento das Interfaces (UX/UI)

### A. Visão ADM / Recepção (`/adm/*`) — Desktop
1. **Dashboard Recepção (`/adm`):**
   - **Topo:** Grid com cards dos treinadores `em_turno = true`. Cada card exibe: Nome, indicador visual de vagas (`● ● ○ ○` -> `2/4`), lista resumida dos alunos atuais e botão **"Check-in Rápido"** (desabilitado se `4/4`).
   - **Ação de Check-in:** Seleciona o aluno -> Sistema detecta automaticamente a próxima divisão (ex: `Treino B`) -> Permite confirmar treinador -> Ao salvar, dispara `INSERT` em `sessoes_treino` e popula automaticamente `sessao_itens_log` com os itens da divisão escolhida.
2. **Montador de Fichas (`/adm/fichas`):**
   - Seleção do aluno -> Abas dinâmicas (`Treino A`, `Treino B`, `Treino C`, `+ Nova Divisão`).
   - Adição rápida de equipamentos com séries, repetições e carga inicial.
   - Botão **"Duplicar de Template/Aluno"** para agilizar cadastros.
3. **Cadastros Básicos:** CRUD completo de Alunos (com destaque para `observacoes_medicas`), Treinadores (toggle de `em_turno`) e Equipamentos.

### B. Visão do Treinador (`/treinador/*`) — Tablet
1. **Painel Principal (`/treinador`):**
   - Grid `2x2` ocupando a tela do tablet (máximo 4 cards grandes).
   - Atualiza automaticamente via Supabase Realtime assim que a recepção aloca um aluno.
   - Cada card mostra: Nome do aluno, badge da divisão (`Treino B` ou `Customizado`), tempo decorrido (`24 min`), barra de progresso dos exercícios e alerta vermelho se houver `observacoes_medicas`.
2. **Tela de Execução (`/treinador/sessao/:id`):**
   - **Lista de Exercícios:** Cards grandes clicáveis para marcar como concluído (`concluido = true`). Inclui botões `-` e `+` para ajustar `carga_utilizada_kg` durante o treino.
   - **Botão "Montar Treino Customizado (Na Hora)":**
     - Abre `ModalTreinoCustomizado.tsx`.
     - O treinador pode limpar os exercícios sugeridos do dia ou adicionar novos equipamentos do catálogo, definindo séries, repetições, carga e motivo da customização.
     - Ao confirmar, atualiza os itens da `sessao_itens_log` da sessão atual, marca `sessoes_treino.is_customizado = true` e exibe um badge `"Treino Customizado"` no card do aluno.
   - **Botão "Histórico do Aluno":** Abre drawer/modal com as últimas 10 sessões finalizadas (mostrando quais foram padrão e quais foram customizadas, datas e cargas).
   - **Botão "Finalizar Treino":** Atualiza `status = 'finalizado'` e `fim_em = NOW()`. Libera imediatamente 1 vaga do treinador no painel da recepção.

---

## 7. Roteiro de Execução para o Agente (Step-by-Step)

Siga esta ordem exata de execução sem pular etapas:

1. **Inicialização do Projeto:**
   - Crie o projeto Vite com React + TypeScript (`npm create vite@latest . -- --template react-ts`).
   - Instale dependências: `@supabase/supabase-js`, `lucide-react`, `react-router-dom`, `tailwindcss`, `postcss`, `autoprefixer`, `vite-plugin-pwa`.
   - Configure Tailwind CSS e crie o arquivo `.env.example` com `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
2. **Camada de Banco de Dados:**
   - Crie `supabase/migrations/001_initial_schema.sql` com o schema e a trigger da Seção 4.
   - Crie `supabase/seed.sql` com 10 equipamentos comuns de academia, 3 treinadores e 5 alunos de exemplo (incluindo 1 com observação médica) para facilitar testes imediatos.
3. **Core & Autenticação:**
   - Implemente `src/types/database.ts`, `src/lib/supabase.ts` e `src/contexts/AuthContext.tsx` (incluindo um modo de *Demo/Bypass* opcional caso as variáveis de ambiente do Supabase ainda não estejam configuradas, permitindo testar a UI imediatamente).
4. **Módulo ADM / Recepção:**
   - Construa os CRUDs de Alunos, Treinadores, Equipamentos e o Montador de Fichas.
   - Construa o `DashboardRecepcao.tsx` com a lógica de alocação (respeitando o limite de 4 alunos) e geração automática dos logs de exercícios da sessão.
5. **Módulo Tablet Treinador:**
   - Construa `PainelTreinador.tsx` inscrito no canal Realtime do Supabase.
   - Construa `ExecucaoTreino.tsx`, `ModalHistoricoAluno.tsx` e `ModalTreinoCustomizado.tsx` (garantindo que o treinador consiga montar um treino do zero na hora para o aluno).
6. **Validação de Build:**
   - Execute `npm run build` e corrija qualquer erro de tipagem TypeScript ou lint até o build passar 100% limpo.
7. **Versionamento e Push para o GitHub:**
   - Inicialize o repositório Git (`git init`), crie um `.gitignore` adequado (ignorando `node_modules`, `.env`, `dist`), crie um `README.md` claro com instruções de setup do Supabase e execute os commits organizados.
   - Utilize o GitHub CLI (`gh repo create fitmais-mvp --private --source=. --remote=origin --push`) ou configure o remote informado no ambiente para subir todo o código-fonte para o GitHub.