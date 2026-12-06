import React, { useEffect, useState } from 'react';
import { AlertTriangle, Bike, CheckCircle2, Sparkles } from 'lucide-react';
import { useBikeStatus } from '../../hooks/useBikeStatus';
import {
  calcularProgressoFicha,
  FichaCompleta,
  listarAlunos,
  realizarCheckin,
  sugerirProximaDivisao,
} from '../../lib/api';
import { Aluno, SessaoTreino, TreinadorCapacidade } from '../../types/database';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface Props {
  open: boolean;
  onClose: () => void;
  treinadores: TreinadorCapacidade[];
  sessoesAtivas: SessaoTreino[];
  initialTreinadorId?: string;
  onSuccess: () => void;
}

export function ModalCheckinAluno({
  open,
  onClose,
  treinadores,
  sessoesAtivas,
  initialTreinadorId,
  onSuccess,
}: Props) {
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [alunoId, setAlunoId] = useState('');
  const [treinadorId, setTreinadorId] = useState(initialTreinadorId ?? '');
  const [ficha, setFicha] = useState<FichaCompleta | null>(null);
  const [divisaoId, setDivisaoId] = useState<string>('');
  const [sugeridaId, setSugeridaId] = useState<string | null>(null);
  const [loadingSugestao, setLoadingSugestao] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [incluirBike, setIncluirBike] = useState(false);
  const bike = useBikeStatus();

  useEffect(() => {
    if (!open) return;
    setError(null);
    setAlunoId('');
    setFicha(null);
    setDivisaoId('');
    setSugeridaId(null);
    setIncluirBike(false);
    bike.refresh();
    setTreinadorId(
      initialTreinadorId ??
        treinadores.find((t) => !t.lotado)?.treinador.id ??
        ''
    );
    listarAlunos().then((list) => {
      const emSessao = new Set(sessoesAtivas.map((s) => s.aluno_id));
      setAlunos(list.filter((a) => a.status === 'ativo' && !emSessao.has(a.id)));
    });
  }, [open, initialTreinadorId, treinadores, sessoesAtivas]);

  useEffect(() => {
    if (!alunoId) {
      setFicha(null);
      setDivisaoId('');
      setSugeridaId(null);
      return;
    }
    setLoadingSugestao(true);
    sugerirProximaDivisao(alunoId)
      .then(({ ficha: f, proximaDivisao }) => {
        setFicha(f);
        if (proximaDivisao) {
          setDivisaoId(proximaDivisao.id);
          setSugeridaId(proximaDivisao.id);
        } else {
          setDivisaoId('');
          setSugeridaId(null);
        }
      })
      .finally(() => setLoadingSugestao(false));
  }, [alunoId]);

  const alunoSelecionado = alunos.find((a) => a.id === alunoId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!alunoId || !treinadorId) return;
    setError(null);
    setSubmitting(true);
    try {
      await realizarCheckin({
        alunoId,
        treinadorId,
        divisaoId: divisaoId || null,
        incluirBike,
      });
      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao realizar check-in');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Check-in de Aluno"
      subtitle="Selecione o aluno, confirme a divisão sugerida e aloque ao treinador."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            Aluno (Ativos e fora do salão)
          </label>
          <select
            required
            value={alunoId}
            onChange={(e) => setAlunoId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
          >
            <option value="">Selecione um aluno...</option>
            {alunos.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nome} {a.observacoes_medicas ? '⚠️ (Restrição médica)' : ''}
              </option>
            ))}
          </select>
        </div>

        {alunoSelecionado?.observacoes_medicas && (
          <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Restrição Médica Registrada
              </p>
              <p className="text-sm text-amber-100 mt-0.5">
                {alunoSelecionado.observacoes_medicas}
              </p>
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
            Treinador Responsável
          </label>
          <select
            required
            value={treinadorId}
            onChange={(e) => setTreinadorId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
          >
            <option value="">Selecione um treinador...</option>
            {treinadores.map((t) => (
              <option key={t.treinador.id} value={t.treinador.id} disabled={t.lotado}>
                {t.treinador.nome} ({t.ocupacao}/{t.limite} alunos)
                {t.lotado ? ' — LOTADO' : ''}
              </option>
            ))}
          </select>
        </div>

        {alunoId && (
          <div className="p-4 rounded-xl bg-brand-surface border border-brand-border space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Divisão do Dia
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {ficha && (() => {
                  const prog = calcularProgressoFicha(ficha.ficha);
                  return (
                    <Badge color={prog.vencida ? 'red' : prog.ultimaSemana ? 'amber' : 'indigo'}>
                      {prog.vencida
                        ? `Semana ${prog.semanaAtual}/${prog.duracaoSemanas} • Renovar Ficha!`
                        : `Semana ${prog.semanaAtual} de ${prog.duracaoSemanas}`}
                    </Badge>
                  );
                })()}
                {sugeridaId && (
                  <Badge color="orange">
                    <Sparkles className="w-3 h-3" />
                    Sugerida automaticamente
                  </Badge>
                )}
              </div>
            </div>

            {loadingSugestao ? (
              <p className="text-sm text-zinc-400">Detectando última sessão...</p>
            ) : !ficha || ficha.divisoes.length === 0 ? (
              <p className="text-sm text-zinc-400">
                Este aluno ainda não possui ficha cadastrada. A sessão será iniciada sem
                exercícios pré-carregados (o treinador poderá montar na hora).
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ficha.divisoes.map((d) => {
                  const selected = divisaoId === d.id;
                  return (
                    <button
                      type="button"
                      key={d.id}
                      onClick={() => setDivisaoId(d.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        selected
                          ? 'bg-brand-orange/20 border-brand-orange text-white'
                          : 'bg-brand-card border-brand-border text-zinc-300 hover:border-zinc-500'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold">Treino {d.letra}</span>
                        {sugeridaId === d.id && (
                          <span className="text-[10px] font-bold uppercase text-brand-orange">
                            Próximo
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 truncate mt-0.5">
                        {d.descricao || `${d.itens.length} exercícios`}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Opção de Aula de Bike no Check-in */}
        <div
          className={`p-4 rounded-xl border transition-colors ${
            incluirBike
              ? 'bg-brand-orange/15 border-brand-orange'
              : 'bg-brand-surface border-brand-border'
          }`}
        >
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                disabled={bike.lotado}
                checked={incluirBike}
                onChange={(e) => setIncluirBike(e.target.checked)}
                className="w-5 h-5 rounded border-brand-border bg-brand-card text-brand-orange focus:ring-brand-orange disabled:opacity-50"
              />
              <div>
                <p className="text-sm font-semibold text-white flex items-center gap-2">
                  <Bike className="w-4 h-4 text-brand-orange" />
                  Participar da Aula de Bike?
                </p>
                <p className="text-xs text-zinc-400">
                  {bike.lotado
                    ? 'Sessão de bike lotada no momento'
                    : `${bike.disponiveis} de ${bike.capacidade} bikes disponíveis`}
                </p>
              </div>
            </div>
            <Badge color={bike.lotado ? 'red' : bike.disponiveis <= 3 ? 'amber' : 'green'}>
              {bike.ocupadas}/{bike.capacidade}
            </Badge>
          </label>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-xs text-red-300">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={submitting || !alunoId || !treinadorId}>
            <CheckCircle2 className="w-4 h-4" />
            {submitting ? 'Confirmando...' : 'Confirmar Check-in'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
