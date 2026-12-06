import { useCallback, useEffect, useState } from 'react';
import { listarPerfis, listarSessoesAtivas, subscribeRealtime } from '../lib/api';
import { TreinadorCapacidade } from '../types/database';

const LIMITE_ALUNOS = 4;

export function useTreinadoresStatus(apenasEmTurno = true) {
  const [treinadores, setTreinadores] = useState<TreinadorCapacidade[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const [perfis, sessoes] = await Promise.all([listarPerfis(), listarSessoesAtivas()]);
      const lista = perfis
        .filter((p) => p.role === 'treinador' && p.ativo && (!apenasEmTurno || p.em_turno))
        .map((treinador) => {
          const sessoesAtivas = sessoes.filter((s) => s.treinador_id === treinador.id);
          return {
            treinador,
            sessoesAtivas,
            ocupacao: sessoesAtivas.length,
            limite: LIMITE_ALUNOS,
            lotado: sessoesAtivas.length >= LIMITE_ALUNOS,
          };
        });
      setTreinadores(lista);
    } finally {
      setLoading(false);
    }
  }, [apenasEmTurno]);

  useEffect(() => {
    refresh();
    return subscribeRealtime(refresh);
  }, [refresh]);

  return { treinadores, loading, refresh };
}
