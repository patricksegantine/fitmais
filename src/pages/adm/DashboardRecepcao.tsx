import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Bike, Clock, UserPlus, Users } from 'lucide-react';
import { ModalCheckinAluno } from '../../components/adm/ModalCheckinAluno';
import { PainelCapacidadeTreinadores } from '../../components/adm/PainelCapacidadeTreinadores';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useBikeStatus } from '../../hooks/useBikeStatus';
import { useRealtimeSessoes } from '../../hooks/useRealtimeSessoes';
import { useTreinadoresStatus } from '../../hooks/useTreinadoresStatus';
import { finalizarSessao } from '../../lib/api';

function formatElapsed(inicioEm: string): string {
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(inicioEm).getTime()) / 60000));
  return `${diffMin} min`;
}

export function DashboardRecepcao() {
  const navigate = useNavigate();
  const { treinadores, refresh: refreshTreinadores } = useTreinadoresStatus(true);
  const { sessoes, refresh: refreshSessoes } = useRealtimeSessoes();
  const bike = useBikeStatus();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTreinadorId, setSelectedTreinadorId] = useState<string | undefined>();

  const totalVagas = treinadores.reduce((acc, t) => acc + t.limite, 0);
  const totalOcupadas = treinadores.reduce((acc, t) => acc + t.ocupacao, 0);

  function openCheckin(treinadorId?: string) {
    setSelectedTreinadorId(treinadorId);
    setModalOpen(true);
  }

  async function handleFinalizarPelaRecepcao(sessaoId: string) {
    await finalizarSessao(sessaoId);
    refreshSessoes();
    refreshTreinadores();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard da Recepção</h1>
          <p className="text-sm text-zinc-400">
            Lotação dos treinadores em tempo real (máximo de 4 alunos simultâneos).
          </p>
        </div>

        <Button onClick={() => openCheckin()} size="lg">
          <UserPlus className="w-5 h-5" />
          Check-in Rápido
        </Button>
      </div>

      {/* Resumo operacional */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-brand-orange/20 text-brand-orange flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              Alunos no Salão
            </p>
            <p className="text-2xl font-bold text-white">{sessoes.length}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-brand-indigo/60 text-indigo-200 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              Treinadores em Turno
            </p>
            <p className="text-2xl font-bold text-white">{treinadores.length}</p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-300 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              Vagas Musculação
            </p>
            <p className="text-2xl font-bold text-white">
              {Math.max(0, totalVagas - totalOcupadas)}/{totalVagas}
            </p>
          </div>
        </Card>

        <Card
          highlight={bike.lotado ? 'danger' : 'none'}
          onClick={() => navigate('/adm/bike')}
          className="p-4 flex items-center gap-4 cursor-pointer hover:bg-brand-elevated/60 transition-colors"
        >
          <div className="w-11 h-11 rounded-xl bg-brand-orange/20 text-brand-orange flex items-center justify-center">
            <Bike className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              Agenda de Bike
            </p>
            <p className="text-2xl font-bold text-white">
              {bike.ocupadas}/{bike.totalVagasDia}{' '}
              <span className="text-xs font-normal text-zinc-400">hoje</span>
            </p>
          </div>
        </Card>
      </div>

      {/* Grid de Treinadores */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400">
          Treinadores em Turno
        </h2>
        <PainelCapacidadeTreinadores
          treinadores={treinadores}
          onCheckinClick={(tid) => openCheckin(tid)}
        />
      </section>

      {/* Tabela de Sessões Ativas */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400">
          Sessões Ativas no Momento ({sessoes.length})
        </h2>
        <Card className="overflow-hidden">
          {sessoes.length === 0 ? (
            <div className="p-8 text-center text-sm text-zinc-400">
              Nenhuma sessão ativa no momento. Clique em &ldquo;Check-in Rápido&rdquo; para
              iniciar.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-brand-surface text-zinc-400 text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">Aluno</th>
                    <th className="px-4 py-3">Treinador</th>
                    <th className="px-4 py-3">Divisão</th>
                    <th className="px-4 py-3">Progresso</th>
                    <th className="px-4 py-3">Tempo</th>
                    <th className="px-4 py-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {sessoes.map((s) => {
                    const total = s.itens?.length ?? 0;
                    const done = s.itens?.filter((i) => i.concluido).length ?? 0;
                    return (
                      <tr key={s.id} className="hover:bg-brand-elevated/40">
                        <td className="px-4 py-3 font-medium text-white">
                          {s.aluno?.nome ?? '—'}
                        </td>
                        <td className="px-4 py-3 text-zinc-300">{s.treinador?.nome ?? '—'}</td>
                        <td className="px-4 py-3">
                          <Badge color={s.is_customizado ? 'indigo' : 'orange'}>
                            {s.is_customizado
                              ? 'Customizado'
                              : s.divisao
                              ? `Treino ${s.divisao.letra}`
                              : 'Avulso'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-zinc-300">
                          {done}/{total} exercícios
                        </td>
                        <td className="px-4 py-3 text-zinc-400">{formatElapsed(s.inicio_em)}</td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleFinalizarPelaRecepcao(s.id)}
                          >
                            Encerrar
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </section>

      <ModalCheckinAluno
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        treinadores={treinadores}
        sessoesAtivas={sessoes}
        initialTreinadorId={selectedTreinadorId}
        onSuccess={() => {
          refreshSessoes();
          refreshTreinadores();
        }}
      />
    </div>
  );
}
