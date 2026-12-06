import React, { useEffect, useState } from 'react';
import { Bike, CheckCircle2, RotateCcw, Settings2, Trash2, UserPlus } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useBikeStatus } from '../../hooks/useBikeStatus';
import {
  atualizarCapacidadeBikes,
  encerrarSessaoBike,
  liberarBike,
  listarAlunos,
  reservarBike,
} from '../../lib/api';
import { Aluno } from '../../types/database';

export function PainelBike() {
  const { capacidade, reservasAtivas, ocupadas, disponiveis, lotado, refresh } = useBikeStatus();
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [alunoId, setAlunoId] = useState('');
  const [novaCapacidade, setNovaCapacidade] = useState(capacidade);
  const [salvandoCap, setSalvandoCap] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setNovaCapacidade(capacidade);
  }, [capacidade]);

  useEffect(() => {
    listarAlunos().then((list) => setAlunos(list.filter((a) => a.status === 'ativo')));
  }, []);

  const idsNaBike = new Set(reservasAtivas.map((r) => r.aluno_id));
  const alunosDisponiveis = alunos.filter((a) => !idsNaBike.has(a.id));

  async function handleMarcarAluno(e: React.FormEvent) {
    e.preventDefault();
    if (!alunoId) return;
    setError(null);
    try {
      await reservarBike(alunoId);
      setAlunoId('');
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao marcar aluno na bike');
    }
  }

  async function handleSalvarCapacidade(e: React.FormEvent) {
    e.preventDefault();
    setSalvandoCap(true);
    try {
      await atualizarCapacidadeBikes(novaCapacidade);
      await refresh();
    } finally {
      setSalvandoCap(false);
    }
  }

  async function handleLiberar(reservaId: string) {
    await liberarBike(reservaId);
    await refresh();
  }

  async function handleEncerrarSessao() {
    if (!confirm('Encerrar a sessão de bike atual e liberar todas as bikes?')) return;
    await encerrarSessaoBike();
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Bike className="w-7 h-7 text-brand-orange" />
            Sessão de Bike (Spinning)
          </h1>
          <p className="text-sm text-zinc-400">
            Controle de vagas limitadas e marcação de alunos na aula de bike.
          </p>
        </div>

        {reservasAtivas.length > 0 && (
          <Button variant="secondary" onClick={handleEncerrarSessao}>
            <RotateCcw className="w-4 h-4" />
            Encerrar Sessão Atual ({ocupadas})
          </Button>
        )}
      </div>

      {/* Cards de Status + Configuração de Capacidade */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card highlight={lotado ? 'danger' : 'orange'} className="p-5 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Lotação da Sessão Atual
              </p>
              <p className="text-3xl font-bold text-white mt-1">
                {ocupadas} <span className="text-zinc-400 text-xl">/ {capacidade} bikes</span>
              </p>
            </div>
            <Badge color={lotado ? 'red' : disponiveis <= 3 ? 'amber' : 'green'}>
              {lotado ? 'SESSÃO LOTADA' : `${disponiveis} disponíveis`}
            </Badge>
          </div>

          <div className="h-3.5 w-full rounded-full bg-brand-surface border border-brand-border overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                lotado ? 'bg-red-500' : 'bg-brand-orange'
              }`}
              style={{ width: `${Math.min(100, Math.round((ocupadas / capacidade) * 100))}%` }}
            />
          </div>

          {/* Marcar aluno avulso na bike */}
          <form onSubmit={handleMarcarAluno} className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <select
              required
              disabled={lotado}
              value={alunoId}
              onChange={(e) => setAlunoId(e.target.value)}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white disabled:opacity-50 focus:outline-none focus:border-brand-orange"
            >
              <option value="">
                {lotado ? 'Todas as bikes estão ocupadas' : 'Selecionar aluno para marcar na bike...'}
              </option>
              {alunosDisponiveis.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nome}
                </option>
              ))}
            </select>
            <Button type="submit" disabled={lotado || !alunoId}>
              <UserPlus className="w-4 h-4" />
              Marcar Bike
            </Button>
          </form>

          {error && (
            <p className="text-xs text-red-400 font-medium">{error}</p>
          )}
        </Card>

        {/* Configuração de Quantidade de Bikes */}
        <Card className="p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-zinc-300 font-semibold text-sm mb-1">
              <Settings2 className="w-4 h-4 text-brand-orange" />
              Capacidade da Sala
            </div>
            <p className="text-xs text-zinc-400">
              Defina quantas bikes estão disponíveis por sessão.
            </p>
          </div>

          <form onSubmit={handleSalvarCapacidade} className="space-y-3">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Total de Bikes
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={novaCapacidade}
                onChange={(e) => setNovaCapacidade(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-white font-bold text-lg focus:outline-none focus:border-brand-orange"
              />
            </div>
            <Button type="submit" variant="secondary" className="w-full" disabled={salvandoCap}>
              <CheckCircle2 className="w-4 h-4" />
              {salvandoCap ? 'Salvando...' : 'Atualizar Limite'}
            </Button>
          </form>
        </Card>
      </div>

      {/* Lista de Alunos Marcados na Sessão de Bike */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between">
          <h2 className="font-bold text-white">Alunos Marcados nesta Sessão ({ocupadas})</h2>
        </div>
        {reservasAtivas.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-400">
            Nenhum aluno marcado na sessão de bike ainda. Marque acima ou durante o Check-in.
          </div>
        ) : (
          <div className="divide-y divide-brand-border">
            {reservasAtivas.map((r, idx) => (
              <div
                key={r.id}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-brand-elevated/40"
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-brand-orange/20 text-brand-orange font-bold text-sm flex items-center justify-center">
                    #{idx + 1}
                  </span>
                  <div>
                    <p className="font-semibold text-white">{r.aluno?.nome ?? 'Aluno'}</p>
                    <p className="text-xs text-zinc-400">
                      Marcado às{' '}
                      {new Date(r.created_at).toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>

                <Button size="sm" variant="ghost" onClick={() => handleLiberar(r.id)}>
                  <Trash2 className="w-4 h-4 text-red-400" />
                  Liberar
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
