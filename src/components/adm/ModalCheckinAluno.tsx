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
import { Autocomplete } from '../ui/Autocomplete';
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
  const [bikeHorarioId, setBikeHorarioId] = useState('');
  const bike = useBikeStatus();

  useEffect(() => {
    if (!open) return;
    setError(null);
    setAlunoId('');
    setFicha(null);
    setDivisaoId('');
    setSugeridaId(null);
    setIncluirBike(false);
    setBikeHorarioId('');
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
      if (incluirBike && !bikeHorarioId) {
        setError('Selecione o horário da aula de bike.');
        setSubmitting(false);
        return;
      }
      await realizarCheckin({
        alunoId,
        treinadorId,
        divisaoId: divisaoId || null,
        incluirBike,
        bikeHorarioId: incluirBike ? bikeHorarioId : null,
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
        <Autocomplete
          label="Aluno (Ativos e fora do salão)"
          placeholder="Pesquisar aluno por nome ou CPF..."
          value={alunoId}
          onChange={setAlunoId}
          emptyMessage="Nenhum aluno disponível encontrado."
          options={alunos.map((a) => ({
            value: a.id,
            label: a.nome,
            subtitle: a.cpf || a.telefone || undefined,
            searchText: `${a.cpf ?? ''} ${a.telefone ?? ''}`,
            rightSlot: a.observacoes_medicas ? (
              <Badge color="amber">
                <AlertTriangle className="w-3 h-3" />
                Restrição
              </Badge>
            ) : undefined,
          }))}
        />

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

        <Autocomplete
          label="Treinador Responsável"
          placeholder="Pesquisar treinador em turno..."
          value={treinadorId}
          onChange={setTreinadorId}
          emptyMessage="Nenhum treinador em turno encontrado."
          options={treinadores.map((t) => ({
            value: t.treinador.id,
            label: t.treinador.nome,
            subtitle: t.lotado ? 'Capacidade máxima atingida' : `${t.limite - t.ocupacao} vaga(s) livre(s)`,
            disabled: t.lotado,
            rightSlot: (
              <Badge color={t.lotado ? 'red' : t.ocupacao >= 3 ? 'amber' : 'green'}>
                {t.ocupacao}/{t.limite} {t.lotado ? '• LOTADO' : ''}
              </Badge>
            ),
          }))}
        />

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

        {/* Opção de Aula de Bike no Check-in com escolha de horário */}
        <div
          className={`p-4 rounded-xl border transition-colors space-y-3 ${
            incluirBike
              ? 'bg-brand-orange/15 border-brand-orange'
              : 'bg-brand-surface border-brand-border'
          }`}
        >
          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                disabled={bike.horarios.length === 0}
                checked={incluirBike}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setIncluirBike(checked);
                  if (checked && !bikeHorarioId) {
                    const primeiroLivre = bike.horarios.find((h) => {
                      const count = bike.reservasAtivas.filter((r) => r.horario_id === h.id).length;
                      return count < bike.capacidade;
                    });
                    if (primeiroLivre) setBikeHorarioId(primeiroLivre.id);
                  }
                }}
                className="w-5 h-5 rounded border-brand-border bg-brand-card text-brand-orange focus:ring-brand-orange disabled:opacity-50"
              />
              <div>
                <p className="text-sm font-semibold text-white flex items-center gap-2">
                  <Bike className="w-4 h-4 text-brand-orange" />
                  Participar da Aula de Bike?
                </p>
                <p className="text-xs text-zinc-400">
                  {bike.horarios.length === 0
                    ? 'Nenhum horário de bike configurado'
                    : `${bike.horarios.length} horário(s) hoje • ${bike.capacidade} bikes por aula`}
                </p>
              </div>
            </div>
            <Badge color={bike.lotado ? 'red' : 'green'}>
              {bike.ocupadas}/{bike.totalVagasDia} hoje
            </Badge>
          </label>

          {incluirBike && bike.horarios.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {bike.horarios.map((h) => {
                const count = bike.reservasAtivas.filter((r) => r.horario_id === h.id).length;
                const lotadoHorario = count >= bike.capacidade;
                const selected = bikeHorarioId === h.id;
                return (
                  <button
                    key={h.id}
                    type="button"
                    disabled={lotadoHorario}
                    onClick={() => setBikeHorarioId(h.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      lotadoHorario
                        ? 'opacity-45 cursor-not-allowed bg-brand-card border-brand-border'
                        : selected
                        ? 'bg-brand-orange text-white border-brand-orange'
                        : 'bg-brand-card border-brand-border text-zinc-200 hover:border-zinc-500'
                    }`}
                  >
                    <p className="text-sm font-bold">{h.horario}</p>
                    <p className={`text-[11px] truncate ${selected ? 'text-orange-100' : 'text-zinc-400'}`}>
                      {count}/{bike.capacidade} bikes
                    </p>
                    {h.treinador && (
                      <p className={`text-[10px] truncate ${selected ? 'text-orange-100/90' : 'text-zinc-500'}`}>
                        {h.treinador.nome}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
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
