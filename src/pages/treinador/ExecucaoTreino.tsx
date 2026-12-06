import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCheck,
  History,
  Sparkles,
} from 'lucide-react';
import { ChecklistExecucao } from '../../components/treinador/ChecklistExecucao';
import { ModalHistoricoAluno } from '../../components/treinador/ModalHistoricoAluno';
import { ModalTreinoCustomizado } from '../../components/treinador/ModalTreinoCustomizado';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import {
  atualizarItemSessao,
  buscarSessaoPorId,
  finalizarSessao,
  subscribeRealtime,
} from '../../lib/api';
import { SessaoItemLog, SessaoTreino } from '../../types/database';

export function ExecucaoTreino() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [sessao, setSessao] = useState<SessaoTreino | null>(null);
  const [loading, setLoading] = useState(true);
  const [customOpen, setCustomOpen] = useState(false);
  const [historicoOpen, setHistoricoOpen] = useState(false);
  const [finalizando, setFinalizando] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    const data = await buscarSessaoPorId(id);
    setSessao(data);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
    return subscribeRealtime(load);
  }, [load]);

  async function handleToggleConcluido(item: SessaoItemLog) {
    await atualizarItemSessao(item.id, { concluido: !item.concluido });
    await load();
  }

  async function handleAjustarCarga(item: SessaoItemLog, delta: number) {
    const novaCarga = Math.max(0, Number(item.carga_utilizada_kg) + delta);
    await atualizarItemSessao(item.id, { carga_utilizada_kg: novaCarga });
    await load();
  }

  async function handleFinalizar() {
    if (!sessao) return;
    setFinalizando(true);
    try {
      await finalizarSessao(sessao.id);
      navigate('/treinador');
    } finally {
      setFinalizando(false);
    }
  }

  if (loading) {
    return <p className="text-zinc-400 p-6">Carregando treino...</p>;
  }

  if (!sessao) {
    return (
      <div className="space-y-4">
        <Button variant="secondary" size="touch" onClick={() => navigate('/treinador')}>
          <ArrowLeft className="w-5 h-5" />
          Voltar ao Painel
        </Button>
        <p className="text-zinc-400">Sessão não encontrada.</p>
      </div>
    );
  }

  const total = sessao.itens?.length ?? 0;
  const concluidos = sessao.itens?.filter((i) => i.concluido).length ?? 0;

  return (
    <div className="space-y-6 pb-8">
      {/* Cabeçalho touch-first */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Button
            variant="secondary"
            size="touch"
            onClick={() => navigate('/treinador')}
            aria-label="Voltar"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                {sessao.aluno?.nome ?? 'Aluno'}
              </h1>
              {sessao.is_customizado ? (
                <Badge color="indigo">
                  <Sparkles className="w-3.5 h-3.5" />
                  Treino Customizado
                </Badge>
              ) : (
                <Badge color="orange">
                  {sessao.divisao ? `Treino ${sessao.divisao.letra}` : 'Avulso'}
                </Badge>
              )}
            </div>
            <p className="text-sm text-zinc-400 mt-1">
              {concluidos} de {total} exercícios concluídos
              {sessao.is_customizado && sessao.motivo_customizacao
                ? ` • Motivo: ${sessao.motivo_customizacao}`
                : ''}
            </p>
          </div>
        </div>

        {/* Ações principais */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="touch"
            onClick={() => setHistoricoOpen(true)}
          >
            <History className="w-5 h-5" />
            Histórico do Aluno
          </Button>

          <Button
            variant="indigo"
            size="touch"
            onClick={() => setCustomOpen(true)}
          >
            <Sparkles className="w-5 h-5" />
            Montar Treino Customizado
          </Button>

          <Button
            variant="primary"
            size="touch"
            disabled={finalizando}
            onClick={handleFinalizar}
          >
            <CheckCheck className="w-5 h-5" />
            {finalizando ? 'Finalizando...' : 'Finalizar Treino'}
          </Button>
        </div>
      </div>

      {/* Banner obrigatório de restrições médicas */}
      {sessao.aluno?.observacoes_medicas && (
        <div className="p-4 sm:p-5 rounded-2xl bg-red-500/15 border-2 border-red-500/50 flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-red-300">
              Atenção: Restrição Médica
            </p>
            <p className="text-base text-red-100 font-medium mt-0.5">
              {sessao.aluno.observacoes_medicas}
            </p>
          </div>
        </div>
      )}

      {/* Checklist de Execução */}
      <ChecklistExecucao
        itens={sessao.itens ?? []}
        onToggleConcluido={handleToggleConcluido}
        onAjustarCarga={handleAjustarCarga}
      />

      <ModalTreinoCustomizado
        open={customOpen}
        onClose={() => setCustomOpen(false)}
        sessao={sessao}
        onSuccess={load}
      />

      {sessao.aluno && (
        <ModalHistoricoAluno
          open={historicoOpen}
          onClose={() => setHistoricoOpen(false)}
          alunoId={sessao.aluno.id}
          alunoNome={sessao.aluno.nome}
          limit={10}
        />
      )}
    </div>
  );
}
