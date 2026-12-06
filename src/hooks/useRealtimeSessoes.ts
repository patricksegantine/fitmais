import { useCallback, useEffect, useState } from 'react';
import { listarSessoesAtivas, subscribeRealtime } from '../lib/api';
import { SessaoTreino } from '../types/database';

export function useRealtimeSessoes(treinadorId?: string) {
  const [sessoes, setSessoes] = useState<SessaoTreino[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await listarSessoesAtivas();
      setSessoes(
        treinadorId ? data.filter((s) => s.treinador_id === treinadorId) : data
      );
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar sessões');
    } finally {
      setLoading(false);
    }
  }, [treinadorId]);

  useEffect(() => {
    refresh();
    return subscribeRealtime(refresh);
  }, [refresh]);

  return { sessoes, loading, error, refresh };
}
