import { useCallback, useEffect, useState } from 'react';
import { obterStatusBike, StatusBike, subscribeRealtime } from '../lib/api';

export function useBikeStatus() {
  const [status, setStatus] = useState<StatusBike>({
    capacidade: 15,
    reservasAtivas: [],
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await obterStatusBike();
      setStatus(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    return subscribeRealtime(refresh);
  }, [refresh]);

  const ocupadas = status.reservasAtivas.length;
  const disponiveis = Math.max(0, status.capacidade - ocupadas);
  const lotado = ocupadas >= status.capacidade;

  return {
    capacidade: status.capacidade,
    reservasAtivas: status.reservasAtivas,
    ocupadas,
    disponiveis,
    lotado,
    loading,
    refresh,
  };
}
