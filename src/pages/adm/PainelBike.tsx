import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bike,
  Calendar,
  Clock,
  RotateCcw,
  Settings,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { Autocomplete } from '../../components/ui/Autocomplete';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useBikeStatus } from '../../hooks/useBikeStatus';
import {
  encerrarSessaoBike,
  horarioDisponivelAPartirDeAgora,
  liberarBike,
  listarAlunos,
  reservarBike,
} from '../../lib/api';
import { Aluno } from '../../types/database';

export function PainelBike() {
  const [dataAula, setDataAula] = useState(() => new Date().toISOString().slice(0, 10));
  const {
    capacidade,
    horarios,
    reservasAtivas,
    feriadoHoje,
    funcionamentoHoje,
    refresh,
  } = useBikeStatus(dataAula);

  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [selectedHorarioId, setSelectedHorarioId] = useState<string>('');
  const [alunoId, setAlunoId] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listarAlunos().then((list) => setAlunos(list.filter((a) => a.status === 'ativo')));
  }, []);

  const horariosDisponiveis = horarios.filter((h) =>
    horarioDisponivelAPartirDeAgora(h.horario, dataAula)
  );

  useEffect(() => {
    if (
      horariosDisponiveis.length > 0 &&
      !horariosDisponiveis.some((h) => h.id === selectedHorarioId)
    ) {
      setSelectedHorarioId(horariosDisponiveis[0].id);
    }
  }, [horariosDisponiveis, selectedHorarioId]);

  const reservasHorarioSelecionado = reservasAtivas.filter(
    (r) => r.horario_id === selectedHorarioId
  );
  const idsInscritosNoHorario = new Set(reservasHorarioSelecionado.map((r) => r.aluno_id));
  const alunosDisponiveis = alunos.filter((a) => !idsInscritosNoHorario.has(a.id));

  async function handleMarcarAluno(e: React.FormEvent) {
    e.preventDefault();
    if (!alunoId || !selectedHorarioId) return;
    setError(null);
    try {
      await reservarBike(alunoId, selectedHorarioId, dataAula);
      setAlunoId('');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao marcar aluno na bike');
    }
  }

  async function handleLiberar(reservaId: string) {
    await liberarBike(reservaId);
    await refresh();
  }

  async function handleEncerrarHorario(horarioId: string, titulo: string) {
    if (!confirm(`Encerrar a aula "${titulo}" e liberar todas as bikes deste horário?`)) return;
    await encerrarSessaoBike(horarioId, dataAula);
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Bike className="w-7 h-7 text-brand-orange" />
            Agenda de Bike (Spinning)
          </h1>
          <p className="text-sm text-zinc-400">
            Visualize os horários do dia e inscreva alunos respeitando o limite de {capacidade} bikes por aula.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 bg-brand-card border border-brand-border rounded-xl px-3 py-2">
            <Calendar className="w-4 h-4 text-brand-orange" />
            <input
              type="date"
              value={dataAula}
              onChange={(e) => setDataAula(e.target.value)}
              className="bg-transparent text-sm text-white focus:outline-none"
            />
          </div>
          <Link to="/adm/configuracoes">
            <Button variant="secondary">
              <Settings className="w-4 h-4" />
              Configurar Grade
            </Button>
          </Link>
        </div>
      </div>

      {/* Avisos de Feriado ou Funcionamento do Dia */}
      {(feriadoHoje || (funcionamentoHoje && !funcionamentoHoje.aberto)) && (
        <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="text-sm text-amber-100">
            {feriadoHoje ? (
              <span>
                <strong>Feriado nesta data:</strong> {feriadoHoje.descricao}
              </span>
            ) : (
              <span>
                <strong>Academia configurada como fechada</strong> neste dia da semana.
              </span>
            )}
          </div>
        </div>
      )}

      {funcionamentoHoje?.aberto && !feriadoHoje && (
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Clock className="w-3.5 h-3.5 text-brand-orange" />
          Funcionamento nesta data: {funcionamentoHoje.hora_abertura} às{' '}
          {funcionamentoHoje.hora_fechamento}
        </div>
      )}

      {/* Inscrição rápida com Autocomplete no horário selecionado */}
      {horariosDisponiveis.length > 0 && (
        <Card highlight="orange" className="p-5">
          <form onSubmit={handleMarcarAluno} className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-4">
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Horário da Aula
              </label>
              <select
                value={selectedHorarioId}
                onChange={(e) => setSelectedHorarioId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white focus:outline-none focus:border-brand-orange"
              >
                {horariosDisponiveis.map((h) => {
                  const count = reservasAtivas.filter((r) => r.horario_id === h.id).length;
                  return (
                    <option key={h.id} value={h.id}>
                      {h.horario} — {h.titulo} ({count}/{capacidade})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="lg:col-span-6">
              <Autocomplete
                label="Inscrever Aluno na Bike"
                placeholder="Pesquisar aluno por nome ou CPF..."
                value={alunoId}
                onChange={setAlunoId}
                options={alunosDisponiveis.map((a) => ({
                  value: a.id,
                  label: a.nome,
                  subtitle: a.cpf || a.telefone || undefined,
                  searchText: `${a.cpf ?? ''} ${a.telefone ?? ''}`,
                }))}
              />
            </div>

            <div className="lg:col-span-2">
              <Button
                type="submit"
                disabled={!alunoId || !selectedHorarioId || reservasHorarioSelecionado.length >= capacidade}
                className="w-full py-2.5"
              >
                <UserPlus className="w-4 h-4" />
                Inscrever
              </Button>
            </div>
          </form>
          {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
        </Card>
      )}

      {/* Visão Agenda por Horário */}
      {horariosDisponiveis.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <p className="text-zinc-300 font-semibold">
            {horarios.length === 0
              ? 'Nenhum horário de bike ativo configurado.'
              : 'Não há mais aulas de bike disponíveis a partir do horário atual para esta data.'}
          </p>
          <Link to="/adm/configuracoes">
            <Button variant="secondary">Configurar Horários de Bike</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {horariosDisponiveis.map((h) => {
            const lista = reservasAtivas.filter((r) => r.horario_id === h.id);
            const ocupadas = lista.length;
            const lotado = ocupadas >= capacidade;
            const disponiveis = Math.max(0, capacidade - ocupadas);
            const isSelected = h.id === selectedHorarioId;

            return (
              <Card
                key={h.id}
                highlight={lotado ? 'danger' : isSelected ? 'orange' : 'none'}
                className="p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-bold text-brand-orange">{h.horario}</span>
                        <h3 className="text-lg font-bold text-white">{h.titulo}</h3>
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {h.treinador ? `Treinador: ${h.treinador.nome} • ` : ''}
                        {lotado ? 'Turma lotada' : `${disponiveis} vaga(s) restante(s)`}
                      </p>
                    </div>

                    <Badge color={lotado ? 'red' : disponiveis <= 3 ? 'amber' : 'green'}>
                      {ocupadas}/{capacidade} bikes
                    </Badge>
                  </div>

                  {/* Barra de lotação */}
                  <div className="h-2.5 w-full rounded-full bg-brand-surface border border-brand-border overflow-hidden">
                    <div
                      className={`h-full transition-all ${lotado ? 'bg-red-500' : 'bg-brand-orange'}`}
                      style={{
                        width: `${Math.min(100, Math.round((ocupadas / capacidade) * 100))}%`,
                      }}
                    />
                  </div>

                  {/* Alunos inscritos neste horário */}
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {lista.length === 0 ? (
                      <p className="text-xs text-zinc-500 italic py-3 text-center">
                        Nenhum aluno inscrito neste horário.
                      </p>
                    ) : (
                      lista.map((r, idx) => (
                        <div
                          key={r.id}
                          className="px-3 py-2 rounded-xl bg-brand-surface border border-brand-border flex items-center justify-between gap-2 text-sm"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-xs font-bold text-brand-orange">
                              #{idx + 1}
                            </span>
                            <span className="text-zinc-100 font-medium truncate">
                              {r.aluno?.nome ?? 'Aluno'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleLiberar(r.id)}
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title="Liberar vaga"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-brand-border">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setSelectedHorarioId(h.id)}
                  >
                    Selecionar horário
                  </Button>
                  {lista.length > 0 && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEncerrarHorario(h.id, `${h.horario} ${h.titulo}`)}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Encerrar aula
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
