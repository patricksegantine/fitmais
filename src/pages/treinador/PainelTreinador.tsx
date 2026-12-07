import { useNavigate } from 'react-router-dom';
import { Dumbbell, Power, Radio } from 'lucide-react';
import { CardAlunoAtivo } from '../../components/treinador/CardAlunoAtivo';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useAuth } from '../../contexts/AuthContext';
import { useRealtimeSessoes } from '../../hooks/useRealtimeSessoes';
import { toggleTurnoTreinador } from '../../lib/api';

export function PainelTreinador() {
  const { perfil, refreshPerfil } = useAuth();
  const navigate = useNavigate();
  const { sessoes, loading } = useRealtimeSessoes(perfil?.id);

  async function handleIniciarJornada() {
    if (!perfil) return;
    await toggleTurnoTreinador(perfil.id, true);
    await refreshPerfil();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Meus Alunos no Salão
          </h1>
          <p className="text-sm text-zinc-400">
            Toque em um aluno para acompanhar os exercícios em tempo real.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge color="green">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            Realtime Ativo
          </Badge>
          <Badge color={sessoes.length >= 4 ? 'red' : 'orange'}>
            {sessoes.length}/4 alunos
          </Badge>
        </div>
      </div>

      {!perfil?.em_turno && (
        <Card highlight="orange" className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-bold text-white">Você está fora de jornada</p>
            <p className="text-xs text-zinc-400">
              Inicie sua jornada do dia para ficar disponível na recepção para atendimento aos alunos.
            </p>
          </div>
          <Button size="touch" onClick={handleIniciarJornada}>
            <Power className="w-4 h-4" />
            Iniciar Jornada
          </Button>
        </Card>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-56 rounded-2xl bg-brand-card border border-brand-border animate-pulse"
            />
          ))}
        </div>
      ) : sessoes.length === 0 ? (
        <Card className="p-12 text-center space-y-3">
          <Dumbbell className="w-12 h-12 text-brand-orange mx-auto opacity-80" />
          <h2 className="text-xl font-bold text-white">Nenhum aluno alocado agora</h2>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">
            Assim que a recepção realizar o check-in de um aluno para você, o card
            aparecerá automaticamente aqui.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {sessoes.map((sessao) => (
            <CardAlunoAtivo
              key={sessao.id}
              sessao={sessao}
              onOpen={(id) => navigate(`/treinador/sessao/${id}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
